package com.wanderlit.reader.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class ReaderDtos {

    private ReaderDtos() {}

    public record ReaderProfileDto(
        String fullName,
        String email,
        String mobileNumber,
        String tierLabel,
        int level,
        int xp,
        int nextLevelXp,
        String themePreference
    ) {}

    public record DailyWelcomeDto(
        String quote,
        String quoteAuthor
    ) {}

    public record StoryProgressDto(
        Long id,
        Long bookId,
        String title,
        Long authorId,
        String authorName,
        String genre,
        int totalChapters,
        int currentChapter,
        int progressPercent,
        boolean completed,
        double hoursSpent,
        String coverGradient,
        String coverAccent,
        String blurb,
        String samplePassage,
        Instant lastReadAt
    ) {}

    public record EscapeArtistDto(
        Long id,
        String name,
        String realmSpecialty,
        String bio,
        String avatarInitials,
        String accentColor,
        long followersCount,
        boolean following
    ) {}

    public record TimeOutOfRealityDto(
        int totalEscapes,
        int activeEscapes,
        int completedEscapes,
        double hoursAway,
        String topWorlds
    ) {}

    public record ReaderNoteDto(
        Long id,
        Long bookId,
        String bookTitle,
        String chapterTitle,
        String quoteText,
        String noteText,
        String pageRef,
        Instant createdAt
    ) {}

    public record ReaderNotificationDto(
        Long id,
        String title,
        String message,
        String type,
        boolean read,
        Instant createdAt
    ) {}

    public record ExploreBookDto(
        Long id,
        String title,
        String authorName,
        String genre,
        int totalChapters,
        int readingMinutes,
        String coverGradient,
        String coverAccent,
        String blurb,
        String samplePassage,
        boolean inLibrary,
        int progressPercent
    ) {}

    public record ShortStoryDto(
        String id,
        String title,
        String authorName,
        String genre,
        String readTime,
        String excerpt
    ) {}

    public record ReaderOrderDto(
        String id,
        String orderNumber,
        String bookTitle,
        String format,
        String status,
        String orderedAt,
        String amount
    ) {}

    public record ReaderDashboardResponse(
        ReaderProfileDto profile,
        DailyWelcomeDto dailyWelcome,
        List<StoryProgressDto> storiesYouHaveLived,
        List<EscapeArtistDto> favouriteEscapeArtists,
        TimeOutOfRealityDto timeOutOfReality,
        List<ReaderNoteDto> notesYouHaveLeft,
        List<ReaderNotificationDto> notifications,
        List<ExploreBookDto> exploreBooks,
        List<ShortStoryDto> shorts,
        List<ReaderOrderDto> orders
    ) {}

    public record FollowToggleRequest(Boolean following) {}

    public record FollowToggleResponse(
        Long authorId,
        boolean following,
        long followersCount
    ) {}

    public record UpdateProgressRequest(
        @NotNull @Min(0) @Max(100) Integer progressPercent,
        @Min(1) Integer currentChapter,
        @Min(0) Double addHours
    ) {}

    public record CreateNoteRequest(
        @NotNull Long bookId,
        @NotBlank @Size(max = 150) String chapterTitle,
        @NotBlank @Size(max = 1200) String quoteText,
        @Size(max = 1000) String noteText,
        @Size(max = 64) String pageRef
    ) {}

    public record UpdatePreferencesRequest(
        @NotBlank
        @Pattern(regexp = "^(dark|light)$", message = "Theme preference must be 'dark' or 'light'.")
        String themePreference
    ) {}

    public record PreferencesResponse(String themePreference) {}

    public record WorldRealmDto(
        String id,
        String name,
        String subtitle,
        String tintColor,
        String accentColor,
        int bookCount
    ) {}

    public record ExploreCatalogBookDto(
        Long id,
        String title,
        String authorName,
        String realm,
        String language,
        boolean newArrival,
        List<String> formats,
        int totalChapters,
        int readingMinutes,
        String coverGradient,
        String coverAccent,
        String blurb,
        String samplePassage,
        List<String> previewPages,
        boolean inLibrary,
        int progressPercent,
        String price
    ) {}

    public record BookmarkItemDto(
        Long bookId,
        String bookTitle,
        String authorName,
        String realm,
        int currentChapter,
        int totalChapters,
        int progressPercent,
        String coverGradient
    ) {}

    public record PurchasedBookDto(
        Long bookId,
        String stackName,
        String title,
        String authorName,
        String realm,
        String editionLabel,
        String coverGradient,
        String coverAccent,
        String purchasedAt,
        boolean owned,
        List<String> formats,
        String samplePassage,
        int totalChapters,
        int progressPercent
    ) {}

    public record ReaderExploreResponse(
        ReaderProfileDto profile,
        List<ReaderNotificationDto> notifications,
        List<WorldRealmDto> worlds,
        List<ExploreCatalogBookDto> newArrivals,
        List<ExploreCatalogBookDto> catalogBooks,
        List<ReaderNoteDto> notes,
        List<BookmarkItemDto> bookmarks,
        List<StoryProgressDto> savedBooks,
        List<PurchasedBookDto> purchasedLibrary
    ) {}

    public record RackBookDto(
        Long bookId,
        String title,
        String authorName,
        String genre,
        String subGenre,
        String coverColor,
        String accentColor,
        String blurb,
        String samplePassage,
        List<String> previewPages,
        int totalChapters,
        int progressPercent,
        String language
    ) {}

    public record RackShelfDto(
        int shelfNumber,
        String shelfTitle,
        String shelfTag,
        List<RackBookDto> books
    ) {}

    public record BookRackDto(
        int rackNumber,
        List<RackShelfDto> shelves
    ) {}

    public record WorldLibraryRackResponse(
        ReaderProfileDto profile,
        List<ReaderNotificationDto> notifications,
        WorldRealmDto world,
        int totalRacks,
        List<BookRackDto> racks
    ) {}

    public record ShortReelCommentDto(
        Long id,
        String authorName,
        String commentText,
        Instant createdAt,
        ReaderNotificationDto authorNotification
    ) {}

    public record ShortReelDto(
        Long id,
        Long bookId,
        String title,
        Long authorId,
        String authorName,
        String authorHandle,
        String uploaderRole,
        String worldSlug,
        String worldName,
        List<String> moods,
        String caption,
        String hashtags,
        double rating,
        String formats,
        int durationSeconds,
        long viewsCount,
        long likesCount,
        boolean liked,
        boolean saved,
        boolean following,
        long commentsCount,
        String sceneTheme,
        String audioKey,
        String videoUrl,
        String audioUrl,
        String moderationStatus,
        Instant createdAt,
        List<ShortReelCommentDto> comments
    ) {}

    public record ReaderShortsResponse(
        ReaderProfileDto profile,
        List<ReaderNotificationDto> notifications,
        List<String> moods,
        List<ShortReelDto> reels
    ) {}

    public record ShortLikeRequest(
        Long authorId,
        String eventType,
        String actorName,
        String reelTitle,
        String timestamp
    ) {}

    public record ShortLikeResponse(
        Long shortId,
        boolean liked,
        long likesCount,
        ReaderNotificationDto authorNotification
    ) {}

    public record ShortViewResponse(
        Long shortId,
        long viewsCount
    ) {}

    public record ShortSaveResponse(
        Long shortId,
        boolean saved
    ) {}

    public record CreateShortCommentRequest(
        @NotBlank @Size(max = 600) String commentText,
        Long authorId,
        String eventType,
        String actorName,
        String reelTitle,
        String commentPreview,
        String timestamp
    ) {}

    public record CreateShortReelRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 64) String worldSlug,
        @NotBlank @Size(max = 180) String moods,
        @NotBlank @Size(max = 1200) String caption,
        @Size(max = 200) String hashtags,
        @Size(max = 500) String videoUrl,
        @Size(max = 500) String audioUrl,
        @Size(max = 48) String audioKey
    ) {}

    public record SanctuaryHighlightDto(
        Long id,
        Long bookId,
        int pageNumber,
        String selectedText,
        String colorKey,
        String colorRgba,
        String noteLabel,
        Instant createdAt
    ) {}

    public record CreateHighlightRequest(
        @NotNull @Min(1) Integer pageNumber,
        @NotBlank @Size(max = 2000) String selectedText,
        @NotBlank @Size(max = 40) String colorKey,
        @NotBlank @Size(max = 64) String colorRgba,
        @Size(max = 160) String noteLabel
    ) {}

    public record SanctuaryBookmarkDto(
        Long bookId,
        int pageNumber,
        String presetId,
        String shape,
        String label,
        String customImageData,
        boolean closed,
        Instant updatedAt
    ) {}

    public record UpsertBookmarkRequest(
        @NotNull @Min(1) Integer pageNumber,
        @Size(max = 64) String presetId,
        @Size(max = 32) String shape,
        @Size(max = 120) String label,
        @Size(max = 200000) String customImageData,
        Boolean closed
    ) {}

    public record SanctuaryStickyNoteDto(
        Long id,
        Long bookId,
        int pageNumber,
        int sheetPageIndex,
        String content,
        String pageColor,
        String textColor,
        String fontStyle,
        int fontSize,
        double posX,
        double posY,
        Instant createdAt,
        Instant updatedAt
    ) {}

    public record CreateStickyNoteRequest(
        @NotNull @Min(1) Integer pageNumber,
        @Min(1) @Max(20) Integer sheetPageIndex,
        @NotBlank @Size(max = 2000) String content,
        @Size(max = 32) String pageColor,
        @Size(max = 32) String textColor,
        @Size(max = 24) String fontStyle,
        @Min(11) @Max(28) Integer fontSize,
        Double posX,
        Double posY
    ) {}

    public record UpdateStickyNoteRequest(
        @Size(max = 2000) String content,
        @Size(max = 32) String pageColor,
        @Size(max = 32) String textColor,
        @Size(max = 24) String fontStyle,
        @Min(11) @Max(28) Integer fontSize,
        Double posX,
        Double posY,
        Integer pageNumber,
        Integer sheetPageIndex
    ) {}

    public record SanctuaryChapterDto(
        int chapterNumber,
        String title,
        int startPage,
        int endPage
    ) {}

    public record ReaderBookSanctuaryResponse(
        Long bookId,
        String title,
        String authorName,
        String genre,
        int totalChapters,
        String pdfDownloadUrl,
        String samplePassage,
        String blurb,
        List<SanctuaryChapterDto> chapters,
        List<SanctuaryHighlightDto> highlights,
        SanctuaryBookmarkDto bookmark,
        List<SanctuaryStickyNoteDto> stickyNotes
    ) {}
}
