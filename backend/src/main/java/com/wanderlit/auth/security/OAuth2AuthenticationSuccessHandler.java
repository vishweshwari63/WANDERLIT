package com.wanderlit.auth.security;

import com.wanderlit.auth.config.AuthProvidersProperties;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.core.Authentication;
import org.springframework.security.oauth2.client.authentication.OAuth2AuthenticationToken;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Component
public class OAuth2AuthenticationSuccessHandler implements AuthenticationSuccessHandler {

    private final AuthProvidersProperties properties;

    public OAuth2AuthenticationSuccessHandler(AuthProvidersProperties properties) {
        this.properties = properties;
    }

    @Override
    public void onAuthenticationSuccess(
        HttpServletRequest request,
        HttpServletResponse response,
        Authentication authentication
    ) throws IOException {
        HttpSession session = request.getSession(false);
        boolean wasLinking = false;
        if (session != null && session.getAttribute(WanderlitOidcUserService.SESSION_LINK_USER_ID) != null) {
            wasLinking = true;
            session.removeAttribute(WanderlitOidcUserService.SESSION_LINK_USER_ID);
        }

        String providerId = "";
        if (authentication instanceof OAuth2AuthenticationToken oauthToken) {
            providerId = oauthToken.getAuthorizedClientRegistrationId();
        }

        String baseFrontendUrl = stripTrailingSlash(properties.getFrontendUrl());
        String targetUrl = wasLinking
            ? baseFrontendUrl + "/account?linked=" + URLEncoder.encode(providerId, StandardCharsets.UTF_8)
            : baseFrontendUrl + "/welcome";

        response.sendRedirect(targetUrl);
    }

    private static String stripTrailingSlash(String url) {
        if (url == null || url.isBlank()) {
            return "http://localhost:5173";
        }
        return url.endsWith("/") ? url.substring(0, url.length() - 1) : url;
    }
}
