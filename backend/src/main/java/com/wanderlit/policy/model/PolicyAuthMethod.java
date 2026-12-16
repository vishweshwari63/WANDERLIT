package com.wanderlit.policy.model;

import com.wanderlit.auth.model.AuthProvider;

public enum PolicyAuthMethod {
    EMAIL,
    GOOGLE,
    MICROSOFT,
    APPLE;

    public static PolicyAuthMethod fromAuthProvider(AuthProvider provider) {
        return switch (provider) {
            case GOOGLE -> GOOGLE;
            case MICROSOFT -> MICROSOFT;
            case APPLE -> APPLE;
        };
    }
}
