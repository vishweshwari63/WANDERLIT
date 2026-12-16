package com.wanderlit.auth.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Captures Apple's first-login `user` JSON payload from `POST /login/oauth2/code/apple`
 * before Spring Security exchanges the authorization code and loads the OIDC user.
 */
@Component
public class AppleUserFormPostFilter extends OncePerRequestFilter {

    private static final String APPLE_CALLBACK_PATH = "/login/oauth2/code/apple";
    private static final ThreadLocal<String> CURRENT_STATE = new ThreadLocal<>();

    private final StateBackedOAuth2AuthorizationRequestRepository authorizationRequestRepository;

    public AppleUserFormPostFilter(
        StateBackedOAuth2AuthorizationRequestRepository authorizationRequestRepository
    ) {
        this.authorizationRequestRepository = authorizationRequestRepository;
    }

    public static String getCurrentCallbackState() {
        return CURRENT_STATE.get();
    }

    @Override
    protected void doFilterInternal(
        HttpServletRequest request,
        HttpServletResponse response,
        FilterChain filterChain
    ) throws ServletException, IOException {
        boolean isApplePost = "POST".equalsIgnoreCase(request.getMethod())
            && request.getRequestURI() != null
            && request.getRequestURI().endsWith(APPLE_CALLBACK_PATH);

        if (!isApplePost) {
            filterChain.doFilter(request, response);
            return;
        }

        String state = request.getParameter("state");
        String userJson = request.getParameter("user");
        if (state != null && !state.isBlank()) {
            CURRENT_STATE.set(state);
            if (userJson != null && !userJson.isBlank()) {
                authorizationRequestRepository.saveAppleUserPayload(state, userJson);
            }
        }

        try {
            filterChain.doFilter(request, response);
        } finally {
            CURRENT_STATE.remove();
        }
    }
}
