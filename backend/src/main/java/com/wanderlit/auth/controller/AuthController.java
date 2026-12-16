package com.wanderlit.auth.controller;

import com.wanderlit.auth.dto.AuthActionRequests.AdminLoginRequest;
import com.wanderlit.auth.dto.AuthActionRequests.AdminRegisterRequest;
import com.wanderlit.auth.dto.AuthActionRequests.AuthorUpgradeRequest;
import com.wanderlit.auth.dto.AuthActionRequests.ForgotPasswordRequest;
import com.wanderlit.auth.dto.AuthActionRequests.ResetPasswordRequest;
import com.wanderlit.auth.dto.AuthActionRequests.VerifyEmailRequest;
import com.wanderlit.auth.dto.AuthResponses.MessageResponse;
import com.wanderlit.auth.dto.AuthResponses.ProviderAvailability;
import com.wanderlit.auth.dto.AuthResponses.UserMeResponse;
import com.wanderlit.auth.dto.LoginRequest;
import com.wanderlit.auth.dto.RegisterRequest;
import com.wanderlit.auth.exception.AuthException;
import com.wanderlit.auth.model.AuthProvider;
import com.wanderlit.auth.model.AuthorRequest;
import com.wanderlit.auth.security.StateBackedOAuth2AuthorizationRequestRepository;
import com.wanderlit.auth.security.StateBackedOAuth2AuthorizationRequestRepository.PendingOAuthPolicyAcceptance;
import com.wanderlit.auth.security.WanderlitClientRegistrationRepository;
import com.wanderlit.auth.security.WanderlitOidcUserService;
import com.wanderlit.auth.security.WanderlitUserPrincipal;
import com.wanderlit.auth.service.AuthService;
import com.wanderlit.policy.dto.PolicyDtos.PrepareOAuthSignupRequest;
import com.wanderlit.policy.service.PolicyService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final WanderlitClientRegistrationRepository clientRegistrationRepository;
    private final PolicyService policyService;

    public AuthController(
        AuthService authService,
        WanderlitClientRegistrationRepository clientRegistrationRepository,
        PolicyService policyService
    ) {
        this.authService = authService;
        this.clientRegistrationRepository = clientRegistrationRepository;
        this.policyService = policyService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserMeResponse> me(@AuthenticationPrincipal WanderlitUserPrincipal principal) {
        if (principal == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }
        return ResponseEntity.ok(authService.buildUserMeResponse(principal.getUserId()));
    }

    @GetMapping("/csrf")
    public Map<String, String> csrf(CsrfToken csrfToken) {
        return Map.of(
            "headerName", csrfToken.getHeaderName(),
            "parameterName", csrfToken.getParameterName(),
            "token", csrfToken.getToken()
        );
    }

    @GetMapping("/providers")
    public List<ProviderAvailability> providers() {
        return Arrays.stream(AuthProvider.values())
            .map(provider -> {
                boolean configured = clientRegistrationRepository.isProviderConfigured(provider);
                return new ProviderAvailability(
                    provider.getRegistrationId(),
                    provider.getDisplayName(),
                    configured,
                    configured ? "/oauth2/authorization/" + provider.getRegistrationId() : null
                );
            })
            .toList();
    }

    @PostMapping("/register")
    public ResponseEntity<UserMeResponse> register(
        @Valid @RequestBody RegisterRequest request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        UserMeResponse created = authService.register(request, httpRequest, httpResponse);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/oauth/prepare-signup")
    public ResponseEntity<Map<String, Object>> prepareOAuthSignup(
        @Valid @RequestBody PrepareOAuthSignupRequest request,
        HttpServletRequest httpRequest
    ) {
        PolicyService.ValidatedPolicyPair validated = policyService.validatePolicyAcceptanceRequest(
            request.policyAccepted(),
            request.termsVersion(),
            request.privacyVersion()
        );
        HttpSession session = httpRequest.getSession(true);
        session.setAttribute(
            StateBackedOAuth2AuthorizationRequestRepository.SESSION_OAUTH_POLICY_ACCEPTANCE,
            new PendingOAuthPolicyAcceptance(
                validated.terms().getVersion(),
                validated.privacy().getVersion()
            )
        );
        return ResponseEntity.ok(Map.of(
            "prepared", true,
            "termsVersion", validated.terms().getVersion(),
            "privacyVersion", validated.privacy().getVersion()
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<UserMeResponse> login(
        @Valid @RequestBody LoginRequest request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        return ResponseEntity.ok(authService.login(request, httpRequest, httpResponse));
    }

    @PostMapping("/admin/register")
    public ResponseEntity<UserMeResponse> registerAdmin(
        @Valid @RequestBody AdminRegisterRequest request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        UserMeResponse created = authService.registerAdmin(request, httpRequest, httpResponse);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PostMapping("/admin/login")
    public ResponseEntity<UserMeResponse> loginAdmin(
        @Valid @RequestBody AdminLoginRequest request,
        HttpServletRequest httpRequest,
        HttpServletResponse httpResponse
    ) {
        return ResponseEntity.ok(authService.loginAdmin(request, httpRequest, httpResponse));
    }

    @PostMapping("/verify-email")
    public ResponseEntity<MessageResponse> verifyEmail(@Valid @RequestBody VerifyEmailRequest request) {
        authService.verifyEmail(request.token());
        return ResponseEntity.ok(new MessageResponse("Your email address has been verified.", true));
    }

    @PostMapping("/resend-verification")
    public ResponseEntity<MessageResponse> resendVerification(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        authService.resendVerification(principal.getUserId());
        return ResponseEntity.ok(new MessageResponse("Verification instructions have been dispatched.", true));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<MessageResponse> forgotPassword(@Valid @RequestBody ForgotPasswordRequest request) {
        authService.initiateForgotPassword(request.email());
        return ResponseEntity.ok(
            new MessageResponse(
                "If an account exists for that email, password reset instructions have been sent.",
                true
            )
        );
    }

    @PostMapping("/reset-password")
    public ResponseEntity<MessageResponse> resetPassword(
        @Valid @RequestBody ResetPasswordRequest request,
        HttpServletRequest httpRequest
    ) {
        authService.resetPassword(request.token(), request.newPassword(), request.confirmPassword());
        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.ok(
            new MessageResponse("Password has been reset successfully. Please sign in again.", true)
        );
    }

    @PostMapping("/link/{providerId}")
    public ResponseEntity<Map<String, String>> initiateProviderLink(
        @PathVariable String providerId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal,
        HttpServletRequest request
    ) {
        AuthProvider provider = AuthProvider.fromRegistrationId(providerId)
            .orElseThrow(() -> new AuthException(
                HttpStatus.BAD_REQUEST,
                "unsupported_provider",
                "Unsupported authentication provider."
            ));

        if (!clientRegistrationRepository.isProviderConfigured(provider)) {
            throw new AuthException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "provider_not_configured",
                provider.getDisplayName() + " OAuth2 credentials are not configured on the server."
            );
        }

        HttpSession session = request.getSession(true);
        session.setAttribute(WanderlitOidcUserService.SESSION_LINK_USER_ID, principal.getUserId());

        return ResponseEntity.ok(Map.of(
            "provider", provider.getRegistrationId(),
            "authorizationUrl", "/oauth2/authorization/" + provider.getRegistrationId()
        ));
    }

    @DeleteMapping("/providers/{providerId}")
    public ResponseEntity<UserMeResponse> disconnectProvider(
        @PathVariable String providerId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        AuthProvider provider = AuthProvider.fromRegistrationId(providerId)
            .orElseThrow(() -> new AuthException(
                HttpStatus.BAD_REQUEST,
                "unsupported_provider",
                "Unsupported authentication provider."
            ));

        return ResponseEntity.ok(authService.disconnectProvider(principal.getUserId(), provider));
    }

    @PostMapping("/request-author")
    public ResponseEntity<Map<String, Object>> requestAuthor(
        @Valid @RequestBody AuthorUpgradeRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        AuthorRequest created = authService.requestAuthorPrivileges(
            principal.getUserId(),
            request.penName(),
            request.bio()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "id", created.getId(),
            "status", created.getStatus().name(),
            "penName", created.getPenName()
        ));
    }
}
