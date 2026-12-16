package com.wanderlit.auth;

import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.auth.security.AuthRateLimitFilter;
import com.wanderlit.policy.repository.UserPolicyAcceptanceRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Set;

import static org.hamcrest.Matchers.hasItem;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminAuthIntegrationTest {

    private static final String ADMIN_EMAIL = "admin.wanderlit@gmail.com";
    private static final String ADMIN_PASSWORD = "StrongPassword1!";
    private static final String ADMIN_INVITATION_TOKEN = "WANDERLIT-12";
    private static final String ADMIN_SECURITY_PASSCODE = "482910";

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private UserPolicyAcceptanceRepository policyAcceptanceRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthRateLimitFilter rateLimitFilter;

    @BeforeEach
    void setup() {
        policyAcceptanceRepository.deleteAll();
        userRepository.deleteAll();
        rateLimitFilter.resetAll();
    }

    @Test
    void adminSignupAndLoginEnforceTokenPasscodeAndRoleIsolation() throws Exception {

        // 1. Invalid invitation token cannot self-assign ADMIN
        mockMvc.perform(post("/api/auth/admin/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName": "Archivist Rogue",
                      "email": "rogue@wanderlit.app",
                      "realmAccessCode": "WRONG-TOKEN",
                      "password": "StrongPassword1!",
                      "covenantAccepted": true
                    }
                    """))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.error").value("invalid_admin_token"));

        assertFalse(userRepository.existsByEmailIgnoreCase("rogue@wanderlit.app"));

        // 2. Valid invitation token creates ADMIN account and establishes session
        MvcResult signupRes = mockMvc.perform(post("/api/auth/admin/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName": "Archivist Vishweshwari",
                      "email": "admin.wanderlit@gmail.com",
                      "realmAccessCode": "WANDERLIT-12",
                      "password": "StrongPassword1!",
                      "covenantAccepted": true
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.authenticated").value(true))
            .andExpect(jsonPath("$.roles", hasItem("ADMIN")))
            .andReturn();

        MockHttpSession adminSession =
            (MockHttpSession) signupRes.getRequest().getSession(false);

        assertNotNull(adminSession);

        mockMvc.perform(get("/api/admin/author-requests")
                .session(adminSession))
            .andExpect(status().isOk());

        // 3. Regular READER cannot log into the Admin portal
        User reader = new User();
        reader.setFullName("Plain Reader");
        reader.setEmail("plain.reader@wanderlit.app");
        reader.setPasswordHash(passwordEncoder.encode(ADMIN_PASSWORD));
        reader.setEmailVerified(true);
        reader.setRoles(Set.of(Role.READER));

        userRepository.save(reader);

        mockMvc.perform(post("/api/auth/admin/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "email": "plain.reader@wanderlit.app",
                      "password": "StrongPassword1!",
                      "securityPasscode": "482910"
                    }
                    """))
            .andExpect(status().isForbidden())
            .andExpect(jsonPath("$.error").value("admin_access_denied"));

        // 4. Wrong 2FA passcode is rejected for ADMIN
        mockMvc.perform(post("/api/auth/admin/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "email": "admin.wanderlit@gmail.com",
                      "password": "StrongPassword1!",
                      "securityPasscode": "000000"
                    }
                    """))
            .andExpect(status().isUnauthorized())
            .andExpect(jsonPath("$.error").value("invalid_passcode"));

        // 5. Valid ADMIN credentials + passcode succeed
        mockMvc.perform(post("/api/auth/admin/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "email": "admin.wanderlit@gmail.com",
                      "password": "StrongPassword1!",
                      "securityPasscode": "482910"
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.authenticated").value(true))
            .andExpect(jsonPath("$.roles", hasItem("ADMIN")));
    }
}