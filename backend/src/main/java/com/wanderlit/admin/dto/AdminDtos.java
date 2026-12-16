package com.wanderlit.admin.dto;
import com.wanderlit.reader.dto.ReaderDtos.ReaderNotificationDto;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;

public final class AdminDtos {

    private AdminDtos() {}

    public record AdminNotificationDto(
        String id,
        String title,
        String detail,
        String targetSection,
        String severity,
        Instant createdAt
    ) {}

    public record AdminUserDto(
        Long id,
        String fullName,
        String email,
        String primaryRole,
        List<String> roles,
        String status,
        boolean emailVerified,
        String activitySummary,
        int booksRead,
        int booksPublished,
        Instant joinedAt,
        Instant lastLoginAt
    ) {}

    public record UpdateUserStatusRequest(
        @NotBlank String status
    ) {}

    public record UpdateUserRoleRequest(
        @NotBlank String role
    ) {}

    public record BookSubmissionDto(
        Long id,
        String title,
        String authorName,
        String authorEmail,
        String genreRealm,
        String language,
        int wordCount,
        String status,
        Instant submittedAt,
        String coverGradient,
        String synopsis,
        String sampleExcerpt,
        String reviewReason
    ) {}

    public record BookReviewRequest(
        @NotBlank String action,
        @Size(max = 500) String reason
    ) {}

    public record ShortModerationDto(
        Long id,
        String title,
        String caption,
        String uploadedBy,
        String uploaderRole,
        String linkedBookTitle,
        String mood,
        String durationLabel,
        String status,
        String flagReason,
        String videoUrl,
        Instant submittedAt
    ) {}

    public record ModerateShortRequest(
        @NotBlank String action,
        @Size(max = 200) String reason
    ) {}

    public record AdminOrderDto(
        Long id,
        String orderCode,
        String bookTitle,
        String readerName,
        String readerEmail,
        String formatLabel,
        long amountCents,
        String currency,
        String paymentStatus,
        String fulfillmentStatus,
        String trackingNumber,
        Instant orderedAt
    ) {}

    public record UpdateOrderRequest(
        @NotBlank String action,
        @Size(max = 40) String fulfillmentStatus,
        @Size(max = 80) String trackingNumber
    ) {}

    public record CopyrightReportDto(
        Long id,
        String caseCode,
        String reportedTitle,
        String claimantName,
        String claimType,
        String severity,
        String status,
        String claimantExcerpt,
        String reportedExcerpt,
        String resolutionNote,
        Instant filedAt
    ) {}

    public record ResolveReportRequest(
        @NotBlank String action,
        @Size(max = 500) String resolutionNote
    ) {}

    public record PlatformSettingsDto(
        String platformName,
        String tagline,
        String supportedLanguages,
        boolean maintenanceMode,
        int freePreviewPages,
        int maxShortsDurationSeconds,
        boolean autoApproveVerifiedAuthors,
        int authorRoyaltyPercent,
        int platformCommissionPercent,
        int freePromoVideoTrialCount,
        String currencyTaxRule,
        boolean enforceAdmin2fa,
        boolean aiCopyrightScan,
        boolean automatedDispatchEmails
    ) {}

    public record UpdatePlatformSettingsRequest(
        @NotBlank @Size(max = 80) String platformName,
        @NotBlank @Size(max = 180) String tagline,
        @NotBlank @Size(max = 120) String supportedLanguages,
        boolean maintenanceMode,
        @Min(1) @Max(50) int freePreviewPages,
        @Min(15) @Max(180) int maxShortsDurationSeconds,
        boolean autoApproveVerifiedAuthors,
        @Min(10) @Max(95) int authorRoyaltyPercent,
        @Min(5) @Max(90) int platformCommissionPercent,
        @Min(0) @Max(10) int freePromoVideoTrialCount,
        @NotBlank @Size(max = 120) String currencyTaxRule,
        boolean enforceAdmin2fa,
        boolean aiCopyrightScan,
        boolean automatedDispatchEmails
    ) {}

    public record WebhookLogDto(
        Long id,
        String eventCode,
        String eventType,
        String gatewayName,
        String verificationStatus,
        Instant createdAt
    ) {}

    public record PaymentConfigDto(
        boolean razorpayEnabled,
        String razorpayMode,
        boolean stripeEnabled,
        String stripeMode,
        boolean walletEnabled,
        boolean gstAutoCalculation,
        int digitalPdfTaxRate,
        int physicalPaperbackTaxRate,
        String shippingZoneTaxBaseline,
        boolean guestCheckout,
        boolean promoCouponCodes,
        boolean expressOneClickBuy,
        String defaultShippingFee,
        String webhookEndpoint,
        List<WebhookLogDto> webhookLogs
    ) {}

    public record UpdatePaymentConfigRequest(
        boolean razorpayEnabled,
        @NotBlank @Size(max = 32) String razorpayMode,
        boolean stripeEnabled,
        @NotBlank @Size(max = 32) String stripeMode,
        boolean walletEnabled,
        boolean gstAutoCalculation,
        @Min(0) @Max(40) int digitalPdfTaxRate,
        @Min(0) @Max(40) int physicalPaperbackTaxRate,
        @NotBlank @Size(max = 160) String shippingZoneTaxBaseline,
        boolean guestCheckout,
        boolean promoCouponCodes,
        boolean expressOneClickBuy,
        @NotBlank @Size(max = 32) String defaultShippingFee,
        @NotBlank @Size(max = 255) String webhookEndpoint
    ) {}

