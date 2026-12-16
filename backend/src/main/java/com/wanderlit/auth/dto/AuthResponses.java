package com.wanderlit.auth.dto;

import java.time.Instant;
import java.util.List;
import java.util.Set;

public final class AuthResponses {

    private AuthResponses() {}

    public record LinkedProviderSummary(
        String provider,
        String displayName,
        String providerEmail,
        Instant linkedAt
    ) {}

    public record UserMeResponse(
        boolean authenticated,
        Long id,
        String fullName,
        String email,
        String mobileNumber,
        String themePreference,
        String profilePicture,
        boolean emailVerified,
        String accountStatus,
        Set<String> roles,
        boolean hasPassword,
        List<LinkedProviderSummary> linkedProviders,
        String authorRequestStatus,
        Instant createdAt,
        Instant lastLoginAt
    ) {}

    public record ProviderAvailability(
        String id,
        String name,
        boolean configured,
        String authorizationUrl
    ) {}

    public record MessageResponse(
        String message,
        boolean success
    ) {}

    public record ErrorResponse(
        String error,
        String message,
        int status
    ) {}
}
