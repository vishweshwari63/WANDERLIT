package com.wanderlit.auth.model;

import java.util.Locale;
import java.util.Optional;

public enum AuthProvider {
    GOOGLE("google", "Google"),
    MICROSOFT("microsoft", "Microsoft"),
    APPLE("apple", "Apple");

    private final String registrationId;
    private final String displayName;

    AuthProvider(String registrationId, String displayName) {
        this.registrationId = registrationId;
        this.displayName = displayName;
    }

    public String getRegistrationId() {
        return registrationId;
    }

    public String getDisplayName() {
        return displayName;
    }

    public static Optional<AuthProvider> fromRegistrationId(String registrationId) {
        if (registrationId == null) {
            return Optional.empty();
        }
        String normalized = registrationId.trim().toLowerCase(Locale.ROOT);
        for (AuthProvider provider : values()) {
            if (provider.registrationId.equals(normalized)) {
                return Optional.of(provider);
            }
        }
        return Optional.empty();
    }
}
