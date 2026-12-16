package com.wanderlit.auth.service;

import com.wanderlit.auth.config.AuthProvidersProperties;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.MailException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@Service
public class AuthMailService {

    private final JavaMailSender mailSender;
    private final AuthProvidersProperties properties;

    @Value("${spring.mail.username:noreply@wanderlit.app}")
    private String senderEmail;

    @Value("${wanderlit.auth.mail-enabled:true}")
    private boolean mailEnabled;

    public AuthMailService(
            JavaMailSender mailSender,
            AuthProvidersProperties properties) {
        this.mailSender = mailSender;
        this.properties = properties;
    }

    public void sendEmailVerification(String recipientEmail, String rawToken) {

        String link = properties.getFrontendUrl()
                + "/verify-email?token="
                + URLEncoder.encode(rawToken, StandardCharsets.UTF_8);

        String subject = "Verify your WANDERLIT account";

        String text = """
                Welcome to WANDERLIT!

                Thank you for creating your account.

                Please verify your email address using this link:

                %s

                If you did not create this account, you can ignore this email.
                """.formatted(link);

        sendEmail(recipientEmail, subject, text);
    }

    public void sendPasswordReset(String recipientEmail, String rawToken) {

        String link = properties.getFrontendUrl()
                + "/reset-password?token="
                + URLEncoder.encode(rawToken, StandardCharsets.UTF_8);

        String subject = "Reset your WANDERLIT password";

        String text = """
                Hello!

                We received a request to reset your WANDERLIT password.

                Use the following link to create a new password:

                %s

                This link expires in 15 minutes.

                If you did not request a password reset, please ignore this email.
                """.formatted(link);

        sendEmail(recipientEmail, subject, text);
    }

    private void sendEmail(
            String recipientEmail,
            String subject,
            String text) {

        if (!mailEnabled) {
            return;
        }

        try {
            MimeMessage message = mailSender.createMimeMessage();

            MimeMessageHelper helper =
                    new MimeMessageHelper(message, false, "UTF-8");
            System.out.println("WANDERLIT SMTP SENDER: " + senderEmail);
            helper.setFrom(senderEmail);
            helper.setTo(recipientEmail);
            helper.setSubject(subject);
            helper.setText(text, false);

            mailSender.send(message);

        } catch (MessagingException | MailException exception) {
            throw new IllegalStateException(
                    "Unable to send authentication email.",
                    exception
            );
        }
    }
}