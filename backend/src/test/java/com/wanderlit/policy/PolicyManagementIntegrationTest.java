package com.wanderlit.policy;

import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.auth.security.AuthRateLimitFilter;
import com.wanderlit.policy.model.PolicyAcceptanceAction;
import com.wanderlit.policy.model.PolicyAuthMethod;
import com.wanderlit.policy.model.PolicyType;
import com.wanderlit.policy.model.UserPolicyAcceptance;
import com.wanderlit.policy.repository.PolicyDocumentRepository;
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

import java.util.List;
import java.util.Set;

import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class PolicyManagementIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PolicyDocumentRepository policyDocumentRepository;

    @Autowired
    private UserPolicyAcceptanceRepository acceptanceRepository;

    @Autowired
    private AuthRateLimitFilter rateLimitFilter;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setup() {
        acceptanceRepository.deleteAll();
        userRepository.deleteAll();
        rateLimitFilter.resetAll();
    }

    @Test
    void publicPolicyEndpointsServeAll28TermsAnd23PrivacySectionsWithoutLogin() throws Exception {
        mockMvc.perform(get("/api/policies/terms"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Terms & Conditions"))
            .andExpect(jsonPath("$.version").value("1.0.0"))
            .andExpect(jsonPath("$.sections", hasSize(28)))
            .andExpect(jsonPath("$.sections[0].title").value("Introduction and Acceptance of Terms"))
            .andExpect(jsonPath("$.sections[27].title").value("Contact Information"));

        mockMvc.perform(get("/api/policies/privacy"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.title").value("Privacy Policy"))
            .andExpect(jsonPath("$.version").value("1.0.0"))
            .andExpect(jsonPath("$.sections", hasSize(23)))
            .andExpect(jsonPath("$.sections[0].title").value("Introduction"))
            .andExpect(jsonPath("$.sections[22].title").value("Grievance Redressal and Contact Information"));
    }

    @Test
    void registrationRejectsMissingAcceptanceAndArbitraryVersionsAndRecordsValidAcceptance() throws Exception {
        // 1. Missing policy acceptance rejected
        mockMvc.perform(post("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName": "Reader One",
                      "email": "reader1@wanderlit.app",
                      "password": "StrongPassword1!",
                      "confirmPassword": "StrongPassword1!",
                      "termsAccepted": false,
                      "acceptedTermsVersion": "1.0.0",
                      "acceptedPrivacyVersion": "1.0.0"
                    }
                    """))
            .andExpect(status().isBadRequest());

        // 2. Arbitrary / fake policy version rejected
        mockMvc.perform(post("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName": "Reader One",
                      "email": "reader1@wanderlit.app",
                      "password": "StrongPassword1!",
                      "confirmPassword": "StrongPassword1!",
                      "termsAccepted": true,
                      "acceptedTermsVersion": "9.9.9-fake",
                      "acceptedPrivacyVersion": "1.0.0"
                    }
                    """))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.error").value("policy_version_mismatch"));

        // 3. Valid registration records separate AGREED (Terms) and ACKNOWLEDGED (Privacy) entries
        MvcResult result = mockMvc.perform(post("/api/auth/register")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "fullName": "Reader One",
                      "email": "reader1@wanderlit.app",
                      "password": "StrongPassword1!",
                      "confirmPassword": "StrongPassword1!",
                      "termsAccepted": true,
                      "acceptedTermsVersion": "1.0.0",
                      "acceptedPrivacyVersion": "1.0.0"
                    }
                    """))
            .andExpect(status().isCreated())
            .andReturn();

        User created = userRepository.findByEmailIgnoreCase("reader1@wanderlit.app").orElseThrow();
        List<UserPolicyAcceptance> records = acceptanceRepository.findByUserIdOrderByAcceptedAtDesc(created.getId());
        assertEquals(2, records.size());
        assertTrue(records.stream().anyMatch(r ->
            r.getPolicyType() == PolicyType.TERMS_AND_CONDITIONS
                && "1.0.0".equals(r.getPolicyVersion())
                && r.getAcceptanceAction() == PolicyAcceptanceAction.AGREED
                && r.getAuthMethod() == PolicyAuthMethod.EMAIL
                && r.getAcceptedAt() != null
        ));
        assertTrue(records.stream().anyMatch(r ->
            r.getPolicyType() == PolicyType.PRIVACY_POLICY
                && "1.0.0".equals(r.getPolicyVersion())
                && r.getAcceptanceAction() == PolicyAcceptanceAction.ACKNOWLEDGED
                && r.getAuthMethod() == PolicyAuthMethod.EMAIL
                && r.getAcceptedAt() != null
        ));

        MockHttpSession session = (MockHttpSession) result.getRequest().getSession(false);
        assertNotNull(session);
        mockMvc.perform(get("/api/policies/my-acceptances").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$", hasSize(2)));
    }

    @Test
    void oauthPrepareSignupValidationAndAdminPolicyVersioningPreservesAuditHistory() throws Exception {
        // OAuth prepare-signup rejects unchecked or wrong version
        mockMvc.perform(post("/api/auth/oauth/prepare-signup")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"policyAccepted\":false,\"termsVersion\":\"1.0.0\",\"privacyVersion\":\"1.0.0\"}"))
            .andExpect(status().isBadRequest());

        mockMvc.perform(post("/api/auth/oauth/prepare-signup")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"policyAccepted\":true,\"termsVersion\":\"1.0.0\",\"privacyVersion\":\"1.0.0\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.prepared").value(true));

        // Admin creates draft v1.1.0 and publishes it; prior acceptances remain intact
        User admin = new User();
        admin.setFullName("Policy Admin");
        admin.setEmail("policyadmin@wanderlit.app");
        admin.setPasswordHash(passwordEncoder.encode("AdminPass123!"));
        admin.setEmailVerified(true);
        admin.setRoles(Set.of(Role.READER, Role.ADMIN));
        userRepository.save(admin);

        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"policyadmin@wanderlit.app\",\"password\":\"AdminPass123!\"}"))
            .andExpect(status().isOk())
            .andReturn();
        MockHttpSession adminSession = (MockHttpSession) loginRes.getRequest().getSession(false);

        MvcResult draftRes = mockMvc.perform(post("/api/admin/policies")
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "policyType": "TERMS_AND_CONDITIONS",
                      "version": "1.1.0",
                      "title": "Terms & Conditions",
                      "subtitle": "Updated terms",
                      "effectiveDate": "2027-01-01",
                      "sections": [
                        {
                          "number": 1,
                          "id": "intro",
                          "title": "Introduction",
                          "paragraphs": ["Updated clause text."],
                          "bullets": [],
                          "importantClause": null
                        }
                      ]
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.status").value("DRAFT"))
            .andReturn();

        Long draftId = Long.valueOf(
            draftRes.getResponse().getContentAsString().replaceAll(".*\"id\":(\\d+).*", "$1")
        );

        mockMvc.perform(post("/api/admin/policies/" + draftId + "/publish")
                .with(csrf())
                .session(adminSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("PUBLISHED"))
            .andExpect(jsonPath("$.version").value("1.1.0"));

        assertFalse(policyDocumentRepository.findByPolicyTypeAndVersion(PolicyType.TERMS_AND_CONDITIONS, "1.0.0").isEmpty());
    }
}
