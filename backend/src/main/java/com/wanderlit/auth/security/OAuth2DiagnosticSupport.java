package com.wanderlit.auth.security;

import jakarta.servlet.http.HttpServletRequest;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2AuthorizationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.web.client.RestClientResponseException;

import java.util.Locale;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Extracts safe diagnostic metadata (provider, stage, HTTP status, Microsoft AADSTS code)
 * and redacts secrets, authorization codes, tokens, and session identifiers before logging.
 */
final class OAuth2DiagnosticSupport {

    private static final Pattern AADSTS_PATTERN = Pattern.compile("\\b(AADSTS\\d+)\\b");
    private static final Pattern SENSITIVE_KV_PATTERN = Pattern.compile(
        "(?i)(client_secret|code|access_token|id_token|refresh_token|password|WANDERLIT_SESSION|JSESSIONID)=([^&\\s,;\"']+)"
    );
    private static final Pattern BEARER_PATTERN = Pattern.compile("(?i)Bearer\\s+[A-Za-z0-9\\-._~+/]+=*");
    private static final Pattern JWT_PATTERN = Pattern.compile("\\beyJ[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\.[A-Za-z0-9_-]+\\b");

    private OAuth2DiagnosticSupport() {}

    static String extractProvider(HttpServletRequest request, Throwable ex) {
        if (request != null && request.getRequestURI() != null) {
            String uri = request.getRequestURI();
            String callbackPrefix = "/login/oauth2/code/";
            int idx = uri.indexOf(callbackPrefix);
            if (idx >= 0) {
                String tail = uri.substring(idx + callbackPrefix.length());
                int slash = tail.indexOf('/');
                String regId = slash >= 0 ? tail.substring(0, slash) : tail;
                if (!regId.isBlank()) {
                    return regId.toLowerCase(Locale.ROOT);
                }
            }
            String authPrefix = "/oauth2/authorization/";
            int authIdx = uri.indexOf(authPrefix);
            if (authIdx >= 0) {
                String tail = uri.substring(authIdx + authPrefix.length());
                int slash = tail.indexOf('/');
                String regId = slash >= 0 ? tail.substring(0, slash) : tail;
                if (!regId.isBlank()) {
                    return regId.toLowerCase(Locale.ROOT);
                }
            }
        }
        String combined = collectMessages(ex, extractOAuthError(ex));
        String lower = combined.toLowerCase(Locale.ROOT);
        if (lower.contains("microsoftonline") || lower.contains("aadsts") || lower.contains("microsoft")) {
            return "microsoft";
        }
        if (lower.contains("googleapis") || lower.contains("accounts.google")) {
            return "google";
        }
        if (lower.contains("appleid.apple.com")) {
            return "apple";
        }
        return "unknown";
    }

    static OAuth2Error extractOAuthError(Throwable ex) {
        Throwable cur = ex;
        while (cur != null) {
            if (cur instanceof OAuth2AuthenticationException authEx && authEx.getError() != null) {
                return authEx.getError();
            }
            if (cur instanceof OAuth2AuthorizationException authzEx && authzEx.getError() != null) {
                return authzEx.getError();
            }
            cur = cur.getCause();
        }
        return null;
    }

    static Integer extractHttpStatus(Throwable ex) {
        Throwable cur = ex;
        while (cur != null) {
            if (cur instanceof RestClientResponseException restEx) {
                return restEx.getStatusCode().value();
            }
            cur = cur.getCause();
        }
        return null;
    }

    static String extractAadstsCode(Throwable ex, OAuth2Error error) {
        String combined = collectMessages(ex, error);
        Matcher matcher = AADSTS_PATTERN.matcher(combined);
        return matcher.find() ? matcher.group(1) : null;
    }

    static String determineStage(String defaultStage, OAuth2Error error, Throwable ex) {
        String errorCode = error != null && error.getErrorCode() != null
            ? error.getErrorCode().toLowerCase(Locale.ROOT)
            : "";

        if (extractHttpStatus(ex) != null
            || errorCode.equals("invalid_token_response")
            || errorCode.equals("invalid_client")
            || errorCode.equals("invalid_grant")
            || errorCode.equals("unauthorized_client")) {
            return "TOKEN_EXCHANGE";
        }
        if (errorCode.equals("invalid_id_token") || errorCode.equals("invalid_token")) {
            return "ID_TOKEN_VALIDATION";
        }
        if (errorCode.equals("invalid_user_info_response")) {
            return "USER_INFO_RETRIEVAL";
        }
        if (errorCode.equals("policy_acceptance_required")
            || errorCode.equals("account_exists_link_required")
            || errorCode.equals("provider_already_linked")
            || errorCode.equals("provider_slot_occupied")
            || errorCode.equals("email_required")
            || errorCode.equals("email_not_verified")
            || errorCode.equals("account_suspended")) {
            return "ACCOUNT_RESOLUTION";
        }
        if (errorCode.equals("access_denied")
            || errorCode.equals("authorization_request_not_found")
            || errorCode.equals("invalid_state_parameter")) {
            return "AUTHORIZATION_CALLBACK";
        }
        return defaultStage;
    }

    static String sanitizeForLog(String raw) {
        if (raw == null || raw.isBlank()) {
            return "";
        }
        String masked = SENSITIVE_KV_PATTERN.matcher(raw).replaceAll("$1=[REDACTED]");
        masked = BEARER_PATTERN.matcher(masked).replaceAll("Bearer [REDACTED]");
        masked = JWT_PATTERN.matcher(masked).replaceAll("[REDACTED_JWT]");
        return masked.length() > 600 ? masked.substring(0, 600) + "..." : masked;
    }

    static String buildDiagnosticMessage(Throwable ex, OAuth2Error error) {
        StringBuilder sb = new StringBuilder();
        if (error != null && error.getDescription() != null && !error.getDescription().isBlank()) {
            sb.append(error.getDescription());
        }
        Throwable cur = ex;
        while (cur != null) {
            if (cur instanceof RestClientResponseException restEx) {
                String body = restEx.getResponseBodyAsString();
                if (body != null && !body.isBlank()) {
                    if (!sb.isEmpty()) sb.append(" | body=");
                    sb.append(body);
                }
            } else if (cur.getMessage() != null && !cur.getMessage().isBlank()) {
                if (!sb.isEmpty()) sb.append(" | cause=");
                sb.append(cur.getMessage());
            }
            cur = cur.getCause();
        }
        return sanitizeForLog(sb.toString());
    }

    private static String collectMessages(Throwable ex, OAuth2Error error) {
        StringBuilder sb = new StringBuilder();
        if (error != null) {
            if (error.getErrorCode() != null) sb.append(error.getErrorCode()).append(' ');
            if (error.getDescription() != null) sb.append(error.getDescription()).append(' ');
        }
        Throwable cur = ex;
        while (cur != null) {
            if (cur.getMessage() != null) {
                sb.append(cur.getMessage()).append(' ');
            }
            if (cur instanceof RestClientResponseException restEx) {
                String body = restEx.getResponseBodyAsString();
                if (body != null) sb.append(body).append(' ');
            }
            cur = cur.getCause();
        }
        return sb.toString();
    }
}
