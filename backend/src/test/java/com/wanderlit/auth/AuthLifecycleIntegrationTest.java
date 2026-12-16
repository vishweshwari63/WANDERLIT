package com.wanderlit.auth;

import com.wanderlit.auth.model.AuthorRequest;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.TokenType;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.AuthorRequestRepository;
import com.wanderlit.auth.repository.UserAuthProviderRepository;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.auth.repository.VerificationTokenRepository;
import com.wanderlit.auth.security.AuthRateLimitFilter;
import com.wanderlit.auth.service.AuthService;
import com.wanderlit.policy.repository.UserPolicyAcceptanceRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.time.Duration;
import java.util.Set;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.hasItem;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.redirectedUrlPattern;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthLifecycleIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserAuthProviderRepository authProviderRepository;

    @Autowired
    private VerificationTokenRepository tokenRepository;

    @Autowired
    private AuthorRequestRepository authorRequestRepository;

    @Autowired
    private UserPolicyAcceptanceRepository policyAcceptanceRepository;

    @Autowired
    private AuthRateLimitFilter rateLimitFilter;

    @Autowired
    private AuthService authService;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Value("${server.servlet.session.cookie.name}")
    private String sessionCookieName;

    @Value("${server.servlet.session.cookie.http-only}")
    private boolean sessionCookieHttpOnly;

    @BeforeEach
    void setup() {
        policyAcceptanceRepository.deleteAll();
        authorRequestRepository.deleteAll();
        tokenRepository.deleteAll();
        authProviderRepository.deleteAll();
        userRepository.deleteAll();
        rateLimitFilter.resetAll();
    }

    @Test
    void registrationLoginPersistenceCsrfLogoutAndDuplicateEmail() throws Exception {
        // 1. Unauthorized API request returns 401
        mockMvc.perform(get("/api/auth/me"))
            .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/reader/sanctuary"))
            .andExpect(status().isUnauthorized());

        // 2. CSRF protection blocks state-changing POST without token
        String regPayload = """
            {
              "fullName": "Asha Writer",
              "email": "asha@wanderlit.app",
              "password": "StrongPassword1!",
              "confirmPassword": "StrongPassword1!",
              "termsAccepted": true,
              "requestAuthor": false
            }
            """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayload))
            .andExpect(status().isForbidden());

        assertEquals("WANDERLIT_SESSION", sessionCookieName);
        assertTrue(sessionCookieHttpOnly);

        // 3. New user registration with CSRF succeeds and creates HTTP-only session
        MvcResult regResult = mockMvc.perform(post("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayload))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.authenticated").value(true))
            .andExpect(jsonPath("$.email").value("asha@wanderlit.app"))
            .andExpect(jsonPath("$.roles", hasItem("READER")))
            .andReturn();

        MockHttpSession session = (MockHttpSession) regResult.getRequest().getSession(false);
        assertNotNull(session);

        // 4. Session persists across refresh (/api/auth/me)
        mockMvc.perform(get("/api/auth/me").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.email").value("asha@wanderlit.app"));

        // 5. Logout invalidates session
        mockMvc.perform(post("/api/auth/logout").with(csrf()).session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.loggedOut").value(true));

        mockMvc.perform(get("/api/auth/me").session(session))
            .andExpect(status().isUnauthorized());

        // 6. Duplicate email registration is rejected with 409 Conflict
        mockMvc.perform(post("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(regPayload))
            .andExpect(status().isConflict())
            .andExpect(jsonPath("$.error").value("email_already_exists"));

        // 7. Existing user login succeeds
        String loginPayload = """
            {
              "email": "asha@wanderlit.app",
              "password": "StrongPassword1!"
            }
            """;
        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginPayload))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.authenticated").value(true))
            .andReturn();

        MockHttpSession loginSession = (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotNull(loginSession);

        // 8. Protected reader route works, author/admin routes blocked (403)
        mockMvc.perform(get("/api/reader/sanctuary").session(loginSession))
            .andExpect(status().isOk());

        mockMvc.perform(get("/api/author/studio").session(loginSession))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/admin/author-requests").session(loginSession))
            .andExpect(status().isForbidden());
    }

    @Test
    void roleUpgradeFromReaderToAuthorViaAdminApproval() throws Exception {
        User reader = new User();
        reader.setFullName("Mina Reader");
        reader.setEmail("mina@wanderlit.app");
        reader.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        reader.setEmailVerified(true);
        reader.setRoles(Set.of(Role.READER));
        reader = userRepository.save(reader);

        User admin = new User();
        admin.setFullName("Admin Keeper");
        admin.setEmail("admin@wanderlit.app");
        admin.setPasswordHash(passwordEncoder.encode("AdminPass123!"));
        admin.setEmailVerified(true);
        admin.setRoles(Set.of(Role.READER, Role.ADMIN));
        userRepository.save(admin);

        // Reader without AUTHOR role cannot sign in via Author login mode
        mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"mina@wanderlit.app\",\"password\":\"StrongPassword1!\",\"role\":\"AUTHOR\"}"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.error").value("author_access_denied"));

        // Reader signs in and requests author privileges on the same account
        MockHttpSession readerSession = loginSession("mina@wanderlit.app", "StrongPassword1!");
        mockMvc.perform(post("/api/auth/request-author")
                .with(csrf())
                .session(readerSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"penName\":\"Mina K\",\"bio\":\"Tamil & English novelist\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("PENDING"));

        // Pending author request still cannot sign in via Author login mode
        mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"mina@wanderlit.app\",\"password\":\"StrongPassword1!\",\"role\":\"AUTHOR\"}"))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.error").value("author_request_pending"));

        AuthorRequest pendingReq = authorRequestRepository.findTopByUserIdOrderByCreatedAtDesc(reader.getId()).orElseThrow();

        // Admin approves the request
        MockHttpSession adminSession = loginSession("admin@wanderlit.app", "AdminPass123!");
        mockMvc.perform(post("/api/admin/author-requests/" + pendingReq.getId() + "/approve")
                .with(csrf())
                .session(adminSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("APPROVED"));

        // Approved author can sign in via Author login mode
        mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"mina@wanderlit.app\",\"password\":\"StrongPassword1!\",\"role\":\"AUTHOR\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.authenticated").value(true))
            .andExpect(jsonPath("$.roles", hasItem("AUTHOR")));

        // Re-login as Mina -> now holds AUTHOR role on the same account
        MockHttpSession upgradedSession = loginSession("mina@wanderlit.app", "StrongPassword1!");
        mockMvc.perform(get("/api/author/studio").session(upgradedSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.ownership").value("100%"));
        assertEquals(2, userRepository.count());
    }

    @Test
    void passwordResetAndEmailVerificationAndInvalidTokens() throws Exception {
        User user = new User();
        user.setFullName("Reset Reader");
        user.setEmail("reset@wanderlit.app");
        user.setPasswordHash(passwordEncoder.encode("OldPassword1!"));
        user.setEmailVerified(false);
        user.setRoles(Set.of(Role.READER));
        user = userRepository.save(user);

        // Forgot password returns identical generic message for non-existent and existing email
        mockMvc.perform(post("/api/auth/forgot-password")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"nobody@wanderlit.app\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message", containsString("If an account exists")));

        mockMvc.perform(post("/api/auth/forgot-password")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"reset@wanderlit.app\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.message", containsString("If an account exists")));

        // Issue reset and verification tokens directly via service
        String resetToken = authService.issueToken(user, TokenType.PASSWORD_RESET, Duration.ofMinutes(15));
        String verifyToken = authService.issueToken(user, TokenType.EMAIL_VERIFICATION, Duration.ofHours(24));

        // Expired / invalid token rejected
        mockMvc.perform(post("/api/auth/reset-password")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "token": "invalid-token-value",
                      "newPassword": "NewPassword1!",
                      "confirmPassword": "NewPassword1!"
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("invalid_token"));

        // Valid single-use reset succeeds
        mockMvc.perform(post("/api/auth/reset-password")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "token": "%s",
                      "newPassword": "NewPassword1!",
                      "confirmPassword": "NewPassword1!"
                    }
                    """.formatted(resetToken)))
            .andExpect(status().isOk());

        // Reusing same single-use token fails
        mockMvc.perform(post("/api/auth/reset-password")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "token": "%s",
                      "newPassword": "AnotherPass1!",
                      "confirmPassword": "AnotherPass1!"
                    }
                    """.formatted(resetToken)))
            .andExpect(status().isBadRequest());

        // Verify email token
        mockMvc.perform(post("/api/auth/verify-email")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"token\":\"" + verifyToken + "\"}"))
            .andExpect(status().isOk());

        assertTrue(userRepository.findById(user.getId()).orElseThrow().isEmailVerified());

        // New password works for login
        loginSession("reset@wanderlit.app", "NewPassword1!");
    }

    @Test
    void invalidOAuthCallbackRedirectsSafelyToLogin() throws Exception {
        mockMvc.perform(get("/login/oauth2/code/google")
                .param("code", "fake-code")
                .param("state", "invalid-state"))
            .andExpect(status().is3xxRedirection())
            .andExpect(redirectedUrlPattern("http://localhost:5173/login?authError=*"));
    }

    @Test
    void rateLimitingEnforcedOnLoginEndpoint() throws Exception {
        for (int i = 0; i < 10; i++) {
            mockMvc.perform(post("/api/auth/login")
                    .with(csrf())
                    .contentType(MediaType.APPLICATION_JSON)
                    .content("{\"email\":\"missing@wanderlit.app\",\"password\":\"WrongPass1!\"}"))
                .andExpect(status().isUnauthorized());
        }

        mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"missing@wanderlit.app\",\"password\":\"WrongPass1!\"}"))
            .andExpect(status().isTooManyRequests());
    }

    private MockHttpSession loginSession(String email, String password) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {"email":"%s","password":"%s"}
                    """.formatted(email, password)))
            .andExpect(status().isOk())
            .andReturn();
        MockHttpSession session = (MockHttpSession) res.getRequest().getSession(false);
        assertNotNull(session);
        return session;
    }
}
