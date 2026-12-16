package com.wanderlit.reader.controller;

import com.wanderlit.auth.exception.AuthException;
import com.wanderlit.auth.security.WanderlitUserPrincipal;
import com.wanderlit.reader.dto.ReaderDtos.CreateHighlightRequest;
import com.wanderlit.reader.dto.ReaderDtos.CreateNoteRequest;
import com.wanderlit.reader.dto.ReaderDtos.CreateShortCommentRequest;
import com.wanderlit.reader.dto.ReaderDtos.CreateShortReelRequest;
import com.wanderlit.reader.dto.ReaderDtos.CreateStickyNoteRequest;
import com.wanderlit.reader.dto.ReaderDtos.FollowToggleRequest;
import com.wanderlit.reader.dto.ReaderDtos.FollowToggleResponse;
import com.wanderlit.reader.dto.ReaderDtos.PreferencesResponse;
import com.wanderlit.reader.dto.ReaderDtos.ReaderBookSanctuaryResponse;
import com.wanderlit.reader.dto.ReaderDtos.ReaderDashboardResponse;
import com.wanderlit.reader.dto.ReaderDtos.ReaderExploreResponse;
import com.wanderlit.reader.dto.ReaderDtos.ReaderNoteDto;
import com.wanderlit.reader.dto.ReaderDtos.ReaderShortsResponse;
import com.wanderlit.reader.dto.ReaderDtos.SanctuaryBookmarkDto;
import com.wanderlit.reader.dto.ReaderDtos.SanctuaryHighlightDto;
import com.wanderlit.reader.dto.ReaderDtos.SanctuaryStickyNoteDto;
import com.wanderlit.reader.dto.ReaderDtos.ShortLikeRequest;
import com.wanderlit.reader.dto.ReaderDtos.ShortLikeResponse;
import com.wanderlit.reader.dto.ReaderDtos.ShortReelCommentDto;
import com.wanderlit.reader.dto.ReaderDtos.ShortReelDto;
import com.wanderlit.reader.dto.ReaderDtos.ShortSaveResponse;
import com.wanderlit.reader.dto.ReaderDtos.ShortViewResponse;
import com.wanderlit.reader.dto.ReaderDtos.StoryProgressDto;
import com.wanderlit.reader.dto.ReaderDtos.UpdatePreferencesRequest;
import com.wanderlit.reader.dto.ReaderDtos.UpdateProgressRequest;
import com.wanderlit.reader.dto.ReaderDtos.UpdateStickyNoteRequest;
import com.wanderlit.reader.dto.ReaderDtos.UpsertBookmarkRequest;
import com.wanderlit.reader.dto.ReaderDtos.WorldLibraryRackResponse;
import com.wanderlit.reader.service.ReaderDashboardService;
import jakarta.validation.Valid;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class ReaderDashboardController {

    private static final Set<String> ALLOWED_VIDEO_EXTS = Set.of("mp4", "webm", "mov", "m4v", "ogg");
    private static final Path SHORTS_UPLOAD_DIR = Paths.get(
        System.getProperty("java.io.tmpdir"),
        "wanderlit-uploads",
        "shorts"
    ).toAbsolutePath().normalize();

    private final ReaderDashboardService dashboardService;

    public ReaderDashboardController(ReaderDashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/reader/dashboard")
    public ResponseEntity<ReaderDashboardResponse> getDashboard(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.getDashboard(principal.getUserId()));
    }

    @GetMapping("/reader/explore")
    public ResponseEntity<ReaderExploreResponse> getExplore(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.getExploreData(principal.getUserId()));
    }

    @GetMapping("/reader/worlds/{worldSlug}")
    public ResponseEntity<WorldLibraryRackResponse> getWorldLibraryRack(
        @PathVariable String worldSlug,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.getWorldLibraryRack(principal.getUserId(), worldSlug));
    }

    @GetMapping("/reader/books/{bookId}/download")
    public ResponseEntity<byte[]> downloadBookPdf(
        @PathVariable Long bookId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        byte[] pdfBytes = dashboardService.buildBookPdfBytes(principal.getUserId(), bookId);
        return ResponseEntity.ok()
            .contentType(MediaType.APPLICATION_PDF)
            .header(
                HttpHeaders.CONTENT_DISPOSITION,
                "attachment; filename=\"wanderlit-book-" + bookId + ".pdf\""
            )
            .body(pdfBytes);
    }

    @PostMapping("/authors/{authorId}/follow")
    public ResponseEntity<FollowToggleResponse> toggleFollowAuthor(
        @PathVariable Long authorId,
        @RequestBody(required = false) FollowToggleRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        Boolean desiredState = request != null ? request.following() : null;
        return ResponseEntity.ok(
            dashboardService.toggleFollowAuthor(principal.getUserId(), authorId, desiredState)
        );
    }

    @PostMapping("/reader/stories/{bookId}/progress")
    public ResponseEntity<StoryProgressDto> updateStoryProgress(
        @PathVariable Long bookId,
        @Valid @RequestBody UpdateProgressRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(
            dashboardService.updateStoryProgress(principal.getUserId(), bookId, request)
        );
    }

    @PostMapping("/reader/notes")
    public ResponseEntity<ReaderNoteDto> createNote(
        @Valid @RequestBody CreateNoteRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(dashboardService.createNote(principal.getUserId(), request));
    }

    @PatchMapping("/reader/preferences")
    public ResponseEntity<PreferencesResponse> updatePreferences(
        @Valid @RequestBody UpdatePreferencesRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(
            dashboardService.updatePreferences(principal.getUserId(), request.themePreference())
        );
    }

    @PostMapping("/reader/notifications/{notificationId}/read")
    public ResponseEntity<Map<String, Boolean>> markNotificationRead(
        @PathVariable Long notificationId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        dashboardService.markNotificationRead(principal.getUserId(), notificationId);
        return ResponseEntity.ok(Map.of("read", true));
    }

    @PostMapping("/reader/notifications/read-all")
    public ResponseEntity<Map<String, Boolean>> markAllNotificationsRead(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        dashboardService.markAllNotificationsRead(principal.getUserId());
        return ResponseEntity.ok(Map.of("allRead", true));
    }

    @GetMapping("/reader/shorts")
    public ResponseEntity<ReaderShortsResponse> getShorts(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.getShorts(principal.getUserId()));
    }

    @PostMapping({"/reader/shorts/{shortId}/like", "/shorts/{shortId}/like"})
    public ResponseEntity<ShortLikeResponse> toggleShortLike(
        @PathVariable Long shortId,
        @RequestBody(required = false) ShortLikeRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.toggleShortLike(principal.getUserId(), shortId, request));
    }

    @PostMapping({"/reader/shorts/{shortId}/save", "/shorts/{shortId}/save"})
    public ResponseEntity<ShortSaveResponse> toggleShortSave(
        @PathVariable Long shortId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.toggleShortSave(principal.getUserId(), shortId));
    }

    @PostMapping({"/reader/shorts/{shortId}/comments", "/shorts/{shortId}/comments"})
    public ResponseEntity<ShortReelCommentDto> addShortComment(
        @PathVariable Long shortId,
        @Valid @RequestBody CreateShortCommentRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(dashboardService.addShortComment(principal.getUserId(), shortId, request));
    }

    @PostMapping({"/reader/shorts/{shortId}/view", "/shorts/{shortId}/view"})
    public ResponseEntity<ShortViewResponse> recordShortView(
        @PathVariable Long shortId
    ) {
        return ResponseEntity.ok(dashboardService.recordShortView(shortId));
    }

    @PostMapping("/reader/shorts")
    public ResponseEntity<ShortReelDto> createShortReel(
        @Valid @RequestBody CreateShortReelRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(dashboardService.createShortReel(principal.getUserId(), request));
    }

    @PostMapping(value = "/reader/shorts/upload-video", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('AUTHOR', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> uploadShortVideo(
        @RequestParam("file") MultipartFile file
    ) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "empty_video", "Please select a video file to upload.");
        }
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "reel.mp4";
        int dot = original.lastIndexOf('.');
        String ext = dot >= 0 ? original.substring(dot + 1).toLowerCase(Locale.ROOT) : "mp4";
        if (!ALLOWED_VIDEO_EXTS.contains(ext)) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "unsupported_video_format",
                "Supported video formats are MP4, WebM, MOV, M4V, and OGG."
            );
        }

        Files.createDirectories(SHORTS_UPLOAD_DIR);
        String storedName = "reel-" + UUID.randomUUID() + "." + ext;
        Path target = SHORTS_UPLOAD_DIR.resolve(storedName).normalize();
        if (!target.startsWith(SHORTS_UPLOAD_DIR)) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "invalid_path", "Invalid video file path.");
        }
        Files.copy(file.getInputStream(), target, StandardCopyOption.REPLACE_EXISTING);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
            "videoUrl", "/api/reader/shorts/media/" + storedName,
            "fileName", storedName,
            "sizeBytes", file.getSize()
        ));
    }

    @GetMapping("/reader/shorts/media/{filename}")
    public ResponseEntity<Resource> streamShortVideo(@PathVariable String filename) throws IOException {
        if (filename == null || !filename.matches("^[a-zA-Z0-9._-]+$")) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "invalid_filename", "Invalid video filename.");
        }
        Path filePath = SHORTS_UPLOAD_DIR.resolve(filename).normalize();
        if (!filePath.startsWith(SHORTS_UPLOAD_DIR) || !Files.exists(filePath)) {
            throw new AuthException(HttpStatus.NOT_FOUND, "video_not_found", "Uploaded video not found.");
        }
        Resource resource = new UrlResource(filePath.toUri());
        MediaType mediaType = MediaTypeFactory.getMediaType(resource)
            .orElse(MediaType.APPLICATION_OCTET_STREAM);
        return ResponseEntity.ok()
            .contentType(mediaType)
            .body(resource);
    }

    @GetMapping("/reader/books/{bookId}/sanctuary")
    public ResponseEntity<ReaderBookSanctuaryResponse> getBookSanctuary(
        @PathVariable Long bookId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.getBookSanctuary(principal.getUserId(), bookId));
    }

    @PostMapping("/reader/books/{bookId}/highlights")
    public ResponseEntity<SanctuaryHighlightDto> addHighlight(
        @PathVariable Long bookId,
        @Valid @RequestBody CreateHighlightRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(dashboardService.addHighlight(principal.getUserId(), bookId, request));
    }

    @DeleteMapping("/reader/books/{bookId}/highlights/{highlightId}")
    public ResponseEntity<Map<String, Boolean>> deleteHighlight(
        @PathVariable Long bookId,
        @PathVariable Long highlightId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        dashboardService.deleteHighlight(principal.getUserId(), bookId, highlightId);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    @PutMapping("/reader/books/{bookId}/bookmark")
    public ResponseEntity<SanctuaryBookmarkDto> upsertBookmark(
        @PathVariable Long bookId,
        @Valid @RequestBody UpsertBookmarkRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.upsertBookmark(principal.getUserId(), bookId, request));
    }

    @PostMapping("/reader/books/{bookId}/sticky-notes")
    public ResponseEntity<SanctuaryStickyNoteDto> createStickyNote(
        @PathVariable Long bookId,
        @Valid @RequestBody CreateStickyNoteRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(dashboardService.createStickyNote(principal.getUserId(), bookId, request));
    }

    @PatchMapping("/reader/books/{bookId}/sticky-notes/{noteId}")
    public ResponseEntity<SanctuaryStickyNoteDto> updateStickyNote(
        @PathVariable Long bookId,
        @PathVariable Long noteId,
        @Valid @RequestBody UpdateStickyNoteRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(dashboardService.updateStickyNote(principal.getUserId(), bookId, noteId, request));
    }

    @DeleteMapping("/reader/books/{bookId}/sticky-notes/{noteId}")
    public ResponseEntity<Map<String, Boolean>> deleteStickyNote(
        @PathVariable Long bookId,
        @PathVariable Long noteId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        dashboardService.deleteStickyNote(principal.getUserId(), bookId, noteId);
        return ResponseEntity.ok(Map.of("deleted", true));
    }
}
