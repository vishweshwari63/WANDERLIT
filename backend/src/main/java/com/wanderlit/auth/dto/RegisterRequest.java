package com.wanderlit.auth.dto;

import jakarta.validation.constraints.AssertTrue;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
    @NotBlank(message = "Full name is required.")
    @Size(min = 2, max = 150, message = "Full name must be between 2 and 150 characters.")
    String fullName,

    @NotBlank(message = "Email address is required.")
    @Email(message = "Please provide a valid email address.")
    @Size(max = 255)
    String email,

    @Size(max = 30, message = "Mobile number must not exceed 30 characters.")
    String mobileNumber,

    @NotBlank(message = "Password is required.")
    @Size(min = 8, max = 128, message = "Password must be between 8 and 128 characters.")
    String password,

    @NotBlank(message = "Please confirm your password.")
    String confirmPassword,

    @AssertTrue(message = "You must read and agree to the Terms & Conditions and acknowledge the Privacy Policy of WANDERLIT.")
    boolean termsAccepted,

    String acceptedTermsVersion,

    String acceptedPrivacyVersion,

    Boolean requestAuthor
) {}
