package com.wanderlit.admin;

import com.wanderlit.admin.repository.AdminBookSubmissionRepository;
import com.wanderlit.admin.repository.AdminCopyrightReportRepository;
import com.wanderlit.admin.repository.AdminOrderRepository;
import com.wanderlit.admin.repository.AdminShortModerationRepository;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.auth.security.AuthRateLimitFilter;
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

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminConsoleIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminBookSubmissionRepository bookSubmissionRepository;

    @Autowired
    private AdminShortModerationRepository shortModerationRepository;

    @Autowired
    private AdminOrderRepository orderRepository;

    @Autowired
    private AdminCopyrightReportRepository reportRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthRateLimitFilter rateLimitFilter;

    @BeforeEach
    void setup() {
        rateLimitFilter.resetAll();
        userRepository.deleteAll();
    }

    @Test
    void adminConsoleEndpointsRequireAdminRoleAndPersistAllActions() throws Exception {
        // Unauthenticated gets 401
        mockMvc.perform(get("/api/admin/console"))
            .andExpect(status().isUnauthorized());

        // Plain READER gets 403
        User reader = new User();
        reader.setFullName("Reader User");
        reader.setEmail("reader.console@wanderlit.app");
        reader.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        reader.setEmailVerified(true);
        reader.setRoles(Set.of(Role.READER));
        reader = userRepository.save(reader);

        MvcResult readerLogin = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"reader.console@wanderlit.app\",\"password\":\"StrongPassword1!\"}"))
            .andExpect(status().isOk())
            .andReturn();
        MockHttpSession readerSession = (MockHttpSession) readerLogin.getRequest().getSession(false);

        mockMvc.perform(get("/api/admin/console").session(readerSession))
            .andExpect(status().isForbidden());

        // Create Master Archivist ADMIN and authenticate
        User admin = new User();
        admin.setFullName("Master Archivist");
        admin.setEmail("archivist.console@wanderlit.app");
        admin.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        admin.setEmailVerified(true);
        admin.setRoles(Set.of(Role.ADMIN));
        userRepository.save(admin);

        MvcResult adminLogin = mockMvc.perform(post("/api/auth/admin/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "email": "archivist.console@wanderlit.app",
                      "password": "StrongPassword1!",
                      "securityPasscode": "482910"
                    }
                    """))
            .andExpect(status().isOk())
            .andReturn();
        MockHttpSession adminSession = (MockHttpSession) adminLogin.getRequest().getSession(false);
        assertNotNull(adminSession);

        // 1. Overview bootstrap
        mockMvc.perform(get("/api/admin/console").session(adminSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.users", hasSize(greaterThanOrEqualTo(2))))
            .andExpect(jsonPath("$.books", hasSize(greaterThanOrEqualTo(4))))
            .andExpect(jsonPath("$.shorts", hasSize(greaterThanOrEqualTo(4))))
            .andExpect(jsonPath("$.orders", hasSize(greaterThanOrEqualTo(5))))
            .andExpect(jsonPath("$.reports", hasSize(greaterThanOrEqualTo(3))))
            .andExpect(jsonPath("$.settings.platformName").value("WANDERLIT"))
            .andExpect(jsonPath("$.paymentConfig.razorpayEnabled").value(true));

        // 2. Suspend & change role of reader
        mockMvc.perform(patch("/api/admin/users/" + reader.getId() + "/status")
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"status\":\"SUSPENDED\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("SUSPENDED"));

        mockMvc.perform(patch("/api/admin/users/" + reader.getId() + "/role")
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"role\":\"AUTHOR\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.primaryRole").value("AUTHOR"));

        // 3. Book review
        Long bookId = bookSubmissionRepository.findAll().get(0).getId();
        mockMvc.perform(patch("/api/admin/books/" + bookId + "/review")
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"action\":\"APPROVE\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("APPROVED"));

        // 4. Short moderation
        Long shortId = shortModerationRepository.findAll().get(0).getId();
        mockMvc.perform(patch("/api/admin/shorts/" + shortId + "/moderate")
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"action\":\"FLAG\",\"reason\":\"Audio attribution check\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("FLAGGED"));

        // 5. Order update
        Long orderId = orderRepository.findAll().get(0).getId();
        mockMvc.perform(patch("/api/admin/orders/" + orderId)
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"action\":\"UPDATE_DISPATCH\",\"fulfillmentStatus\":\"DISPATCHED\",\"trackingNumber\":\"WL-TRACK-77\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.trackingNumber").value("WL-TRACK-77"));

        // 6. Report resolve
        Long reportId = reportRepository.findAll().get(0).getId();
        mockMvc.perform(patch("/api/admin/reports/" + reportId)
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"action\":\"UPHOLD\",\"resolutionNote\":\"DMCA notice verified.\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("UPHELD"));

        // 7. Save Platform Settings
        mockMvc.perform(put("/api/admin/settings")
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "platformName": "WANDERLIT",
                      "tagline": "GET LOST BEYOND REALITY.",
                      "supportedLanguages": "Tamil & English (Multi-lingual)",
                      "maintenanceMode": false,
                      "freePreviewPages": 10,
                      "maxShortsDurationSeconds": 60,
                      "autoApproveVerifiedAuthors": true,
                      "authorRoyaltyPercent": 85,
                      "platformCommissionPercent": 15,
                      "freePromoVideoTrialCount": 2,
                      "currencyTaxRule": "INR (₹) • Dual GST/VAT Auto-Split",
                      "enforceAdmin2fa": true,
                      "aiCopyrightScan": true,
                      "automatedDispatchEmails": true
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.autoApproveVerifiedAuthors").value(true));

        // 8. Save Payment Config & Test Webhook
        mockMvc.perform(put("/api/admin/payment-config")
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "razorpayEnabled": true,
                      "razorpayMode": "LIVE",
                      "stripeEnabled": true,
                      "stripeMode": "LIVE",
                      "walletEnabled": true,
                      "gstAutoCalculation": true,
                      "digitalPdfTaxRate": 18,
                      "physicalPaperbackTaxRate": 5,
                      "shippingZoneTaxBaseline": "Interstate IGST 18% / Intra-state CGST+SGST 9%",
                      "guestCheckout": false,
                      "promoCouponCodes": true,
                      "expressOneClickBuy": true,
                      "defaultShippingFee": "₹49.00",
                      "webhookEndpoint": "https://api.wanderlit.com/webhooks/payments"
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.stripeEnabled").value(true));

        mockMvc.perform(post("/api/admin/payment-config/test-webhook")
                .with(csrf())
                .session(adminSession)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"gateway\":\"Razorpay\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.verificationStatus").value("Verified • 200 OK"));
    }
}
