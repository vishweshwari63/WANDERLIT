package com.wanderlit.auth.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthActionRequests {

    private AuthActionRequests() {}

    public record ForgotPasswordRequest(
        @NotBlank(message = "Email address is required.")
        @Email(message = "Please provide a valid email address.")
        String email
    ) {}

    public record ResetPasswordRequest(
        @NotBlank(message = "Reset token is required.")
        String token,

        @NotBlank(message = "New password is required.")
        @Size(min = 8, max = 128, message = "Password must be between 8 and 128 characters.")
        String newPassword,

        @NotBlank(message = "Please confirm your new password.")
        String confirmPassword
    ) {}

    public record VerifyEmailRequest(
        @NotBlank(message = "Verification token is required.")
        String token
    ) {}

    public record AuthorUpgradeRequest(
        @NotBlank(message = "Pen name is required.")
        @Size(min = 2, max = 150, message = "Pen name must be between 2 and 150 characters.")
        String penName,

        @Size(max = 1000, message = "Bio must be 1000 characters or fewer.")
        String bio
    ) {}

    public record AdminLoginRequest(
        @NotBlank(message = "Administrator email is required.")
        @Email(message = "Please provide a valid administrator email.")
        String email,

        @NotBlank(message = "Security key / password is required.")
        String password,

        @Size(max = 32, message = "Security passcode must not exceed 32 characters.")
        String securityPasscode
    ) {}

    public record AdminRegisterRequest(
        @NotBlank(message = "Full name & title is required.")
        @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters.")
        String fullName,

        @NotBlank(message = "Administrator email is required.")
        @Email(message = "Please provide a valid administrator email.")
        @Size(max = 255)
        String email,

        @NotBlank(message = "Realm access code / security token is required.")
        @Size(max = 128)
        String realmAccessCode,

        @NotBlank(message = "Security key / password is required.")
        @Size(min = 8, max = 128, message = "Password must be between 8 and 128 characters.")
        String password,

        @AssertTrue(message = "You must agree to the Realm Confidentiality Covenant & Data Security Protocol.")
        boolean covenantAccepted,

        String acceptedTermsVersion,

        String acceptedPrivacyVersion
    ) {}
}
