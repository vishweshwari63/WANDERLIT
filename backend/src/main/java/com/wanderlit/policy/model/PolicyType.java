package com.wanderlit.policy.model;

import java.util.Locale;
import java.util.Optional;

public enum PolicyType {
    TERMS_AND_CONDITIONS("terms"),
    PRIVACY_POLICY("privacy");

    private final String slug;

    PolicyType(String slug) {
        this.slug = slug;
    }

    public String getSlug() {
        return slug;
    }

    public static Optional<PolicyType> fromParam(String raw) {
        if (raw == null || raw.isBlank()) {
            return Optional.empty();
        }
        String normalized = raw.trim().toLowerCase(Locale.ROOT);
        return switch (normalized) {
            case "terms", "terms_and_conditions", "terms-and-conditions" -> Optional.of(TERMS_AND_CONDITIONS);
            case "privacy", "privacy_policy", "privacy-policy" -> Optional.of(PRIVACY_POLICY);
            default -> Optional.empty();
        };
    }
}
