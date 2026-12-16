package com.wanderlit.auth.service;

import com.wanderlit.auth.exception.AuthException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

import java.util.regex.Pattern;

@Component
public class PasswordPolicyValidator {

    private static final Pattern UPPER = Pattern.compile("[A-Z]");
    private static final Pattern LOWER = Pattern.compile("[a-z]");
    private static final Pattern DIGIT = Pattern.compile("[0-9]");
    private static final Pattern SPECIAL = Pattern.compile("[^A-Za-z0-9]");

    public void validate(String password, String confirmPassword) {
        if (password == null || password.length() < 8 || password.length() > 128) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "weak_password",
                "Password must be between 8 and 128 characters."
            );
        }
        if (!UPPER.matcher(password).find()
            || !LOWER.matcher(password).find()
            || !DIGIT.matcher(password).find()
            || !SPECIAL.matcher(password).find()) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "weak_password",
                "Password must include uppercase, lowercase, a number, and a special character."
            );
        }
        if (!password.equals(confirmPassword)) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "password_mismatch",
                "Password and confirmation password do not match."
            );
        }
    }
}
