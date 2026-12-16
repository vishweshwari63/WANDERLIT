package com.wanderlit.reader;

import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.reader.repository.ReaderAuthorFollowRepository;
import com.wanderlit.reader.repository.ReaderBookBookmarkRepository;
import com.wanderlit.reader.repository.ReaderBookHighlightRepository;
import com.wanderlit.reader.repository.ReaderBookProgressRepository;
import com.wanderlit.reader.repository.ReaderNoteRepository;
import com.wanderlit.reader.repository.ReaderNotificationRepository;
import com.wanderlit.reader.repository.ReaderShortCommentRepository;
import com.wanderlit.reader.repository.ReaderShortLikeRepository;
import com.wanderlit.reader.repository.ReaderShortRepository;
import com.wanderlit.reader.repository.ReaderShortSaveRepository;
import com.wanderlit.reader.repository.ReaderStickyNoteRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Set;

import static org.hamcrest.Matchers.greaterThanOrEqualTo;
import static org.hamcrest.Matchers.hasSize;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class ReaderDashboardIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReaderBookProgressRepository progressRepository;

    @Autowired
    private ReaderAuthorFollowRepository followRepository;

    @Autowired
    private ReaderNoteRepository noteRepository;

    @Autowired
    private ReaderNotificationRepository notificationRepository;

    @Autowired
    private ReaderShortRepository shortRepository;

    @Autowired
    private ReaderShortLikeRepository shortLikeRepository;

    @Autowired
    private ReaderShortSaveRepository shortSaveRepository;

    @Autowired
    private ReaderShortCommentRepository shortCommentRepository;

    @Autowired
    private ReaderBookHighlightRepository bookHighlightRepository;

    @Autowired
    private ReaderBookBookmarkRepository bookBookmarkRepository;

    @Autowired
    private ReaderStickyNoteRepository stickyNoteRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @BeforeEach
    void setup() {
        shortCommentRepository.deleteAll();
        shortSaveRepository.deleteAll();
        shortLikeRepository.deleteAll();
        bookHighlightRepository.deleteAll();
        bookBookmarkRepository.deleteAll();
        stickyNoteRepository.deleteAll();
        notificationRepository.deleteAll();
        noteRepository.deleteAll();
        followRepository.deleteAll();
        progressRepository.deleteAll();
        userRepository.deleteAll();
    }

    @Test
    void readerDashboardFollowProgressNotesAndPreferencesWork() throws Exception {
        mockMvc.perform(get("/api/reader/dashboard"))
            .andExpect(status().isUnauthorized());

        User reader = new User();
        reader.setFullName("Kavya Reader");
        reader.setEmail("kavya.reader@wanderlit.app");
        reader.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        reader.setEmailVerified(true);
        reader.setRoles(Set.of(Role.READER));
        userRepository.save(reader);

        MvcResult loginResult = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"kavya.reader@wanderlit.app\",\"password\":\"StrongPassword1!\"}"))
            .andExpect(status().isOk())
            .andReturn();

        MockHttpSession session = (MockHttpSession) loginResult.getRequest().getSession(false);
        assertNotNull(session);

        // Fetch dashboard & confirm starter data seeded
        mockMvc.perform(get("/api/reader/dashboard").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.profile.fullName").value("Kavya Reader"))
            .andExpect(jsonPath("$.profile.themePreference").value("dark"))
            .andExpect(jsonPath("$.storiesYouHaveLived", hasSize(greaterThanOrEqualTo(3))))
            .andExpect(jsonPath("$.favouriteEscapeArtists", hasSize(greaterThanOrEqualTo(4))))
            .andExpect(jsonPath("$.notesYouHaveLeft", hasSize(greaterThanOrEqualTo(3))))
            .andExpect(jsonPath("$.timeOutOfReality.totalEscapes").value(3));

        // Toggle follow on an author
        Long authorId = followRepository.findAll().stream()
            .findFirst()
            .orElseThrow()
            .getAuthor()
            .getId();

        mockMvc.perform(post("/api/authors/" + authorId + "/follow")
                .with(csrf())
                .session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.authorId").value(authorId))
            .andExpect(jsonPath("$.following").value(false));

        // Update reading progress on first story
        Long bookId = progressRepository.findAll().stream()
            .findFirst()
            .orElseThrow()
            .getBook()
            .getId();

        mockMvc.perform(post("/api/reader/stories/" + bookId + "/progress")
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"progressPercent\":100,\"addHours\":1.2}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.progressPercent").value(100))
            .andExpect(jsonPath("$.completed").value(true));

        // Create a sticky note
        mockMvc.perform(post("/api/reader/notes")
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "bookId": %d,
                      "chapterTitle": "Chapter XIV",
                      "quoteText": "Lanterns never go out when stories keep them lit.",
                      "noteText": "Great closing thought",
                      "pageRef": "p. 240"
                    }
                    """.formatted(bookId)))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.chapterTitle").value("Chapter XIV"));

        // Persist theme preference
        mockMvc.perform(patch("/api/reader/preferences")
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"themePreference\":\"light\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.themePreference").value("light"));

        // Fetch Explore Books payload & download PDF edition
        mockMvc.perform(get("/api/reader/explore").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.worlds", hasSize(9)))
            .andExpect(jsonPath("$.newArrivals", hasSize(greaterThanOrEqualTo(4))))
            .andExpect(jsonPath("$.catalogBooks", hasSize(greaterThanOrEqualTo(9))))
            .andExpect(jsonPath("$.purchasedLibrary", hasSize(greaterThanOrEqualTo(3))));

        mockMvc.perform(get("/api/reader/books/" + bookId + "/download").session(session))
            .andExpect(status().isOk())
            .andExpect(org.springframework.test.web.servlet.result.MockMvcResultMatchers.content()
                .contentType(MediaType.APPLICATION_PDF));

        // 3D Reading Sanctuary: Highlights, Bookmark (with Closed-Book Resume), & Draggable Sticky Notes
        MvcResult hlRes = mockMvc.perform(post("/api/reader/books/" + bookId + "/highlights")
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "pageNumber": 2,
                      "selectedText": "Every star we name is a lantern",
                      "colorKey": "champagne-gold",
                      "colorRgba": "rgba(229, 193, 88, 0.38)"
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.colorKey").value("champagne-gold"))
            .andReturn();
        String highlightId = hlRes.getResponse().getContentAsString().replaceAll(".*\"id\":(\\d+).*", "$1");

        mockMvc.perform(put("/api/reader/books/" + bookId + "/bookmark")
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "pageNumber": 20,
                      "presetId": "gold-feather",
                      "shape": "feather",
                      "label": "Gold Filigree Feather",
                      "closed": true
                    }
                    """))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.pageNumber").value(20))
            .andExpect(jsonPath("$.presetId").value("gold-feather"))
            .andExpect(jsonPath("$.closed").value(true));

        MvcResult snRes = mockMvc.perform(post("/api/reader/books/" + bookId + "/sticky-notes")
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("""
                    {
                      "pageNumber": 20,
                      "sheetPageIndex": 2,
                      "content": "Check constellation map clue here.",
                      "pageColor": "soft-lavender",
                      "textColor": "#1B1D24",
                      "fontStyle": "script",
                      "fontSize": 18,
                      "posX": 68.5,
                      "posY": 24.0
                    }
                    """))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.pageColor").value("soft-lavender"))
            .andReturn();
        String stickyNoteId = snRes.getResponse().getContentAsString().replaceAll(".*\"id\":(\\d+).*", "$1");

        mockMvc.perform(patch("/api/reader/books/" + bookId + "/sticky-notes/" + stickyNoteId)
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"content\":\"Updated margin clue!\",\"posX\":74.0,\"posY\":30.5}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.content").value("Updated margin clue!"));

        mockMvc.perform(get("/api/reader/books/" + bookId + "/sanctuary").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.highlights", hasSize(1)))
            .andExpect(jsonPath("$.bookmark.pageNumber").value(20))
            .andExpect(jsonPath("$.bookmark.closed").value(true))
            .andExpect(jsonPath("$.stickyNotes", hasSize(1)))
            .andExpect(jsonPath("$.chapters", hasSize(greaterThanOrEqualTo(4))));

        mockMvc.perform(delete("/api/reader/books/" + bookId + "/highlights/" + highlightId)
                .with(csrf())
                .session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.deleted").value(true));

        mockMvc.perform(delete("/api/reader/books/" + bookId + "/sticky-notes/" + stickyNoteId)
                .with(csrf())
                .session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.deleted").value(true));

        // Verify world-specific library racks contain only that realm's books
        mockMvc.perform(get("/api/reader/worlds/fantasy").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.world.name").value("Fantasy"))
            .andExpect(jsonPath("$.totalRacks").value(3))
            .andExpect(jsonPath("$.racks[0].shelves", hasSize(3)))
            .andExpect(jsonPath("$.racks[0].shelves[0].books", hasSize(5)))
            .andExpect(jsonPath("$.racks[0].shelves[0].books[0].genre").value("Fantasy"));

        mockMvc.perform(get("/api/reader/worlds/mystery").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.world.name").value("Mystery"))
            .andExpect(jsonPath("$.totalRacks").value(3))
            .andExpect(jsonPath("$.racks[0].shelves[0].books[0].genre").value("Mystery"));

        mockMvc.perform(get("/api/reader/worlds/horror").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.world.name").value("Horror"))
            .andExpect(jsonPath("$.totalRacks").value(3))
            .andExpect(jsonPath("$.racks[0].shelves[0].books[0].genre").value("Horror"));

        // Verify WANDERLIT Shorts feed, like/save/comment interactions, and role check
        mockMvc.perform(get("/api/reader/shorts").session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.moods", hasSize(7)))
            .andExpect(jsonPath("$.reels", hasSize(greaterThanOrEqualTo(7))))
            .andExpect(jsonPath("$.reels[0].title").value("Shadows of Madurai"));

        Long shortId = shortRepository.findAllByOrderByIdAsc().get(0).getId();

        mockMvc.perform(post("/api/reader/shorts/" + shortId + "/like")
                .with(csrf())
                .session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.liked").value(true));

        mockMvc.perform(post("/api/reader/shorts/" + shortId + "/save")
                .with(csrf())
                .session(session))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.saved").value(true));

        mockMvc.perform(post("/api/reader/shorts/" + shortId + "/comments")
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"commentText\":\"Added this straight to my reading sanctuary!\"}"))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.commentText").value("Added this straight to my reading sanctuary!"));

        mockMvc.perform(post("/api/reader/shorts")
                .with(csrf())
                .session(session)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"title\":\"Unauthorized Reel\",\"worldSlug\":\"fantasy\",\"moods\":\"Fantasy\",\"caption\":\"Should be forbidden for plain readers.\"}"))
            .andExpect(status().isForbidden());

        // Plain READER cannot upload video reels; AUTHOR can upload & stream
        MockMultipartFile videoFile = new MockMultipartFile(
            "file",
            "teaser.mp4",
            "video/mp4",
            "fake-mp4-binary".getBytes()
        );
        mockMvc.perform(multipart("/api/reader/shorts/upload-video")
                .file(videoFile)
                .with(csrf())
                .session(session))
            .andExpect(status().isForbidden());

        User author = new User();
        author.setFullName("Reel Author");
        author.setEmail("reel.author@wanderlit.app");
        author.setPasswordHash(passwordEncoder.encode("StrongPassword1!"));
        author.setEmailVerified(true);
        author.setRoles(Set.of(Role.AUTHOR, Role.READER));
        userRepository.save(author);

        MvcResult authorLogin = mockMvc.perform(post("/api/auth/login")
                .with(csrf())
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"email\":\"reel.author@wanderlit.app\",\"password\":\"StrongPassword1!\"}"))
            .andExpect(status().isOk())
            .andReturn();
        MockHttpSession authorSession = (MockHttpSession) authorLogin.getRequest().getSession(false);

        MvcResult uploadRes = mockMvc.perform(multipart("/api/reader/shorts/upload-video")
                .file(videoFile)
                .with(csrf())
                .session(authorSession))
            .andExpect(status().isCreated())
            .andExpect(jsonPath("$.videoUrl").exists())
            .andReturn();

        String body = uploadRes.getResponse().getContentAsString();
        String uploadedUrl = body.replaceAll(".*\"videoUrl\":\"([^\"]+)\".*", "$1");
        mockMvc.perform(get(uploadedUrl).session(session))
            .andExpect(status().isOk());
    }
}