    public record AdminConsoleResponse(
        List<AdminNotificationDto> notifications,
        List<AdminUserDto> users,
        List<BookSubmissionDto> books,
        List<ShortModerationDto> shorts,
        List<AdminOrderDto> orders,
        List<CopyrightReportDto> reports,
        PlatformSettingsDto settings,
        PaymentConfigDto paymentConfig
    ) {}

    public record TestWebhookRequest(
        @NotNull String gateway
    ) {}
        // Admin Dashboard DTOs

    public record AdminProfileDto(
        String fullName,
        String email,
        String designation,
        String clearance,
        String themePreference
    ) {}

    public record PerformanceOverviewDto(
        int totalManuscripts,
        long totalViews,
        double totalRoyalties,
        double averageRating
    ) {}

    public record KpiOverviewDto(
        int publishedCount,
        long totalReads,
        String averageReadingTime,
        double totalRoyalties,
        String readerSentiment,
        int sentimentPercent
    ) {}

    public record PendingAuthorRequestDto(
        Long id,
        Long userId,
        String email,
        String penName,
        String status,
        Instant createdAt
    ) {}

    public record AdminDashboardResponse(
        AdminProfileDto profile,
        PerformanceOverviewDto performance,
        List<AdminManuscriptDto> draftPipeline,
        List<AdminManuscriptDto> activeManuscripts,
        List<AdminManuscriptDto> catalogBookshelf,
        List<AdminReaderReviewDto> readerReviews,
        KpiOverviewDto kpis,
        List<AdminPromotionDto> promotions,
        List<AdminPromotionRequestDto> promotionRequests,
        List<PendingAuthorRequestDto> pendingAuthorRequests,
        List<ReaderNotificationDto> notifications
    ) {}

    public record AdminManuscriptDto(
        Long id,
        String title,
        String authorName,
        String genre,
        String stage,
        int wordCount,
        int currentChapter,
        int totalChapters,
        int progressPercent,
        String synopsis,
        String content,
        String fileName,
        String highlightBadge,
        double rating,
        long monthlyViews,
        double royaltiesAmount,
        String coverGradient,
        String editorialNotes,
        Instant updatedAt
    ) {}

    public record AdminReaderReviewDto(
        Long id,
        Long manuscriptId,
        String bookTitle,
        String reviewerName,
        String reviewerBadge,
        int rating,
        String reviewText,
        boolean pinned,
        Instant createdAt
    ) {}

    public record AdminPromotionDto(
        Long id,
        String bookTitle,
        String mediaType,
        String fileName,
        String fileSizeLabel,
        String caption,
        String status,
        String videoUrl,
        Long readerShortId,
        Instant createdAt
    ) {}

    public record AdminPromotionRequestDto(
        Long id,
        String bookTitle,
        String paymentOption,
        boolean freeTrialApplied,
        String notes,
        String status,
        Instant createdAt
    ) {}

    public record CreateManuscriptRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 120) String genre,
        @Size(max = 150) String authorName,
        @NotBlank @Size(max = 5000) String synopsis,
        String content,
        String stage,
        @Min(1) @Max(500) Integer totalChapters
    ) {}

    public record UploadManuscriptRequest(
        @NotBlank @Size(max = 200) String title,
        @NotBlank @Size(max = 120) String genre,
        @Size(max = 150) String authorName,
        @NotBlank @Size(max = 5000) String synopsis,
        String content,
        String stage,
        @NotBlank @Size(max = 255) String fileName,
        @Min(1) @Max(500) Integer totalChapters,
        @Min(1) Integer wordCount
    ) {}

    public record UpdateManuscriptRequest(
        @Size(max = 200) String title,
        @Size(max = 120) String genre,
        @Size(max = 5000) String synopsis,
        String content,
        @Min(1) Integer wordCount,
        @Min(1) @Max(500) Integer totalChapters,
        @Min(1) Integer currentChapter,
        String stage,
        @Size(max = 2000) String editorialNotes
    ) {}

    public record UpdateManuscriptStatusRequest(
        @NotBlank String stage,
        @Size(max = 2000) String editorialNotes,
        @Size(max = 100) String highlightBadge
    ) {}

    public record CreatePromotionRequest(
        @NotBlank @Size(max = 200) String bookTitle,
        @NotBlank @Size(max = 40) String mediaType,
        @NotBlank @Size(max = 255) String fileName,
        @Size(max = 80) String fileSizeLabel,
        @Size(max = 1000) String caption,
        @Size(max = 500) String videoUrl,
        @Size(max = 64) String worldSlug,
        @Size(max = 180) String moods
    ) {}

    public record CreatePromotionHelpRequest(
        @NotBlank @Size(max = 200) String bookTitle,
        @NotBlank @Size(max = 80) String paymentOption,
        Boolean freeTrialApplied,
        @Size(max = 1000) String notes
    ) {}
}
