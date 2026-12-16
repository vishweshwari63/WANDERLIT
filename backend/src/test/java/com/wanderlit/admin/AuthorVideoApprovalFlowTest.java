package com.wanderlit.admin;

import com.wanderlit.admin.repository.AdminManuscriptRepository;
import com.wanderlit.admin.repository.AdminPromotionRepository;
import com.wanderlit.admin.repository.AdminPromotionRequestRepository;
import com.wanderlit.admin.repository.AdminReaderReviewRepository;
import com.wanderlit.admin.repository.AdminShortModerationRepository;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.auth.security.AuthRateLimitFilter;
import com.wanderlit.reader.repository.ReaderAuthorFollowRepository;
import com.wanderlit.reader.repository.ReaderBookProgressRepository;
import com.wanderlit.reader.repository.ReaderNoteRepository;
import com.wanderlit.reader.repository.ReaderNotificationRepository;
import com.wanderlit.reader.repository.ReaderShortCommentRepository;
import com.wanderlit.reader.repository.ReaderShortLikeRepository;
import com.wanderlit.reader.repository.ReaderShortRepository;
import com.wanderlit.reader.repository.ReaderShortSaveRepository;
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
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import static org.hamcrest.Matchers.hasItem;
import static org.hamcrest.Matchers.not;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthorVideoApprovalFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Autowired
    private AuthRateLimitFilter rateLimitFilter;

    @Autowired
    private AdminShortModerationRepository shortModerationRepository;

    @Autowired
    private AdminPromotionRepository promotionRepository;

    @Autowired
    private AdminPromotionRequestRepository promotionRequestRepository;

    @Autowired
    private AdminReaderReviewRepository reviewRepository;

    @Autowired
    private AdminManuscriptRepository manuscriptRepository;

    @Autowired
    private ReaderShortCommentRepository shortCommentRepository;

    @Autowired
    private ReaderShortSaveRepository shortSaveRepository;

    @Autowired
    private ReaderShortLikeRepository shortLikeRepository;

    @Autowired
    private ReaderShortRepository shortRepository;

    @Autowired
    private ReaderNotificationRepository notificationRepository;

    @Autowired
    private ReaderNoteRepository noteRepository;

    @Autowired
    private ReaderAuthorFollowRepository followRepository;

    @Autowired
    private ReaderBookProgressRepository progressRepository;

    @BeforeEach
    void setup() {
        rateLimitFilter.resetAll();
        shortModerationRepository.deleteAll();
        promotionRequestRepository.deleteAll();
        promotionRepository.deleteAll();
        reviewRepository.deleteAll();
        manuscriptRepository.deleteAll();
        shortCommentRepository.deleteAll();
        shortSaveRepository.deleteAll();
        shortLikeRepository.deleteAll();
        shortRepository.deleteAll();
        notificationRepository.deleteAll();
        noteRepository.deleteAll();
        followRepository.deleteAll();
        progressRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void authorVideoUploadRequiresAdminApprovalBeforeFeedingReaderAndAuthorShorts() throws Exception {
        // Seed Reader, Author, and Admin users
        User reader = createUser("Lakshmi Reader", "lakshmi.reader@wanderlit.app", Set.of(Role.READER));
        User author = createUser("Aravind Author", "aravind.author@wanderlit.app", Set.of(Role.READER, Role.AUTHOR));
        User admin = createUser("Elena Archivist", "elena.admin@wanderlit.app", Set.of(Role.ADMIN, Role.READER));
        assertNotNull(reader.getId());
        assertNotNull(author.getId());
        assertNotNull(admin.getId());

        MockHttpSession readerSession = loginUser("lakshmi.reader@wanderlit.app", "StrongPassword1!", null);
        MockHttpSession authorSession = loginUser("aravind.author@wanderlit.app", "StrongPassword1!", "AUTHOR");
        MockHttpSession adminSession = loginAdmin("elena.admin@wanderlit.app", "StrongPassword1!", "482910");

        // ------------------------------------------------------------------
        // FLOW A: Author posts a 60s Book Reel via /api/reader/shorts
        // ------------------------------------------------------------------
        mockMvc.perform(post("/api/reader/shorts")
                .session(authorSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "title": "Bells of Srirangam",
                      "worldSlug": "fantasy",
                      "moods": "Fantasy,Mystery",
                      "caption": "60s atmospheric teaser from Author Studio",
                      "hashtags": "#wanderlit #srirangam",
                      "videoUrl": "https://cdn.wanderlit.app/videos/bells-of-srirangam.mp4",
                      "audioUrl": "https://cdn.wanderlit.app/audio/bells-of-srirangam-score.mp3"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.title").value("Bells of Srirangam"))
            .andExpect(jsonPath("$.moderationStatus").value("PENDING_REVIEW"));

        // Before Admin approval: NEITHER Reader NOR Author Shorts feed should include it
        mockMvc.perform(get("/api/reader/shorts").session(readerSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", not(hasItem("Bells of Srirangam"))));

        mockMvc.perform(get("/api/reader/shorts").session(authorSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", not(hasItem("Bells of Srirangam"))));

        // Admin views Video Moderation queue and finds it PENDING_REVIEW
        MvcResult queueRes = mockMvc.perform(get("/api/admin/shorts").session(adminSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[?(@.title=='Bells of Srirangam')].status", hasItem("PENDING_REVIEW")))
            .andReturn();

        Long firstModerationId = shortModerationRepository.findAllByOrderBySubmittedAtDesc().stream()
            .filter(m -> "Bells of Srirangam".equals(m.getTitle()))
            .findFirst()
            .orElseThrow()
            .getId();
        assertNotNull(queueRes);

        // Admin approves the Author's reel
        mockMvc.perform(patch("/api/admin/shorts/" + firstModerationId + "/moderate")
                .session(adminSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"action\":\"APPROVE\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("APPROVED"));

        // After Admin approval: BOTH Reader AND Author Shorts feeds include it!
        mockMvc.perform(get("/api/reader/shorts").session(readerSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", hasItem("Bells of Srirangam")))
            .andExpect(jsonPath("$.reels[?(@.title=='Bells of Srirangam')].videoUrl",
                hasItem("https://cdn.wanderlit.app/videos/bells-of-srirangam.mp4")))
            .andExpect(jsonPath("$.reels[?(@.title=='Bells of Srirangam')].audioUrl",
                hasItem("https://cdn.wanderlit.app/audio/bells-of-srirangam-score.mp3")));

        mockMvc.perform(get("/api/reader/shorts").session(authorSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", hasItem("Bells of Srirangam")));

        // Verify /api/shorts/{id}/view, /like (REEL_LIKE notification to author), and /comments (REEL_COMMENT)
        Long approvedShortId = shortRepository.findAll().stream()
            .filter(s -> "Bells of Srirangam".equals(s.getTitle()))
            .findFirst()
            .orElseThrow()
            .getId();

        mockMvc.perform(post("/api/shorts/" + approvedShortId + "/view")
                .session(readerSession)
                .with(csrf()))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.shortId").value(approvedShortId))
            .andExpect(jsonPath("$.viewsCount").value(2));

        mockMvc.perform(post("/api/shorts/" + approvedShortId + "/like")
                .session(readerSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "authorId": %d,
                      "eventType": "REEL_LIKE",
                      "actorName": "Lakshmi Reader",
                      "reelTitle": "Bells of Srirangam"
                    }
                    """.formatted(author.getId())))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.liked").value(true))
            .andExpect(jsonPath("$.likesCount").value(2))
            .andExpect(jsonPath("$.authorNotification.type").value("REEL_LIKE"))
            .andExpect(jsonPath("$.authorNotification.title").value("Lakshmi Reader liked your reel"));

        mockMvc.perform(post("/api/shorts/" + approvedShortId + "/comments")
                .session(readerSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "commentText": "That temple bell cadence gave me chills!",
                      "authorId": %d,
                      "eventType": "REEL_COMMENT",
                      "actorName": "Lakshmi Reader",
                      "reelTitle": "Bells of Srirangam"
                    }
                    """.formatted(author.getId())))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.authorName").value("Lakshmi Reader"))
            .andExpect(jsonPath("$.authorNotification.type").value("REEL_COMMENT"))
            .andExpect(jsonPath("$.authorNotification.title").value("Lakshmi Reader commented on your reel"));

        var authorNotifs = notificationRepository.findByUserIdOrderByCreatedAtDesc(author.getId());
        assertTrue(authorNotifs.size() >= 2);
        assertTrue(authorNotifs.stream().anyMatch(n -> "REEL_LIKE".equals(n.getNotificationType())));
        assertTrue(authorNotifs.stream().anyMatch(n -> "REEL_COMMENT".equals(n.getNotificationType())));

        // ------------------------------------------------------------------
        // FLOW B: Author uploads a Promo Video via /api/author/promotions
        // ------------------------------------------------------------------
        MvcResult promoRes = mockMvc.perform(post("/api/author/promotions")
                .session(authorSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "bookTitle": "Monsoon Brass Atlas",
                      "mediaType": "VIDEO",
                      "fileName": "monsoon-brass-trailer.mp4",
                      "fileSizeLabel": "16.8 MB",
                      "caption": "Cinematic trailer from Author Promotion Studio",
                      "videoUrl": "https://cdn.wanderlit.app/videos/monsoon-brass-trailer.mp4",
                      "worldSlug": "mystery",
                      "moods": "Mystery,Cozy"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.bookTitle").value("Monsoon Brass Atlas"))
            .andExpect(jsonPath("$.status").value("PENDING_REVIEW"))
            .andReturn();

        // Author dashboard feed shows the pending promo video
        mockMvc.perform(get("/api/author/dashboard").session(authorSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.promotions[?(@.bookTitle=='Monsoon Brass Atlas')].status",
                hasItem("PENDING_REVIEW")));

        // Reader & Author Shorts feeds do NOT include it before Admin approval
        mockMvc.perform(get("/api/reader/shorts").session(readerSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", not(hasItem("Monsoon Brass Atlas"))));

        mockMvc.perform(get("/api/reader/shorts").session(authorSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", not(hasItem("Monsoon Brass Atlas"))));

        // Admin sees the promo video in Video Moderation Queue and approves it
        Long promoModerationId = shortModerationRepository.findAllByOrderBySubmittedAtDesc().stream()
            .filter(m -> "Monsoon Brass Atlas".equals(m.getTitle()))
            .findFirst()
            .orElseThrow()
            .getId();
        assertNotNull(extractLongField(promoRes.getResponse().getContentAsString(), "id"));

        mockMvc.perform(patch("/api/admin/shorts/" + promoModerationId + "/moderate")
                .session(adminSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"action\":\"APPROVE\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("APPROVED"));

        // After Admin approval: Reader Shorts, Author Shorts, AND Author Dashboard promotion status all reflect APPROVED!
        mockMvc.perform(get("/api/reader/shorts").session(readerSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", hasItem("Monsoon Brass Atlas")))
            .andExpect(jsonPath("$.reels[?(@.title=='Monsoon Brass Atlas')].videoUrl",
                hasItem("https://cdn.wanderlit.app/videos/monsoon-brass-trailer.mp4")));

        mockMvc.perform(get("/api/reader/shorts").session(authorSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", hasItem("Monsoon Brass Atlas")));

        mockMvc.perform(get("/api/author/dashboard").session(authorSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.promotions[?(@.bookTitle=='Monsoon Brass Atlas')].status",
                hasItem("APPROVED")));

        // If Admin subsequently flags/removes it, it is removed from Reader & Author Shorts feeds
        mockMvc.perform(patch("/api/admin/shorts/" + promoModerationId + "/moderate")
                .session(adminSession)
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"action\":\"FLAG\",\"reason\":\"Verify background score license\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.status").value("FLAGGED"));

        mockMvc.perform(get("/api/reader/shorts").session(readerSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", not(hasItem("Monsoon Brass Atlas"))));

        mockMvc.perform(get("/api/reader/shorts").session(authorSession))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.reels[*].title", not(hasItem("Monsoon Brass Atlas"))));
    }

    private User createUser(String fullName, String email, Set<Role> roles) {
        User u = new User();
        u.setFullName(fullName);
        u.setEmail(email);
        u.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        u.setEmailVerified(true);
        u.setRoles(roles);
        return userRepository.save(u);
    }

    private MockHttpSession loginUser(String email, String password, String role) throws Exception {
        String body = role == null
            ? "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}"
            : "{\"email\":\"" + email + "\",\"password\":\"" + password + "\",\"role\":\"" + role + "\"}";
        MvcResult res = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andReturn();
        MockHttpSession session = (MockHttpSession) res.getRequest().getSession(false);
        assertNotNull(session);
        return session;
    }

    private MockHttpSession loginAdmin(String email, String password, String passcode) throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/admin/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"" + email + "\",\"password\":\"" + password + "\",\"securityPasscode\":\"" + passcode + "\"}"))
            .andExpect(status().isOk())
            .andReturn();
        MockHttpSession session = (MockHttpSession) res.getRequest().getSession(false);
        assertNotNull(session);
        return session;
    }

    private Long extractLongField(String json, String field) {
        Matcher m = Pattern.compile("\"" + field + "\":(\\d+)").matcher(json);
        return m.find() ? Long.parseLong(m.group(1)) : null;
    }
}
