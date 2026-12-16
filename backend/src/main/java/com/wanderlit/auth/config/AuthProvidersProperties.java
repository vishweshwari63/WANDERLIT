package com.wanderlit.auth.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "wanderlit.auth")
@Getter
@Setter
public class AuthProvidersProperties {

    private String frontendUrl = "http://localhost:5173";
    private String backendUrl = "http://localhost:8080";
    private boolean requireVerifiedEmailLogin = false;
    private RateLimit rateLimit = new RateLimit();
    private Google google = new Google();
    private Microsoft microsoft = new Microsoft();
    private Apple apple = new Apple();
    private Admin admin = new Admin();

    @Getter
    @Setter
    public static class RateLimit {
        private int maxAttempts = 15;
        private int windowSeconds = 60;
    }

    @Getter
    @Setter
    public static class Google {
        private String clientId = "";
        private String clientSecret = "";

        public boolean isConfigured() {
            return hasText(clientId) && hasText(clientSecret);
        }
    }

    @Getter
    @Setter
    public static class Microsoft {
        private String clientId = "";
        private String clientSecret = "";
        private String tenantId = "common";

        public boolean isConfigured() {
            return hasText(clientId) && hasText(clientSecret) && hasText(tenantId);
        }
    }

    @Getter
    @Setter
    public static class Apple {
        private String clientId = "";
        private String teamId = "";
        private String keyId = "";
        private String privateKey = "";
        private String privateKeyPath = "";

        public boolean isConfigured() {
            return hasText(clientId)
                && hasText(teamId)
                && hasText(keyId)
                && (hasText(privateKey) || hasText(privateKeyPath));
        }
    }

    @Getter
    @Setter
    public static class Admin {
        private String invitationToken = "";
        private String passcode = "";
        private String authorizedEmail = "";
}

    private static boolean hasText(String value) {
        return value != null && !value.isBlank();
    }
}
