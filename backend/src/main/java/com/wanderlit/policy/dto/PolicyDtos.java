package com.wanderlit.policy.dto;

import com.wanderlit.policy.model.PolicyType;
import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

public final class PolicyDtos {

    private PolicyDtos() {}

    public record PolicySectionDto(
        int number,
        String id,
        String title,
        List<String> paragraphs,
        List<String> bullets,
        String importantClause
    ) {}

    public record PolicyDocumentResponse(
        Long id,
        String policyType,
        String version,
        String title,
        String subtitle,
        String status,
        LocalDate effectiveDate,
        LocalDate lastUpdatedDate,
        Instant publishedAt,
        List<PolicySectionDto> sections
    ) {}

    public record CurrentPoliciesResponse(
        PolicyDocumentResponse terms,
        PolicyDocumentResponse privacy
    ) {}

    public record PolicyAcceptanceRecordDto(
        Long id,
        String policyType,
        String policyVersion,
        String acceptanceAction,
        String authMethod,
        Instant acceptedAt
    ) {}

    public record PrepareOAuthSignupRequest(
        @AssertTrue(message = "You must agree to the Terms & Conditions and acknowledge the Privacy Policy.")
        boolean policyAccepted,
        String termsVersion,
        String privacyVersion
    ) {}

    public record AcceptPoliciesRequest(
        @AssertTrue(message = "You must agree to the Terms & Conditions and acknowledge the Privacy Policy.")
        boolean policyAccepted,
        String termsVersion,
        String privacyVersion
    ) {}

    public record SavePolicyDraftRequest(
        @NotNull(message = "Policy type is required.")
        PolicyType policyType,
        @NotBlank(message = "Policy version is required.")
        String version,
        @NotBlank(message = "Title is required.")
        String title,
        @NotBlank(message = "Subtitle is required.")
        String subtitle,
        @NotNull(message = "Effective date is required.")
        LocalDate effectiveDate,
        @NotEmpty(message = "Policy must contain at least one section.")
        List<PolicySectionDto> sections
    ) {}
}
