package com.wanderlit.admin;

import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.admin.repository.AdminManuscriptRepository;
import com.wanderlit.admin.repository.AdminPromotionRepository;
import com.wanderlit.admin.repository.AdminPromotionRequestRepository;
import com.wanderlit.admin.repository.AdminReaderReviewRepository;
import com.wanderlit.reader.repository.ReaderNotificationRepository;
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
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AdminDashboardIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private AdminManuscriptRepository manuscriptRepository;

    @Autowired
    private AdminReaderReviewRepository reviewRepository;

    @Autowired
    private AdminPromotionRepository promotionRepository;

    @Autowired
    private AdminPromotionRequestRepository promotionRequestRepository;

    @Autowired
    private ReaderNotificationRepository notificationRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setup() {
        promotionRequestRepository.deleteAll();
        promotionRepository.deleteAll();
        reviewRepository.deleteAll();
        manuscriptRepository.deleteAll();
        notificationRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void adminDashboardEnforcesRoleAndSupportsEditorialWorkflows() throws Exception {
        mockMvc.perform(get("/api/admin/dashboard"))
            .andExpect(status().isUnauthorized());

        User reader = new User();
        reader.setFullName("Plain Reader");
        reader.setEmail("reader@wanderlit.app");
        reader.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        reader.setEmailVerified(true);
        reader.setRoles(Set.of(Role.READER));
        userRepository.save(reader);

        MvcResult readerLogin = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"reader@wanderlit.app\",\"password\":\"StrongPassword1!\"}"))
            .andExpect(status().isOk())
            .andReturn();

        MockHttpSession readerSession = (MockHttpSession) readerLogin.getRequest().getSession(false);
        assertNotNull(readerSession);

        mockMvc.perform(get("/api/admin/dashboard").session(readerSession))
            .andExpect(status().isForbidden());

        User admin = new User();
        admin.setFullName("Archivist Elena");
        admin.setEmail("archivist@wanderlit.app");
        admin.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        admin.setEmailVerified(true);
        admin.setRoles(Set.of(Role.ADMIN, Role.READER));
        userRepository.save(admin);

        MvcResult adminLogin = mockMvc.perform(post("/api/auth/admin/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"archivist@wanderlit.app\",\"password\":\"StrongPassword1!\",\"securityPasscode\":\"482910\"}"))
            .andExpect(status().isOk())
            .andReturn();

        MockHttpSession adminSession = (MockHttpSession) adminLogin.getRequest().getSession(false);
        assertNotNull(adminSession);

        mockMvc.perform(get("/api/admin/dashboard").session(adminSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.profile.fullName").value("Archivist Elena"))
            .andExpect(jsonPath("$.draftPipeline", hasSize(greaterThanOrEqualTo(3))))
            .andExpect(jsonPath("$.activeManuscripts", hasSize(greaterThanOrEqualTo(2))))
            .andExpect(jsonPath("$.catalogBookshelf", hasSize(greaterThanOrEqualTo(4))))
            .andExpect(jsonPath("$.readerReviews", hasSize(greaterThanOrEqualTo(4))))
            .andExpect(jsonPath("$.kpis.publishedCount").value(greaterThanOrEqualTo(2)));

        // Create manuscript
        MvcResult createdRes = mockMvc.perform(post("/api/admin/manuscripts")
                .session(adminSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Chronicles of the Gold Compass",
                      "authorName": "Archivist Elena",
                      "genre": "Fantasy",
                      "totalChapters": 10,
                      "synopsis": "A compass pointing only toward unwritten libraries.",
                      "content": "Chapter One began beneath a chandelier of amber glass.",
                      "stage": "DRAFT"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("Chronicles of the Gold Compass"))
            .andReturn();

        String createdJson = createdRes.getResponse().getContentAsString();
        String idStr = createdJson.replaceAll(".*\"id\":(\\d+).*", "$1");

        // Transition status to PUBLISHED
        mockMvc.perform(patch("/api/admin/manuscripts/" + idStr + "/status")
                .session(adminSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "stage": "PUBLISHED",
                      "editorialNotes": "Approved for Solstice spotlight.",
                      "highlightBadge": "Trending"
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.stage").value("PUBLISHED"))
            .andExpect(jsonPath("$.highlightBadge").value("Trending"));

        // Upload manuscript
        mockMvc.perform(post("/api/admin/manuscripts/upload")
                .session(adminSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Letters from Pondicherry",
                      "genre": "Literature",
                      "fileName": "letters-pondicherry.docx",
                      "wordCount": 51200,
                      "totalChapters": 14,
                      "synopsis": "Collected bilingual letters.",
                      "stage": "UNDER_REVIEW"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.stage").value("UNDER_REVIEW"));

        // Promotion upload & promo help request
        mockMvc.perform(post("/api/admin/promotions")
                .session(adminSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "bookTitle": "Chronicles of the Gold Compass",
                      "mediaType": "VIDEO",
                      "fileName": "compass-teaser.mp4",
                      "fileSizeLabel": "14.2 MB",
                      "caption": "60s teaser reel"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.mediaType").value("VIDEO"));

        mockMvc.perform(post("/api/admin/promotion-requests")
                .session(adminSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "bookTitle": "Chronicles of the Gold Compass",
                      "paymentOption": "Royalty Balance Deduction",
                      "freeTrialApplied": true,
                      "notes": "Activate 1 Video Free Trial"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.freeTrialApplied").value(true));

        // Verify Author Studio endpoints allow AUTHOR role while blocking plain READER
        mockMvc.perform(get("/api/author/dashboard").session(readerSession))
            .andExpect(status().isForbidden());

        User author = new User();
        author.setFullName("Kavya Author");
        author.setEmail("author.studio@wanderlit.app");
        author.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        author.setEmailVerified(true);
        author.setRoles(Set.of(Role.AUTHOR, Role.READER));
        userRepository.save(author);

        MvcResult authorLogin = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"author.studio@wanderlit.app\",\"password\":\"StrongPassword1!\"}"))
            .andExpect(status().isOk())
            .andReturn();
        MockHttpSession authorSession = (MockHttpSession) authorLogin.getRequest().getSession(false);
        assertNotNull(authorSession);

        mockMvc.perform(get("/api/author/dashboard").session(authorSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.profile.designation").value("Independent Author"))
            .andExpect(jsonPath("$.pendingAuthorRequests", hasSize(0)));

        mockMvc.perform(get("/api/admin/console").session(authorSession))
            .andExpect(status().isForbidden());
    }
}
