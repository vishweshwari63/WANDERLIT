package com.wanderlit.auth.security;

import com.wanderlit.auth.config.AuthProvidersProperties;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.web.authentication.AuthenticationFailureHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.Set;

@Component
public class OAuth2AuthenticationFailureHandler implements AuthenticationFailureHandler {

    private static final Logger log = LoggerFactory.getLogger(OAuth2AuthenticationFailureHandler.class);

    private static final Set<String> SAFE_ERROR_CODES = Set.of(
        "account_exists_link_required",
        "policy_acceptance_required",
        "policy_version_mismatch",
        "provider_already_linked",
        "provider_slot_occupied",
        "email_not_verified",
        "email_required",
        "account_suspended",
        "access_denied",
        "invalid_token"
    );

    private final AuthProvidersProperties properties;

    public OAuth2AuthenticationFailureHandler(AuthProvidersProperties properties) {
        this.properties = properties;
    }

    @Override
    public void onAuthenticationFailure(
        HttpServletRequest request,
        HttpServletResponse response,
        AuthenticationException exception
    ) throws IOException {
        HttpSession session = request.getSession(false);
        boolean wasLinking = false;
        if (session != null && session.getAttribute(WanderlitOidcUserService.SESSION_LINK_USER_ID) != null) {
            wasLinking = true;
            session.removeAttribute(WanderlitOidcUserService.SESSION_LINK_USER_ID);
        }

        OAuth2Error oauthError = OAuth2DiagnosticSupport.extractOAuthError(exception);
        String rawCode = oauthError != null ? oauthError.getErrorCode() : null;
        String code = (rawCode != null && SAFE_ERROR_CODES.contains(rawCode)) ? rawCode : "oauth_failed";

        String provider = OAuth2DiagnosticSupport.extractProvider(request, exception);
        String stage = OAuth2DiagnosticSupport.determineStage("AUTHORIZATION_CALLBACK", oauthError, exception);
        Integer httpStatus = OAuth2DiagnosticSupport.extractHttpStatus(exception);
        String aadsts = OAuth2DiagnosticSupport.extractAadstsCode(exception, oauthError);
        String detail = OAuth2DiagnosticSupport.buildDiagnosticMessage(exception, oauthError);

        log.warn(
            "OAuth2 authentication failed | provider={} | stage={} | rawErrorCode={} | mappedCode={} | aadsts={} | httpStatus={} | exceptionClass={} | message={}",
            provider,
            stage,
            rawCode != null ? rawCode : "none",
            code,
            aadsts != null ? aadsts : "none",
            httpStatus != null ? httpStatus : "n/a",
            exception != null ? exception.getClass().getSimpleName() : "none",
            detail
        );

        String baseFrontendUrl = stripTrailingSlash(properties.getFrontendUrl());
        String targetPath = wasLinking
            ? "/account"
            : "policy_acceptance_required".equals(code)
                ? "/signup"
                : "/login";
        String redirectUrl = baseFrontendUrl
            + targetPath
            + "?authError="
            + URLEncoder.encode(code, StandardCharsets.UTF_8);

        response.sendRedirect(redirectUrl);
    }

    private static String stripTrailingSlash(String url) {
        if (url == null || url.isBlank()) {
            return "http://localhost:5173";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
