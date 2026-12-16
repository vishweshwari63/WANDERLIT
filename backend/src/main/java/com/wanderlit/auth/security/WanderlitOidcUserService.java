package com.wanderlit.auth.security;

import com.wanderlit.auth.model.AuthProvider;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.security.StateBackedOAuth2AuthorizationRequestRepository.PendingOAuthPolicyAcceptance;
import com.wanderlit.auth.service.SocialAuthAccountService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.client.userinfo.OAuth2UserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

@Service
public class WanderlitOidcUserService implements OAuth2UserService<OidcUserRequest, OidcUser> {

    private static final Logger log = LoggerFactory.getLogger(WanderlitOidcUserService.class);
    public static final String SESSION_LINK_USER_ID = "WANDERLIT_LINK_USER_ID";

    private final OAuth2UserService<OidcUserRequest, OidcUser> delegate;
    private final SocialAuthAccountService socialAuthAccountService;
    private final StateBackedOAuth2AuthorizationRequestRepository authorizationRequestRepository;
    private final ObjectMapper objectMapper;

    @Autowired
    public WanderlitOidcUserService(
        SocialAuthAccountService socialAuthAccountService,
        StateBackedOAuth2AuthorizationRequestRepository authorizationRequestRepository,
        ObjectMapper objectMapper
    ) {
        this(new OidcUserService(), socialAuthAccountService, authorizationRequestRepository, objectMapper);
    }

