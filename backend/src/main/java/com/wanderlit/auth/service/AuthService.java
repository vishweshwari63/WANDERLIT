package com.wanderlit.auth.service;

import com.wanderlit.auth.config.AuthProvidersProperties;
import com.wanderlit.auth.dto.AuthActionRequests.AdminLoginRequest;
import com.wanderlit.auth.dto.AuthActionRequests.AdminRegisterRequest;
import com.wanderlit.auth.dto.AuthResponses.LinkedProviderSummary;
import com.wanderlit.auth.dto.AuthResponses.UserMeResponse;
import com.wanderlit.auth.dto.LoginRequest;
import com.wanderlit.auth.dto.RegisterRequest;
import com.wanderlit.auth.exception.AuthException;
import com.wanderlit.auth.model.AccountStatus;
import com.wanderlit.auth.model.AuthProvider;
import com.wanderlit.auth.model.AuthorRequest;
import com.wanderlit.auth.model.AuthorRequestStatus;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.TokenType;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.model.UserAuthProvider;
import com.wanderlit.auth.model.VerificationToken;
import com.wanderlit.auth.repository.AuthorRequestRepository;
import com.wanderlit.auth.repository.UserAuthProviderRepository;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.auth.repository.VerificationTokenRepository;
import com.wanderlit.auth.security.TokenHashUtil;
import com.wanderlit.auth.security.WanderlitUserPrincipal;
import com.wanderlit.policy.model.PolicyAuthMethod;
import com.wanderlit.policy.service.PolicyService;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.authentication.session.SessionAuthenticationStrategy;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class AuthService {

    private static final Duration EMAIL_VERIFICATION_TTL = Duration.ofHours(24);
    private static final Duration PASSWORD_RESET_TTL = Duration.ofMinutes(15);

    private final UserRepository userRepository;
    private final UserAuthProviderRepository authProviderRepository;
    private final VerificationTokenRepository tokenRepository;
    private final AuthorRequestRepository authorRequestRepository;
    private final PasswordEncoder passwordEncoder;
    private final PasswordPolicyValidator passwordPolicyValidator;
    private final AuthenticationManager authenticationManager;
    private final SecurityContextRepository securityContextRepository;
    private final SessionAuthenticationStrategy sessionAuthenticationStrategy;
    private final AuthMailService authMailService;
    private final AuthProvidersProperties properties;
    private final PolicyService policyService;

    public AuthService(
        UserRepository userRepository,
        UserAuthProviderRepository authProviderRepository,
        VerificationTokenRepository tokenRepository,
        AuthorRequestRepository authorRequestRepository,
        PasswordEncoder passwordEncoder,
        PasswordPolicyValidator passwordPolicyValidator,
        AuthenticationManager authenticationManager,
        SecurityContextRepository securityContextRepository,
        SessionAuthenticationStrategy sessionAuthenticationStrategy,
        AuthMailService authMailService,
        AuthProvidersProperties properties,
        PolicyService policyService
    ) {
        this.userRepository = userRepository;
        this.authProviderRepository = authProviderRepository;
        this.tokenRepository = tokenRepository;
        this.authorRequestRepository = authorRequestRepository;
        this.passwordEncoder = passwordEncoder;
        this.passwordPolicyValidator = passwordPolicyValidator;
        this.authenticationManager = authenticationManager;
        this.securityContextRepository = securityContextRepository;
        this.sessionAuthenticationStrategy = sessionAuthenticationStrategy;
        this.authMailService = authMailService;
        this.properties = properties;
        this.policyService = policyService;
    }

    // =========================================================
    // NORMAL USER REGISTRATION
    // =========================================================

    @Transactional
    public UserMeResponse register(
        RegisterRequest req,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        String normalizedEmail = req.email().trim().toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new AuthException(
                HttpStatus.CONFLICT,
                "email_already_exists",
                "An account with this email already exists."
            );
        }

        passwordPolicyValidator.validate(req.password(), req.confirmPassword());

        PolicyService.ValidatedPolicyPair validatedPolicies =
            policyService.validatePolicyAcceptanceRequest(
                req.termsAccepted(),
                req.acceptedTermsVersion(),
                req.acceptedPrivacyVersion()
            );

        User user = new User();
        user.setFullName(req.fullName().trim());
        user.setEmail(normalizedEmail);

        if (req.mobileNumber() != null && !req.mobileNumber().isBlank()) {
            user.setMobileNumber(req.mobileNumber().trim());
        }

        user.setPasswordHash(passwordEncoder.encode(req.password()));
        user.setEmailVerified(false);
        user.setAccountStatus(AccountStatus.ACTIVE);
        user.setRoles(Set.of(Role.READER));
        user.setLastLoginAt(Instant.now());

        User saved = userRepository.save(user);

        policyService.saveAcceptanceRecords(
            saved,
            validatedPolicies.terms(),
            validatedPolicies.privacy(),
            PolicyAuthMethod.EMAIL,
            resolveClientIp(httpRequest),
            httpRequest.getHeader("User-Agent")
        );

        if (Boolean.TRUE.equals(req.requestAuthor())) {
            AuthorRequest authorReq = new AuthorRequest();
            authorReq.setUser(saved);
            authorReq.setPenName(saved.getFullName());
            authorReq.setBio("Requested author onboarding during registration.");
            authorReq.setStatus(AuthorRequestStatus.PENDING);

            authorRequestRepository.save(authorReq);
        }

        String rawVerificationToken =
            issueToken(saved, TokenType.EMAIL_VERIFICATION, EMAIL_VERIFICATION_TTL);

        authMailService.sendEmailVerification(
            saved.getEmail(),
            rawVerificationToken
        );

        establishAuthenticatedSession(saved, httpRequest, httpResponse);

        return buildUserMeResponse(saved.getId());
    }

    // =========================================================
    // NORMAL USER LOGIN
    // =========================================================

    @Transactional
    public UserMeResponse login(
        LoginRequest req,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        String normalizedEmail = req.email().trim().toLowerCase(Locale.ROOT);

        Authentication auth = authenticationManager.authenticate(
            UsernamePasswordAuthenticationToken.unauthenticated(
                normalizedEmail,
                req.password()
            )
        );

        WanderlitUserPrincipal principal =
            (WanderlitUserPrincipal) auth.getPrincipal();

        if (properties.isRequireVerifiedEmailLogin() && !principal.isEmailVerified()) {
            throw new AuthException(
                HttpStatus.FORBIDDEN,
                "email_not_verified",
                "Please verify your email address before signing in."
            );
        }

        if (req.role() != null && !req.role().isBlank()) {
            String requestedRole = req.role().trim().toUpperCase(Locale.ROOT);

            if ("AUTHOR".equals(requestedRole)
                    && !principal.getRoles().contains(Role.AUTHOR)) {

                boolean isPending = authorRequestRepository
                    .findTopByUserIdOrderByCreatedAtDesc(principal.getUserId())
                    .map(ar -> ar.getStatus() == AuthorRequestStatus.PENDING)
                    .orElse(false);

                if (isPending) {
                    throw new AuthException(
                        HttpStatus.FORBIDDEN,
                        "author_request_pending",
                        "Your Author onboarding request is still pending administrator approval. Please sign in as Reader meanwhile."
                    );
                }

                throw new AuthException(
                    HttpStatus.FORBIDDEN,
                    "author_access_denied",
                    "Author privileges are required for Author sign-in. Sign in as Reader or request Author access from your Account Sanctuary."
                );
            }

            if ("ADMIN".equals(requestedRole)) {
                throw new AuthException(
                    HttpStatus.FORBIDDEN,
                    "admin_portal_required",
                    "Administrators must sign in through the Admin portal."
                );
            }
        }

        userRepository.findById(principal.getUserId()).ifPresent(user -> {
            user.setLastLoginAt(Instant.now());
            userRepository.save(user);
        });

        persistAuthentication(auth, httpRequest, httpResponse);

        return buildUserMeResponse(principal.getUserId());
    }

    // =========================================================
    // ADMIN REGISTRATION
    // =========================================================

    @Transactional
    public UserMeResponse registerAdmin(
        AdminRegisterRequest req,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {

        // Verify invitation token
        String configuredInvitationToken =
            properties.getAdmin().getInvitationToken();

        if (configuredInvitationToken == null
                || configuredInvitationToken.isBlank()) {

            throw new AuthException(
                HttpStatus.FORBIDDEN,
                "admin_registration_disabled",
                "Admin enlistment is not enabled. Set ADMIN_INVITATION_TOKEN in backend/.env to allow Realm Archivist registration."
            );
        }

        if (!constantTimeEquals(
                configuredInvitationToken.trim(),
                req.realmAccessCode().trim()
        )) {
            throw new AuthException(
                HttpStatus.FORBIDDEN,
                "invalid_admin_token",
                "Invalid Realm Access Code / Security Token."
            );
        }

        // Verify authorized administrator email
        String normalizedEmail =
            req.email().trim().toLowerCase(Locale.ROOT);

        String authorizedEmail =
            properties.getAdmin().getAuthorizedEmail();

        if (authorizedEmail == null
                || authorizedEmail.isBlank()
                || !normalizedEmail.equals(
                    authorizedEmail.trim().toLowerCase(Locale.ROOT)
                )) {

            throw new AuthException(
                HttpStatus.FORBIDDEN,
                "admin_email_not_authorized",
                "This email address is not authorized for Realm Archivist registration."
            );
        }

        // Prevent duplicate administrator registration
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new AuthException(
                HttpStatus.CONFLICT,
                "email_already_exists",
                "An account with this administrator email already exists."
            );
        }

        // Validate administrator password
        passwordPolicyValidator.validate(
            req.password(),
            req.password()
        );

        PolicyService.ValidatedPolicyPair validatedPolicies =
            policyService.validatePolicyAcceptanceRequest(
                req.covenantAccepted(),
                req.acceptedTermsVersion(),
                req.acceptedPrivacyVersion()
            );

        // Create administrator account
        User adminUser = new User();

        adminUser.setFullName(req.fullName().trim());
        adminUser.setEmail(normalizedEmail);
        adminUser.setPasswordHash(passwordEncoder.encode(req.password()));
        adminUser.setEmailVerified(true);
        adminUser.setAccountStatus(AccountStatus.ACTIVE);
        adminUser.setRoles(Set.of(Role.READER, Role.ADMIN));
        adminUser.setLastLoginAt(Instant.now());

        User saved = userRepository.save(adminUser);

        // Save policy acceptance
        policyService.saveAcceptanceRecords(
            saved,
            validatedPolicies.terms(),
            validatedPolicies.privacy(),
            PolicyAuthMethod.EMAIL,
            resolveClientIp(httpRequest),
            httpRequest.getHeader("User-Agent")
        );

        // Establish administrator session
        establishAuthenticatedSession(saved, httpRequest, httpResponse);

        return buildUserMeResponse(saved.getId());
    }

    // =========================================================
    // ADMIN LOGIN
    // =========================================================

    @Transactional
    public UserMeResponse loginAdmin(
        AdminLoginRequest req,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        String normalizedEmail =
            req.email().trim().toLowerCase(Locale.ROOT);

        Authentication auth = authenticationManager.authenticate(
            UsernamePasswordAuthenticationToken.unauthenticated(
                normalizedEmail,
                req.password()
            )
        );

        WanderlitUserPrincipal principal =
            (WanderlitUserPrincipal) auth.getPrincipal();

        if (!principal.getRoles().contains(Role.ADMIN)) {
            throw new AuthException(
                HttpStatus.FORBIDDEN,
                "admin_access_denied",
                "Administrator privileges are required to enter the Grand Archive."
            );
        }

        // Verify administrator security passcode
        String configuredPasscode = properties.getAdmin().getPasscode();

        if (configuredPasscode != null && !configuredPasscode.isBlank()) {
            String supplied = req.securityPasscode() != null
                ? req.securityPasscode().trim()
                : "";

            if (!constantTimeEquals(
                    configuredPasscode.trim(),
                    supplied
            )) {
                throw new AuthException(
                    HttpStatus.UNAUTHORIZED,
                    "invalid_passcode",
                    "Invalid Security Passcode / 2FA Token."
                );
            }
        }

        userRepository.findById(principal.getUserId()).ifPresent(user -> {
            user.setLastLoginAt(Instant.now());
            userRepository.save(user);
        });

        persistAuthentication(auth, httpRequest, httpResponse);

        return buildUserMeResponse(principal.getUserId());
    }

    // =========================================================
    // CONSTANT-TIME STRING COMPARISON
    // =========================================================

    private static boolean constantTimeEquals(
        String expected,
        String actual
    ) {
        return MessageDigest.isEqual(
            expected.getBytes(StandardCharsets.UTF_8),
            actual.getBytes(StandardCharsets.UTF_8)
        );
    }

    // =========================================================
    // EMAIL VERIFICATION
    // =========================================================

    @Transactional
    public void verifyEmail(String rawToken) {
        String tokenHash = TokenHashUtil.sha256Hex(rawToken.trim());

        VerificationToken token = tokenRepository
            .findByTokenHashAndTokenType(
                tokenHash,
                TokenType.EMAIL_VERIFICATION
            )
            .orElseThrow(() -> new AuthException(
                HttpStatus.BAD_REQUEST,
                "invalid_token",
                "Verification link is invalid or has expired."
            ));

        Instant now = Instant.now();

        if (!token.isUsable(now)) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "invalid_token",
                "Verification link is invalid or has expired."
            );
        }

        User user = token.getUser();
        user.setEmailVerified(true);
        userRepository.save(user);

        token.setUsedAt(now);
        tokenRepository.save(token);
    }

    @Transactional
    public void resendVerification(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new AuthException(
                HttpStatus.NOT_FOUND,
                "user_not_found",
                "User not found."
            ));

        if (user.isEmailVerified()) {
            return;
        }

        String rawToken = issueToken(
            user,
            TokenType.EMAIL_VERIFICATION,
            EMAIL_VERIFICATION_TTL
        );

        authMailService.sendEmailVerification(
            user.getEmail(),
            rawToken
        );
    }

    // =========================================================
    // FORGOT PASSWORD
    // =========================================================

    @Transactional
    public void initiateForgotPassword(String rawEmail) {
        String normalizedEmail =
            rawEmail.trim().toLowerCase(Locale.ROOT);

        Optional<User> userOpt =
            userRepository.findByEmailIgnoreCase(normalizedEmail);

        if (userOpt.isEmpty()) {
            return;
        }

        User user = userOpt.get();

        if (user.getAccountStatus() != AccountStatus.ACTIVE) {
            return;
        }

        String rawToken = issueToken(
            user,
            TokenType.PASSWORD_RESET,
            PASSWORD_RESET_TTL
        );

        authMailService.sendPasswordReset(
            user.getEmail(),
            rawToken
        );
    }

    // =========================================================
    // RESET PASSWORD
    // =========================================================

    @Transactional
    public void resetPassword(
        String rawToken,
        String newPassword,
        String confirmPassword
    ) {
        passwordPolicyValidator.validate(
            newPassword,
            confirmPassword
        );

        String tokenHash = TokenHashUtil.sha256Hex(rawToken.trim());

        VerificationToken token = tokenRepository
            .findByTokenHashAndTokenType(
                tokenHash,
                TokenType.PASSWORD_RESET
            )
            .orElseThrow(() -> new AuthException(
                HttpStatus.BAD_REQUEST,
                "invalid_token",
                "Password reset token is invalid or has expired."
            ));

        Instant now = Instant.now();

        if (!token.isUsable(now)) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "invalid_token",
                "Password reset token is invalid or has expired."
            );
        }

        User user = token.getUser();

        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepository.save(user);

        token.setUsedAt(now);
        tokenRepository.save(token);
    }

    // =========================================================
    // DISCONNECT AUTH PROVIDER
    // =========================================================

    @Transactional
    public UserMeResponse disconnectProvider(
        Long userId,
        AuthProvider provider
    ) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new AuthException(
                HttpStatus.NOT_FOUND,
                "user_not_found",
                "User not found."
            ));

        UserAuthProvider link =
            authProviderRepository.findByUserIdAndProvider(userId, provider)
                .orElseThrow(() -> new AuthException(
                    HttpStatus.NOT_FOUND,
                    "provider_not_linked",
                    provider.getDisplayName()
                        + " is not currently linked to your account."
                ));

        List<UserAuthProvider> allLinks =
            authProviderRepository.findByUserId(userId);

        boolean hasPassword =
            user.getPasswordHash() != null
                && !user.getPasswordHash().isBlank();

        int usableMethods = (hasPassword ? 1 : 0) + allLinks.size();

        if (usableMethods <= 1) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "last_auth_method",
                "Cannot disconnect your only authentication method. Set a password or link another provider first."
            );
        }

        authProviderRepository.delete(link);

        return buildUserMeResponse(userId);
    }

    // =========================================================
    // REQUEST AUTHOR PRIVILEGES
    // =========================================================

    @Transactional
    public AuthorRequest requestAuthorPrivileges(
        Long userId,
        String penName,
        String bio
    ) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new AuthException(
                HttpStatus.NOT_FOUND,
                "user_not_found",
                "User not found."
            ));

        if (user.getRoles().contains(Role.AUTHOR)) {
            throw new AuthException(
                HttpStatus.CONFLICT,
                "already_author",
                "Your account already holds Author privileges."
            );
        }

        Optional<AuthorRequest> existing =
            authorRequestRepository.findTopByUserIdOrderByCreatedAtDesc(userId);

        if (existing.isPresent()
                && existing.get().getStatus() == AuthorRequestStatus.PENDING) {

            throw new AuthException(
                HttpStatus.CONFLICT,
                "request_pending",
                "An author privilege request is already pending review."
            );
        }

        AuthorRequest request = new AuthorRequest();

        request.setUser(user);
        request.setPenName(penName.trim());
        request.setBio(bio == null ? null : bio.trim());
        request.setStatus(AuthorRequestStatus.PENDING);

        return authorRequestRepository.save(request);
    }

    // =========================================================
    // APPROVE AUTHOR REQUEST
    // =========================================================

    @Transactional
    public AuthorRequest approveAuthorRequest(
        Long requestId,
        Long adminUserId
    ) {
        AuthorRequest authorRequest =
            authorRequestRepository.findById(requestId)
                .orElseThrow(() -> new AuthException(
                    HttpStatus.NOT_FOUND,
                    "request_not_found",
                    "Author request not found."
                ));

        User adminUser = userRepository.findById(adminUserId)
            .orElseThrow(() -> new AuthException(
                HttpStatus.NOT_FOUND,
                "user_not_found",
                "Admin user not found."
            ));

        User applicant = authorRequest.getUser();

        applicant.getRoles().add(Role.AUTHOR);
        userRepository.save(applicant);

        authorRequest.setStatus(AuthorRequestStatus.APPROVED);
        authorRequest.setReviewedBy(adminUser);
        authorRequest.setReviewedAt(Instant.now());

        return authorRequestRepository.save(authorRequest);
    }

    // =========================================================
    // BUILD CURRENT USER RESPONSE
    // =========================================================

    @Transactional(readOnly = true)
    public UserMeResponse buildUserMeResponse(Long userId) {
        User user = userRepository.findById(userId)
            .orElseThrow(() -> new AuthException(
                HttpStatus.NOT_FOUND,
                "user_not_found",
                "User not found."
            ));

        List<LinkedProviderSummary> providers =
            authProviderRepository.findByUserId(userId).stream()
                .map(p -> new LinkedProviderSummary(
                    p.getProvider().getRegistrationId(),
                    p.getProvider().getDisplayName(),
                    p.getProviderEmail(),
                    p.getCreatedAt()
                ))
                .toList();

        String authorRequestStatus =
            authorRequestRepository.findTopByUserIdOrderByCreatedAtDesc(userId)
                .map(req -> req.getStatus().name())
                .orElse(null);

        Set<String> roleNames = user.getRoles().stream()
            .map(Enum::name)
            .collect(Collectors.toUnmodifiableSet());

        return new UserMeResponse(
            true,
            user.getId(),
            user.getFullName(),
            user.getEmail(),
            user.getMobileNumber(),
            user.getThemePreference(),
            user.getProfilePicture(),
            user.isEmailVerified(),
            user.getAccountStatus().name(),
            roleNames,
            user.getPasswordHash() != null
                && !user.getPasswordHash().isBlank(),
            providers,
            authorRequestStatus,
            user.getCreatedAt(),
            user.getLastLoginAt()
        );
    }

    // =========================================================
    // ISSUE VERIFICATION / RESET TOKEN
    // =========================================================

    @Transactional
    public String issueToken(
        User user,
        TokenType tokenType,
        Duration ttl
    ) {
        Instant now = Instant.now();

        tokenRepository.invalidateActiveTokens(
            user.getId(),
            tokenType,
            now
        );

        String rawToken = TokenHashUtil.generateRawToken();

        VerificationToken entity = new VerificationToken();

        entity.setUser(user);
        entity.setTokenHash(TokenHashUtil.sha256Hex(rawToken));
        entity.setTokenType(tokenType);
        entity.setExpiresAt(now.plus(ttl));

        tokenRepository.save(entity);

        return rawToken;
    }

    // =========================================================
    // ESTABLISH AUTHENTICATED SESSION
    // =========================================================

    private void establishAuthenticatedSession(
        User user,
        HttpServletRequest request,
        HttpServletResponse response
    ) {
        WanderlitUserPrincipal principal =
            WanderlitUserPrincipal.fromUser(user);

        Authentication auth =
            UsernamePasswordAuthenticationToken.authenticated(
                principal,
                null,
                principal.getAuthorities()
            );

        persistAuthentication(auth, request, response);
    }

    // =========================================================
    // PERSIST AUTHENTICATION
    // =========================================================

    private void persistAuthentication(
        Authentication authentication,
        HttpServletRequest request,
        HttpServletResponse response
    ) {
        sessionAuthenticationStrategy.onAuthentication(
            authentication,
            request,
            response
        );

        SecurityContext context =
            SecurityContextHolder.createEmptyContext();

        context.setAuthentication(authentication);

        SecurityContextHolder.setContext(context);

        securityContextRepository.saveContext(
            context,
            request,
            response
        );
    }

    // =========================================================
    // RESOLVE CLIENT IP
    // =========================================================

    private static String resolveClientIp(HttpServletRequest request) {
        if (request == null) {
            return null;
        }

        String forwarded = request.getHeader("X-Forwarded-For");

        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }

        return request.getRemoteAddr();
    }
}