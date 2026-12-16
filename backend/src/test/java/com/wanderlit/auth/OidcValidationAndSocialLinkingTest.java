package com.wanderlit.auth;

import com.wanderlit.auth.config.AuthProvidersProperties;
import com.wanderlit.auth.model.AuthProvider;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserAuthProviderRepository;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.auth.security.AppleUserFormPostFilter;
import com.wanderlit.auth.security.StateBackedOAuth2AuthorizationRequestRepository;
import com.wanderlit.auth.security.StateBackedOAuth2AuthorizationRequestRepository.PendingOAuthPolicyAcceptance;
import com.wanderlit.auth.security.WanderlitClientRegistrationRepository;
import com.wanderlit.auth.security.WanderlitOidcIdTokenDecoderFactory;
import com.wanderlit.auth.security.WanderlitOidcUserService;
import com.wanderlit.auth.service.AuthService;
import com.wanderlit.auth.service.SocialAuthAccountService;
import com.wanderlit.policy.repository.UserPolicyAcceptanceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.OAuth2AccessToken;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUserAuthority;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import tools.jackson.databind.ObjectMapper;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

@SpringBootTest
@ActiveProfiles("test")
class OidcValidationAndSocialLinkingTest {

    @Autowired
    private AuthProvidersProperties properties;

    @Autowired
    private WanderlitClientRegistrationRepository registrationRepository;

    @Autowired
    private SocialAuthAccountService socialAuthAccountService;

    @Autowired
    private StateBackedOAuth2AuthorizationRequestRepository authRequestRepository;

    @Autowired
    private AppleUserFormPostFilter appleUserFormPostFilter;

    @Autowired
    private AuthService authService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserAuthProviderRepository authProviderRepository;

    @Autowired
    private UserPolicyAcceptanceRepository policyAcceptanceRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private ObjectMapper objectMapper;

    private WanderlitOidcUserService offlineOidcUserService;

    @BeforeEach
    void cleanDatabase() {
        policyAcceptanceRepository.deleteAll();
        authProviderRepository.deleteAll();
        userRepository.deleteAll();
        RequestContextHolder.resetRequestAttributes();
        offlineOidcUserService = new WanderlitOidcUserService(
            req -> new DefaultOidcUser(
                Set.of(new OidcUserAuthority(req.getIdToken())),
                req.getIdToken()
            ),
            socialAuthAccountService,
            authRequestRepository,
            objectMapper
        );
    }

    @Test
    void googleIssuerAndAudienceValidationAndLogin() {
        TestDecoderFactory factory = new TestDecoderFactory(properties);
        ClientRegistration google = registrationRepository.findByRegistrationId("google");
        assertNotNull(google);

        OAuth2TokenValidator<Jwt> validator = factory.validatorFor(google);

        Jwt validJwt = Jwt.withTokenValue("valid-google")
            .header("alg", "RS256")
            .claim("iss", "https://accounts.google.com")
            .claim("aud", List.of("test-google-client-id"))
            .claim("sub", "google-sub-1")
            .issuedAt(Instant.now())
            .expiresAt(Instant.now().plusSeconds(300))
            .build();
        assertFalse(validator.validate(validJwt).hasErrors());

        Jwt wrongIssuer = Jwt.withTokenValue("bad-iss")
            .header("alg", "RS256")
            .claim("iss", "https://evil.example.com")
            .claim("aud", List.of("test-google-client-id"))
            .issuedAt(Instant.now())
            .expiresAt(Instant.now().plusSeconds(300))
            .build();
        assertTrue(validator.validate(wrongIssuer).hasErrors());

        Jwt wrongAudience = Jwt.withTokenValue("bad-aud")
            .header("alg", "RS256")
            .claim("iss", "https://accounts.google.com")
            .claim("aud", List.of("other-client"))
            .issuedAt(Instant.now())
            .expiresAt(Instant.now().plusSeconds(300))
            .build();
        assertTrue(validator.validate(wrongAudience).hasErrors());

        OidcIdToken validGoogleToken = new OidcIdToken(
            "google-id-token",
            Instant.now(),
            Instant.now().plusSeconds(300),
            Map.of(
                "sub", "google-sub-1",
                "email", "google.reader@wanderlit.app",
                "email_verified", true,
                "name", "Google Reader",
                "picture", "https://lh3.googleusercontent.com/avatar"
            )
        );
        MockHttpServletRequest googleReq = new MockHttpServletRequest("GET", "/login/oauth2/code/google");
        googleReq.getSession(true).setAttribute(
            StateBackedOAuth2AuthorizationRequestRepository.SESSION_OAUTH_POLICY_ACCEPTANCE,
            new PendingOAuthPolicyAcceptance("1.0.0", "1.0.0")
        );
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(googleReq));