    public WanderlitOidcUserService(
        OAuth2UserService<OidcUserRequest, OidcUser> delegate,
        SocialAuthAccountService socialAuthAccountService,
        StateBackedOAuth2AuthorizationRequestRepository authorizationRequestRepository,
        ObjectMapper objectMapper
    ) {
        this.delegate = delegate;
        this.socialAuthAccountService = socialAuthAccountService;
        this.authorizationRequestRepository = authorizationRequestRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    public OidcUser loadUser(OidcUserRequest userRequest) throws OAuth2AuthenticationException {
        String regId = userRequest.getClientRegistration().getRegistrationId();
        OidcUser oidcUser;
        try {
            oidcUser = delegate.loadUser(userRequest);
        } catch (RuntimeException ex) {
            logStageFailure(regId, "USER_INFO_RETRIEVAL", ex);
            throw ex;
        }

        AuthProvider provider = AuthProvider.fromRegistrationId(regId)
            .orElseThrow(() -> new OAuth2AuthenticationException(
                new OAuth2Error("unsupported_provider", "Unsupported OAuth2 provider.", null)
            ));

        Map<String, Object> claims = oidcUser.getClaims();
        String subject = oidcUser.getSubject();
        String email = extractEmail(provider, claims);
        boolean emailVerified = extractEmailVerified(provider, claims);
        String displayName = extractDisplayName(provider, claims);
        String picture = extractPicture(provider, claims);
        Long linkingUserId = resolveLinkingUserId();
        HttpServletRequest currentRequest = resolveCurrentRequest();
        String state = resolveCallbackState(currentRequest);
        PendingOAuthPolicyAcceptance pendingPolicy =
            authorizationRequestRepository.consumePolicyAcceptance(state, currentRequest);
        String ipAddress = resolveClientIp(currentRequest);
        String userAgent = currentRequest != null ? currentRequest.getHeader("User-Agent") : null;

        try {
            User user = socialAuthAccountService.resolveOrLinkSocialUser(
                provider,
                subject,
                email,
                emailVerified,
                displayName,
                picture,
                linkingUserId,
                pendingPolicy,
                ipAddress,
                userAgent
            );
            return new WanderlitUserPrincipal(user, oidcUser.getAttributes(), oidcUser.getIdToken(), oidcUser.getUserInfo());
        } catch (RuntimeException ex) {
            logStageFailure(regId, "ACCOUNT_RESOLUTION", ex);
            throw ex;
        }
    }

    private void logStageFailure(String providerId, String stage, RuntimeException ex) {
        OAuth2Error oauthError = OAuth2DiagnosticSupport.extractOAuthError(ex);
        String errorCode = oauthError != null ? oauthError.getErrorCode() : "unknown";
        Integer httpStatus = OAuth2DiagnosticSupport.extractHttpStatus(ex);
        String aadsts = OAuth2DiagnosticSupport.extractAadstsCode(ex, oauthError);
        log.warn(
            "OIDC user loading failed | provider={} | stage={} | errorCode={} | aadsts={} | httpStatus={} | exceptionClass={} | message={}",
            providerId,
            OAuth2DiagnosticSupport.determineStage(stage, oauthError, ex),
            errorCode,
            aadsts != null ? aadsts : "none",
            httpStatus != null ? httpStatus : "n/a",
            ex.getClass().getSimpleName(),
            OAuth2DiagnosticSupport.buildDiagnosticMessage(ex, oauthError)
        );
    }

    private String extractEmail(AuthProvider provider, Map<String, Object> claims) {
        Object emailClaim = claims.get("email");
        if (emailClaim instanceof String email && !email.isBlank()) {
            return email;
        }
        if (provider == AuthProvider.MICROSOFT) {
            for (String key : new String[] { "preferred_username", "upn", "unique_name" }) {
                Object candidate = claims.get(key);
                if (candidate instanceof String val && val.contains("@") && !val.contains("#EXT#")) {
                    return val;
                }
            }
        }
        return null;
    }

    private boolean extractEmailVerified(AuthProvider provider, Map<String, Object> claims) {
        Object verifiedClaim = claims.get("email_verified");
        if (verifiedClaim instanceof Boolean boolVal) {
            return boolVal;
        }
        if (verifiedClaim instanceof String strVal) {
            return Boolean.parseBoolean(strVal);
        }
        // Microsoft v2 ID tokens may omit email_verified when email/preferred_username is verified by Entra
        return provider == AuthProvider.MICROSOFT;
    }

    private String extractDisplayName(AuthProvider provider, Map<String, Object> claims) {
        Object nameClaim = claims.get("name");
        if (nameClaim instanceof String name && !name.isBlank()) {
            return name;
        }

        if (provider == AuthProvider.APPLE) {
            String appleName = extractAppleFirstLoginName();
            if (appleName != null && !appleName.isBlank()) {
                return appleName;
            }
        }

        Object given = claims.get("given_name");
        Object family = claims.get("family_name");
        if (given instanceof String g && !g.isBlank()) {
            return family instanceof String f && !f.isBlank() ? g + " " + f : g;
        }
        return null;
    }

    private String extractAppleFirstLoginName() {
        String state = AppleUserFormPostFilter.getCurrentCallbackState();
        if (state == null || state.isBlank()) {
            ServletRequestAttributes attrs =
                (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attrs != null) {
                state = attrs.getRequest().getParameter("state");
            }
        }
        String userJson = authorizationRequestRepository.consumeAppleUserPayload(state);
        if (userJson == null || userJson.isBlank()) {
            return null;
        }

        try {
            JsonNode root = objectMapper.readTree(userJson);
            JsonNode nameNode = root.path("name");
            String firstName = nameNode.path("firstName").asString("");
            String lastName = nameNode.path("lastName").asString("");
            String combined = (firstName + " " + lastName).trim();
            return combined.isBlank() ? null : combined;
        } catch (Exception ex) {
            return null;
        }
    }

    private String extractPicture(AuthProvider provider, Map<String, Object> claims) {
        if (provider == AuthProvider.GOOGLE) {
            Object pic = claims.get("picture");
            return pic instanceof String s && !s.isBlank() ? s : null;
        }
        return null;
    }

    private Long resolveLinkingUserId() {
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs == null) {
            return null;
        }
        HttpServletRequest request = attrs.getRequest();
        HttpSession session = request.getSession(false);
        if (session == null) {
            return null;
        }
        Object attr = session.getAttribute(SESSION_LINK_USER_ID);
        return attr instanceof Long id ? id : null;
    }

    private HttpServletRequest resolveCurrentRequest() {
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        return attrs != null ? attrs.getRequest() : null;
    }

    private String resolveCallbackState(HttpServletRequest request) {
        String state = AppleUserFormPostFilter.getCurrentCallbackState();
        if ((state == null || state.isBlank()) && request != null) {
            state = request.getParameter("state");
        }
        return state;
    }

    private static String resolveClientIp(HttpServletRequest request) {
        if (request == null) return null;
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
