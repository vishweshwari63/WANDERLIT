package com.wanderlit.auth.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.oauth2.client.web.AuthorizationRequestRepository;
import org.springframework.security.oauth2.client.web.HttpSessionOAuth2AuthorizationRequestRepository;
import org.springframework.security.oauth2.core.endpoint.OAuth2AuthorizationRequest;
import org.springframework.stereotype.Component;

import java.io.Serializable;
import java.time.Duration;
import java.time.Instant;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
public class StateBackedOAuth2AuthorizationRequestRepository
    implements AuthorizationRequestRepository<OAuth2AuthorizationRequest> {

    public static final String SESSION_OAUTH_POLICY_ACCEPTANCE = "WANDERLIT_OAUTH_POLICY_ACCEPTANCE";
    private static final Duration ENTRY_TTL = Duration.ofMinutes(10);

    private final HttpSessionOAuth2AuthorizationRequestRepository sessionRepository =
        new HttpSessionOAuth2AuthorizationRequestRepository();

    private final Map<String, StoredRequest> stateFallback = new ConcurrentHashMap<>();
    private final Map<String, StoredAppleUser> appleUserPayloads = new ConcurrentHashMap<>();
    private final Map<String, StoredPolicyAcceptance> policyAcceptancePayloads = new ConcurrentHashMap<>();

    @Override
    public OAuth2AuthorizationRequest loadAuthorizationRequest(HttpServletRequest request) {
        OAuth2AuthorizationRequest sessionReq = sessionRepository.loadAuthorizationRequest(request);
        if (sessionReq != null) {
            return sessionReq;
        }
        String state = request.getParameter("state");
        if (state == null || state.isBlank()) {
            return null;
        }
        cleanupExpired();
        StoredRequest stored = stateFallback.get(state);
        return stored != null && stored.expiresAt().isAfter(Instant.now()) ? stored.request() : null;
    }

    @Override
    public void saveAuthorizationRequest(
        OAuth2AuthorizationRequest authorizationRequest,
        HttpServletRequest request,
        HttpServletResponse response
    ) {
        sessionRepository.saveAuthorizationRequest(authorizationRequest, request, response);
        cleanupExpired();
        if (authorizationRequest != null && authorizationRequest.getState() != null) {
            String state = authorizationRequest.getState();
            stateFallback.put(
                state,
                new StoredRequest(authorizationRequest, Instant.now().plus(ENTRY_TTL))
            );

            HttpSession session = request.getSession(false);
            if (session != null) {
                Object attr = session.getAttribute(SESSION_OAUTH_POLICY_ACCEPTANCE);
                if (attr instanceof PendingOAuthPolicyAcceptance pending) {
                    policyAcceptancePayloads.put(
                        state,
                        new StoredPolicyAcceptance(pending, Instant.now().plus(ENTRY_TTL))
                    );
                }
            }
        }
    }

    @Override
    public OAuth2AuthorizationRequest removeAuthorizationRequest(
        HttpServletRequest request,
        HttpServletResponse response
    ) {
        OAuth2AuthorizationRequest sessionReq = sessionRepository.removeAuthorizationRequest(request, response);
        String state = request.getParameter("state");
        StoredRequest fallbackReq = state != null ? stateFallback.remove(state) : null;

        if (sessionReq != null) {
            return sessionReq;
        }
        if (fallbackReq != null && fallbackReq.expiresAt().isAfter(Instant.now())) {
            return fallbackReq.request();
        }
        return null;
    }

    public void saveAppleUserPayload(String state, String userJson) {
        if (state == null || state.isBlank() || userJson == null || userJson.isBlank()) {
            return;
        }
        appleUserPayloads.put(state, new StoredAppleUser(userJson, Instant.now().plus(ENTRY_TTL)));
    }

    public String consumeAppleUserPayload(String state) {
        if (state == null || state.isBlank()) {
            return null;
        }
        StoredAppleUser stored = appleUserPayloads.remove(state);
        return stored != null && stored.expiresAt().isAfter(Instant.now()) ? stored.json() : null;
    }

    public PendingOAuthPolicyAcceptance consumePolicyAcceptance(String state, HttpServletRequest request) {
        PendingOAuthPolicyAcceptance fromMap = null;
        if (state != null && !state.isBlank()) {
            StoredPolicyAcceptance stored = policyAcceptancePayloads.remove(state);
            if (stored != null && stored.expiresAt().isAfter(Instant.now())) {
                fromMap = stored.acceptance();
            }
        }
        if (request != null) {
            HttpSession session = request.getSession(false);
            if (session != null) {
                Object attr = session.getAttribute(SESSION_OAUTH_POLICY_ACCEPTANCE);
                if (attr instanceof PendingOAuthPolicyAcceptance pending) {
                    session.removeAttribute(SESSION_OAUTH_POLICY_ACCEPTANCE);
                    return fromMap != null ? fromMap : pending;
                }
            }
        }
        return fromMap;
    }

    private void cleanupExpired() {
        Instant now = Instant.now();
        stateFallback.entrySet().removeIf(entry -> entry.getValue().expiresAt().isBefore(now));
        appleUserPayloads.entrySet().removeIf(entry -> entry.getValue().expiresAt().isBefore(now));
        policyAcceptancePayloads.entrySet().removeIf(entry -> entry.getValue().expiresAt().isBefore(now));
    }

    public record PendingOAuthPolicyAcceptance(String termsVersion, String privacyVersion) implements Serializable {}

    private record StoredRequest(OAuth2AuthorizationRequest request, Instant expiresAt) {}

    private record StoredAppleUser(String json, Instant expiresAt) {}

    private record StoredPolicyAcceptance(PendingOAuthPolicyAcceptance acceptance, Instant expiresAt) {}
}