        OidcUser googleLoaded = offlineOidcUserService.loadUser(
            new OidcUserRequest(
                google,
                new OAuth2AccessToken(OAuth2AccessToken.TokenType.BEARER, "t", Instant.now(), Instant.now().plusSeconds(300)),
                validGoogleToken
            )
        );
        assertEquals("Google Reader", googleLoaded.getAttribute("name"));
        User googleUser = userRepository.findByEmailIgnoreCase("google.reader@wanderlit.app").orElseThrow();
        assertEquals(2, policyAcceptanceRepository.findByUserIdOrderByAcceptedAtDesc(googleUser.getId()).size());

        OidcIdToken unverifiedGoogleToken = new OidcIdToken(
            "google-id-unverified",
            Instant.now(),
            Instant.now().plusSeconds(300),
            Map.of(
                "sub", "google-sub-2",
                "email", "unverified@wanderlit.app",
                "email_verified", false,
                "name", "Unverified"
            )
        );
        assertThrows(
            OAuth2AuthenticationException.class,
            () -> offlineOidcUserService.loadUser(
                new OidcUserRequest(
                    google,
                    new OAuth2AccessToken(OAuth2AccessToken.TokenType.BEARER, "t2", Instant.now(), Instant.now().plusSeconds(300)),
                    unverifiedGoogleToken
                )
            )
        );
    }

    @Test
    void microsoftMultiTenantIssuerValidationAndLogin() {
        TestDecoderFactory factory = new TestDecoderFactory(properties);
        ClientRegistration microsoft = registrationRepository.findByRegistrationId("microsoft");
        assertNotNull(microsoft);
        OAuth2TokenValidator<Jwt> validator = factory.validatorFor(microsoft);

        String orgTid = "11111111-2222-3333-4444-555555555555";
        Jwt validOrgJwt = Jwt.withTokenValue("valid-ms-org")
            .header("alg", "RS256")
            .claim("iss", "https://login.microsoftonline.com/" + orgTid + "/v2.0")
            .claim("tid", orgTid)
            .claim("aud", List.of("test-microsoft-client-id"))
            .issuedAt(Instant.now())
            .expiresAt(Instant.now().plusSeconds(300))
            .build();
        assertFalse(validator.validate(validOrgJwt).hasErrors());

        String personalTid = "9188040d-6c67-4c5b-b112-36a304b66dad";
        Jwt validPersonalJwt = Jwt.withTokenValue("valid-ms-personal")
            .header("alg", "RS256")
            .claim("iss", "https://login.microsoftonline.com/" + personalTid + "/v2.0")
            .claim("tid", personalTid)
            .claim("aud", List.of("test-microsoft-client-id"))
            .issuedAt(Instant.now())
            .expiresAt(Instant.now().plusSeconds(300))
            .build();
        assertFalse(validator.validate(validPersonalJwt).hasErrors());

        Jwt mismatchedIssuer = Jwt.withTokenValue("bad-ms-iss")
            .header("alg", "RS256")
            .claim("iss", "https://login.microsoftonline.com/other-tenant/v2.0")
            .claim("tid", orgTid)
            .claim("aud", List.of("test-microsoft-client-id"))
            .issuedAt(Instant.now())
            .expiresAt(Instant.now().plusSeconds(300))
            .build();
        assertTrue(validator.validate(mismatchedIssuer).hasErrors());

        OidcIdToken msIdToken = new OidcIdToken(
            "ms-id-token",
            Instant.now(),
            Instant.now().plusSeconds(300),
            Map.of(
                "sub", "ms-sub-001",
                "preferred_username", "reader@contoso.com",
                "name", "Contoso Reader"
            )
        );
        MockHttpServletRequest msHttpReq = new MockHttpServletRequest("GET", "/login/oauth2/code/microsoft");
        msHttpReq.getSession(true).setAttribute(
            StateBackedOAuth2AuthorizationRequestRepository.SESSION_OAUTH_POLICY_ACCEPTANCE,
            new PendingOAuthPolicyAcceptance("1.0.0", "1.0.0")
        );
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(msHttpReq));

        OidcUserRequest msRequest = new OidcUserRequest(
            microsoft,
            new OAuth2AccessToken(OAuth2AccessToken.TokenType.BEARER, "token", Instant.now(), Instant.now().plusSeconds(300)),
            msIdToken
        );
        OidcUser loaded = offlineOidcUserService.loadUser(msRequest);
        assertEquals("Contoso Reader", loaded.getAttribute("name"));
        assertTrue(userRepository.findByEmailIgnoreCase("reader@contoso.com").isPresent());
    }

    @Test
    void appleFirstLoginNameCaptureAndPrivateRelayAndSubsequentLoginWithoutName() throws Exception {
        ClientRegistration apple = registrationRepository.findByRegistrationId("apple");
        assertNotNull(apple);

        MockHttpServletRequest firstPost = new MockHttpServletRequest("POST", "/login/oauth2/code/apple");
        firstPost.setParameter("state", "apple-state-1");
        firstPost.setParameter("user", "{\"name\":{\"firstName\":\"Kavi\",\"lastName\":\"Arasan\"},\"email\":\"xyz@privaterelay.appleid.com\"}");
        firstPost.getSession(true).setAttribute(
            StateBackedOAuth2AuthorizationRequestRepository.SESSION_OAUTH_POLICY_ACCEPTANCE,
            new PendingOAuthPolicyAcceptance("1.0.0", "1.0.0")
        );
        RequestContextHolder.setRequestAttributes(new ServletRequestAttributes(firstPost));

        appleUserFormPostFilter.doFilter(firstPost, new MockHttpServletResponse(), (req, res) -> {
            OidcIdToken firstToken = new OidcIdToken(
                "apple-id-1",
                Instant.now(),
                Instant.now().plusSeconds(300),
                Map.of(
                    "sub", "apple-sub-99",
                    "email", "xyz@privaterelay.appleid.com",
                    "email_verified", "true",
                    "is_private_email", "true"
                )
            );
            OidcUserRequest req1 = new OidcUserRequest(
                apple,
                new OAuth2AccessToken(OAuth2AccessToken.TokenType.BEARER, "t", Instant.now(), Instant.now().plusSeconds(300)),
                firstToken
            );
            offlineOidcUserService.loadUser(req1);
        });

        User created = userRepository.findByEmailIgnoreCase("xyz@privaterelay.appleid.com").orElseThrow();
        assertEquals("Kavi Arasan", created.getFullName());
        assertTrue(created.isEmailVerified());

        RequestContextHolder.resetRequestAttributes();
        OidcIdToken secondToken = new OidcIdToken(
            "apple-id-2",
            Instant.now(),
            Instant.now().plusSeconds(300),
            Map.of(
                "sub", "apple-sub-99",
                "email", "xyz@privaterelay.appleid.com",
                "email_verified", true
            )
        );
        OidcUserRequest req2 = new OidcUserRequest(
            apple,
            new OAuth2AccessToken(OAuth2AccessToken.TokenType.BEARER, "t2", Instant.now(), Instant.now().plusSeconds(300)),
            secondToken
        );
        offlineOidcUserService.loadUser(req2);

        User reloaded = userRepository.findByEmailIgnoreCase("xyz@privaterelay.appleid.com").orElseThrow();
        assertEquals("Kavi Arasan", reloaded.getFullName());
        assertEquals(1, userRepository.count());
    }

    @Test
    void accountLinkingRejectsBlindEmailMatchAndProtectsSoleAuthMethod() {
        User passwordUser = new User();
        passwordUser.setFullName("Existing Reader");
        passwordUser.setEmail("shared@wanderlit.app");
        passwordUser.setPasswordHash(passwordEncoder.encode("SecretPass1!"));
        passwordUser.setEmailVerified(true);
        passwordUser.setRoles(Set.of(Role.READER));
        passwordUser = userRepository.save(passwordUser);

        OAuth2AuthenticationException ex = assertThrows(
            OAuth2AuthenticationException.class,
            () -> socialAuthAccountService.resolveOrLinkSocialUser(
                AuthProvider.GOOGLE,
                "google-sub-shared",
                "shared@wanderlit.app",
                true,
                "Existing Reader",
                null,
                null,
                new PendingOAuthPolicyAcceptance("1.0.0", "1.0.0"),
                "127.0.0.1",
                "JUnit"
            )
        );
        assertEquals("account_exists_link_required", ex.getError().getErrorCode());

        // New social signup without policy acceptance is rejected
        OAuth2AuthenticationException missingPolicyEx = assertThrows(
            OAuth2AuthenticationException.class,
            () -> socialAuthAccountService.resolveOrLinkSocialUser(
                AuthProvider.GOOGLE,
                "google-sub-new-no-policy",
                "nopolicy@wanderlit.app",
                true,
                "No Policy",
                null,
                null,
                null,
                "127.0.0.1",
                "JUnit"
            )
        );
        assertEquals("policy_acceptance_required", missingPolicyEx.getError().getErrorCode());

        User linked = socialAuthAccountService.resolveOrLinkSocialUser(
            AuthProvider.GOOGLE,
            "google-sub-shared",
            "shared@wanderlit.app",
            true,
            "Existing Reader",
            "https://example.com/avatar.png",
            passwordUser.getId(),
            null,
            "127.0.0.1",
            "JUnit"
        );
        assertEquals(passwordUser.getId(), linked.getId());
        assertEquals(1, authProviderRepository.findByUserId(passwordUser.getId()).size());

        User secondUser = new User();
        secondUser.setFullName("Second User");
        secondUser.setEmail("second@wanderlit.app");
        secondUser.setPasswordHash(passwordEncoder.encode("SecretPass1!"));
        secondUser.setRoles(Set.of(Role.READER));
        final User savedSecond = userRepository.save(secondUser);

        OAuth2AuthenticationException dupEx = assertThrows(
            OAuth2AuthenticationException.class,
            () -> socialAuthAccountService.resolveOrLinkSocialUser(
                AuthProvider.GOOGLE,
                "google-sub-shared",
                "second@wanderlit.app",
                true,
                "Second User",
                null,
                savedSecond.getId(),
                null,
                "127.0.0.1",
                "JUnit"
            )
        );
        assertEquals("provider_already_linked", dupEx.getError().getErrorCode());

        User socialOnly = socialAuthAccountService.resolveOrLinkSocialUser(
            AuthProvider.GOOGLE,
            "google-sole-sub",
            "sole@wanderlit.app",
            true,
            "Sole User",
            null,
            null,
            new PendingOAuthPolicyAcceptance("1.0.0", "1.0.0"),
            "127.0.0.1",
            "JUnit"
        );
        assertThrows(
            RuntimeException.class,
            () -> authService.disconnectProvider(socialOnly.getId(), AuthProvider.GOOGLE)
        );

        authService.disconnectProvider(passwordUser.getId(), AuthProvider.GOOGLE);
        assertTrue(authProviderRepository.findByUserId(passwordUser.getId()).isEmpty());
    }

    private static class TestDecoderFactory extends WanderlitOidcIdTokenDecoderFactory {
        TestDecoderFactory(AuthProvidersProperties props) {
            super(props);
        }

        OAuth2TokenValidator<Jwt> validatorFor(ClientRegistration registration) {
            return super.buildValidator(registration);
        }
    }
}
