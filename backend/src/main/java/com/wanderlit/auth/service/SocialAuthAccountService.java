package com.wanderlit.auth.service;

import com.wanderlit.auth.model.AccountStatus;
import com.wanderlit.auth.model.AuthProvider;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.model.UserAuthProvider;
import com.wanderlit.auth.repository.UserAuthProviderRepository;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.auth.security.StateBackedOAuth2AuthorizationRequestRepository.PendingOAuthPolicyAcceptance;
import com.wanderlit.policy.model.PolicyAuthMethod;
import com.wanderlit.policy.service.PolicyService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

@Service
public class SocialAuthAccountService {

    private final UserRepository userRepository;
    private final UserAuthProviderRepository authProviderRepository;
    private final PolicyService policyService;

    public SocialAuthAccountService(
        UserRepository userRepository,
        UserAuthProviderRepository authProviderRepository,
        PolicyService policyService
    ) {
        this.userRepository = userRepository;
        this.authProviderRepository = authProviderRepository;
        this.policyService = policyService;
    }

    @Transactional
    public User resolveOrLinkSocialUser(
        AuthProvider provider,
        String providerSubject,
        String rawEmail,
        boolean emailVerified,
        String displayName,
        String profilePicture,
        Long authenticatedLinkingUserId,
        PendingOAuthPolicyAcceptance pendingPolicyAcceptance,
        String ipAddress,
        String userAgent
    ) {
        if (providerSubject == null || providerSubject.isBlank()) {
            throw oauthError("invalid_token", "Missing provider subject identifier.");
        }
        String normalizedEmail = rawEmail == null ? null : rawEmail.trim().toLowerCase(Locale.ROOT);
        if (normalizedEmail == null || normalizedEmail.isBlank()) {
            throw oauthError("email_required", provider.getDisplayName() + " did not provide an email address.");
        }
        if (!emailVerified) {
            throw oauthError("email_not_verified", provider.getDisplayName() + " email address is not verified.");
        }

        Optional<UserAuthProvider> existingLinkOpt =
            authProviderRepository.findByProviderAndProviderUserId(provider, providerSubject);

        if (authenticatedLinkingUserId != null) {
            return linkToAuthenticatedUser(
                authenticatedLinkingUserId,
                provider,
                providerSubject,
                normalizedEmail,
                existingLinkOpt
            );
        }

        // Existing social user logs in normally without repeating signup policy checkbox
        if (existingLinkOpt.isPresent()) {
            User existingUser = existingLinkOpt.get().getUser();
            if (existingUser.getAccountStatus() != AccountStatus.ACTIVE) {
                throw oauthError("account_suspended", "This account is currently suspended.");
            }
            if (profilePicture != null && !profilePicture.isBlank() && existingUser.getProfilePicture() == null) {
                existingUser.setProfilePicture(profilePicture);
            }
            if (displayName != null && !displayName.isBlank() && isPlaceholderName(existingUser.getFullName())) {
                existingUser.setFullName(displayName);
            }
            existingUser.setLastLoginAt(Instant.now());
            return userRepository.save(existingUser);
        }

        Optional<User> existingEmailUser = userRepository.findByEmailIgnoreCase(normalizedEmail);
        if (existingEmailUser.isPresent()) {
            throw oauthError(
                "account_exists_link_required",
                "An account with this email already exists. Sign in first and connect "
                    + provider.getDisplayName()
                    + " from your account security settings."
            );
        }

        // New social signup requires prior Terms & Conditions agreement + Privacy Policy acknowledgement
        if (pendingPolicyAcceptance == null) {
            throw oauthError(
                "policy_acceptance_required",
                "Please read and agree to the Terms & Conditions and acknowledge the Privacy Policy on the Sign Up page before creating a new account."
            );
        }

        PolicyService.ValidatedPolicyPair validatedPolicies = policyService.validatePolicyAcceptanceRequest(
            true,
            pendingPolicyAcceptance.termsVersion(),
            pendingPolicyAcceptance.privacyVersion()
        );

        User newUser = new User();
        newUser.setEmail(normalizedEmail);
        newUser.setFullName(resolveInitialName(displayName, normalizedEmail));
        newUser.setProfilePicture(profilePicture);
        newUser.setEmailVerified(true);
        newUser.setAccountStatus(AccountStatus.ACTIVE);
        newUser.setRoles(Set.of(Role.READER));
        newUser.setLastLoginAt(Instant.now());
        User savedUser = userRepository.save(newUser);

        UserAuthProvider link = new UserAuthProvider();
        link.setUser(savedUser);
        link.setProvider(provider);
        link.setProviderUserId(providerSubject);
        link.setProviderEmail(normalizedEmail);
        authProviderRepository.save(link);

        policyService.saveAcceptanceRecords(
            savedUser,
            validatedPolicies.terms(),
            validatedPolicies.privacy(),
            PolicyAuthMethod.fromAuthProvider(provider),
            ipAddress,
            userAgent
        );

        return savedUser;
    }

    private User linkToAuthenticatedUser(
        Long authenticatedUserId,
        AuthProvider provider,
        String providerSubject,
        String normalizedEmail,
        Optional<UserAuthProvider> existingLinkOpt
    ) {
        User currentUser = userRepository.findById(authenticatedUserId)
            .orElseThrow(() -> oauthError("user_not_found", "Authenticated user not found."));

        if (currentUser.getAccountStatus() != AccountStatus.ACTIVE) {
            throw oauthError("account_suspended", "This account is currently suspended.");
        }

        if (existingLinkOpt.isPresent()) {
            UserAuthProvider existing = existingLinkOpt.get();
            if (!existing.getUser().getId().equals(authenticatedUserId)) {
                throw oauthError(
                    "provider_already_linked",
                    "This " + provider.getDisplayName() + " account is already linked to another WANDERLIT user."
                );
            }
            existing.setProviderEmail(normalizedEmail);
            authProviderRepository.save(existing);
            return currentUser;
        }

        Optional<UserAuthProvider> sameProviderLink =
            authProviderRepository.findByUserIdAndProvider(authenticatedUserId, provider);
        if (sameProviderLink.isPresent()) {
            throw oauthError(
                "provider_slot_occupied",
                "Your account already has a different " + provider.getDisplayName() + " identity connected."
            );
        }

        UserAuthProvider link = new UserAuthProvider();
        link.setUser(currentUser);
        link.setProvider(provider);
        link.setProviderUserId(providerSubject);
        link.setProviderEmail(normalizedEmail);
        authProviderRepository.save(link);
        return currentUser;
    }

    private static String resolveInitialName(String displayName, String email) {
        if (displayName != null && !displayName.isBlank()) {
            return displayName.trim();
        }
        int at = email.indexOf('@');
        if (at > 0 && !email.endsWith("@privaterelay.appleid.com")) {
            return email.substring(0, at);
        }
        return "Wanderlit Reader";
    }

    private static boolean isPlaceholderName(String fullName) {
        return fullName == null || fullName.isBlank() || "Wanderlit Reader".equals(fullName);
    }

    private static OAuth2AuthenticationException oauthError(String code, String description) {
        return new OAuth2AuthenticationException(new OAuth2Error(code, description, null));
    }
}
