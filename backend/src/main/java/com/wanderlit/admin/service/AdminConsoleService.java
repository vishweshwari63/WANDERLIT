package com.wanderlit.admin.service;

import com.wanderlit.admin.dto.AdminDtos.AdminConsoleResponse;
import com.wanderlit.admin.dto.AdminDtos.AdminNotificationDto;
import com.wanderlit.admin.dto.AdminDtos.AdminOrderDto;
import com.wanderlit.admin.dto.AdminDtos.AdminUserDto;
import com.wanderlit.admin.dto.AdminDtos.BookReviewRequest;
import com.wanderlit.admin.dto.AdminDtos.BookSubmissionDto;
import com.wanderlit.admin.dto.AdminDtos.CopyrightReportDto;
import com.wanderlit.admin.dto.AdminDtos.ModerateShortRequest;
import com.wanderlit.admin.dto.AdminDtos.PaymentConfigDto;
import com.wanderlit.admin.dto.AdminDtos.PlatformSettingsDto;
import com.wanderlit.admin.dto.AdminDtos.ResolveReportRequest;
import com.wanderlit.admin.dto.AdminDtos.ShortModerationDto;
import com.wanderlit.admin.dto.AdminDtos.UpdateOrderRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdatePaymentConfigRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdatePlatformSettingsRequest;
import com.wanderlit.admin.dto.AdminDtos.WebhookLogDto;
import com.wanderlit.admin.model.AdminBookSubmission;
import com.wanderlit.admin.model.AdminCopyrightReport;
import com.wanderlit.admin.model.AdminOrder;
import com.wanderlit.admin.model.AdminPaymentConfig;
import com.wanderlit.admin.model.AdminPlatformSettings;
import com.wanderlit.admin.model.AdminShortModeration;
import com.wanderlit.admin.model.AdminWebhookLog;
import com.wanderlit.admin.repository.AdminBookSubmissionRepository;
import com.wanderlit.admin.repository.AdminCopyrightReportRepository;
import com.wanderlit.admin.repository.AdminOrderRepository;
import com.wanderlit.admin.repository.AdminPaymentConfigRepository;
import com.wanderlit.admin.repository.AdminPlatformSettingsRepository;
import com.wanderlit.admin.repository.AdminPromotionRepository;
import com.wanderlit.admin.repository.AdminShortModerationRepository;
import com.wanderlit.admin.repository.AdminWebhookLogRepository;
import com.wanderlit.auth.exception.AuthException;
import com.wanderlit.auth.model.AccountStatus;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.reader.model.ReaderAuthor;
import com.wanderlit.reader.model.ReaderBook;
import com.wanderlit.reader.model.ReaderShort;
import com.wanderlit.reader.repository.ReaderAuthorRepository;
import com.wanderlit.reader.repository.ReaderBookProgressRepository;
import com.wanderlit.reader.repository.ReaderBookRepository;
import com.wanderlit.reader.repository.ReaderShortRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class AdminConsoleService {

    private final UserRepository userRepository;
    private final ReaderBookProgressRepository progressRepository;
    private final AdminBookSubmissionRepository bookSubmissionRepository;
    private final AdminShortModerationRepository shortModerationRepository;
    private final AdminOrderRepository orderRepository;
    private final AdminCopyrightReportRepository reportRepository;
    private final AdminPlatformSettingsRepository settingsRepository;
    private final AdminPaymentConfigRepository paymentConfigRepository;
    private final AdminWebhookLogRepository webhookLogRepository;
    private final ReaderShortRepository readerShortRepository;
    private final ReaderAuthorRepository readerAuthorRepository;
    private final ReaderBookRepository readerBookRepository;
    private final AdminPromotionRepository promotionRepository;

    public AdminConsoleService(
        UserRepository userRepository,
        ReaderBookProgressRepository progressRepository,
        AdminBookSubmissionRepository bookSubmissionRepository,
        AdminShortModerationRepository shortModerationRepository,
        AdminOrderRepository orderRepository,
        AdminCopyrightReportRepository reportRepository,
        AdminPlatformSettingsRepository settingsRepository,
        AdminPaymentConfigRepository paymentConfigRepository,
        AdminWebhookLogRepository webhookLogRepository,
        ReaderShortRepository readerShortRepository,
        ReaderAuthorRepository readerAuthorRepository,
        ReaderBookRepository readerBookRepository,
        AdminPromotionRepository promotionRepository
    ) {
        this.userRepository = userRepository;
        this.progressRepository = progressRepository;
        this.bookSubmissionRepository = bookSubmissionRepository;
        this.shortModerationRepository = shortModerationRepository;
        this.orderRepository = orderRepository;
        this.reportRepository = reportRepository;
        this.settingsRepository = settingsRepository;
        this.paymentConfigRepository = paymentConfigRepository;
        this.webhookLogRepository = webhookLogRepository;
        this.readerShortRepository = readerShortRepository;
        this.readerAuthorRepository = readerAuthorRepository;
        this.readerBookRepository = readerBookRepository;
        this.promotionRepository = promotionRepository;
    }

    @Transactional
    public AdminConsoleResponse getConsoleOverview() {
        ensureSeeded();
        List<AdminUserDto> users = listUsers();
        List<BookSubmissionDto> books = listBooks();
        List<ShortModerationDto> shorts = listShorts();
        List<AdminOrderDto> orders = listOrders();
        List<CopyrightReportDto> reports = listReports();
        PlatformSettingsDto settings = getSettings();
        PaymentConfigDto paymentConfig = getPaymentConfig();

        List<AdminNotificationDto> notifications = buildUrgentNotifications(books, shorts, reports);
        return new AdminConsoleResponse(
            notifications,
            users,
            books,
            shorts,
            orders,
            reports,
            settings,
            paymentConfig
        );
    }

    @Transactional(readOnly = true)
    public List<AdminUserDto> listUsers() {
        return userRepository.findAll().stream()
            .sorted(Comparator.comparing(User::getCreatedAt).reversed())
            .map(this::toAdminUserDto)
            .toList();
    }

    @Transactional
    public AdminUserDto updateUserStatus(Long targetUserId, String statusInput, Long actorUserId) {
        User target = userRepository.findById(targetUserId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "user_not_found", "User not found."));

        AccountStatus nextStatus;
        try {
            nextStatus = AccountStatus.valueOf(statusInput.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "invalid_status", "Status must be ACTIVE or SUSPENDED.");
        }

        if (target.getId().equals(actorUserId) && nextStatus == AccountStatus.SUSPENDED) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "cannot_suspend_self", "You cannot suspend your own archivist account.");
        }

        target.setAccountStatus(nextStatus);
        return toAdminUserDto(userRepository.save(target));
    }

    @Transactional
    public AdminUserDto updateUserRole(Long targetUserId, String roleInput, Long actorUserId) {
        User target = userRepository.findById(targetUserId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "user_not_found", "User not found."));

        Role nextRole;
        try {
            nextRole = Role.valueOf(roleInput.trim().toUpperCase());
        } catch (IllegalArgumentException ex) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "invalid_role", "Role must be READER, AUTHOR, or ADMIN.");
        }

        if (target.getId().equals(actorUserId) && nextRole != Role.ADMIN) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "cannot_demote_self", "You cannot remove your own Master Archivist role.");
        }

        Set<Role> nextRoles = new HashSet<>();
        nextRoles.add(nextRole);
        if (nextRole == Role.AUTHOR) {
            nextRoles.add(Role.READER);
        }
        target.setRoles(nextRoles);
        return toAdminUserDto(userRepository.save(target));
    }

    @Transactional
    public List<BookSubmissionDto> listBooks() {
        ensureBooksSeeded();
        return bookSubmissionRepository.findAllByOrderBySubmittedAtDesc().stream()
            .map(this::toBookDto)
            .toList();
    }

    @Transactional
    public BookSubmissionDto reviewBook(Long bookId, BookReviewRequest req) {
        AdminBookSubmission book = bookSubmissionRepository.findById(bookId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "book_not_found", "Manuscript submission not found."));

        String action = req.action().trim().toUpperCase();
        switch (action) {
            case "APPROVE" -> {
                book.setStatus("APPROVED");
                book.setReviewReason(req.reason());
            }
            case "REJECT" -> {
                book.setStatus("REJECTED");
                book.setReviewReason(
                    req.reason() != null && !req.reason().isBlank()
                        ? req.reason().trim()
                        : "Editorial revisions required before realm publication."
                );
            }
            case "INSPECT" -> book.setStatus("UNDER_INSPECTION");
            default -> throw new AuthException(HttpStatus.BAD_REQUEST, "invalid_action", "Action must be APPROVE, REJECT, or INSPECT.");
        }
        return toBookDto(bookSubmissionRepository.save(book));
    }

    @Transactional
    public List<ShortModerationDto> listShorts() {
        ensureShortsModerationSeeded();
        return shortModerationRepository.findAllByOrderBySubmittedAtDesc().stream()
            .map(this::toShortDto)
            .toList();
    }

    @Transactional
    public ShortModerationDto moderateShort(Long shortId, ModerateShortRequest req) {
        AdminShortModeration reel = shortModerationRepository.findById(shortId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "short_not_found", "Short reel not found."));

        String action = req.action().trim().toUpperCase();
        String nextStatus;
        switch (action) {
            case "APPROVE" -> {
                nextStatus = "APPROVED";
                reel.setStatus(nextStatus);
                reel.setFlagReason(null);
            }
            case "FLAG" -> {
                nextStatus = "FLAGGED";
                reel.setStatus(nextStatus);
                reel.setFlagReason(
                    req.reason() != null && !req.reason().isBlank()
                        ? req.reason().trim()
                        : "Audio/Copyright review requested"
                );
            }
            case "REMOVE" -> {
                nextStatus = "REMOVED";
                reel.setStatus(nextStatus);
                reel.setFlagReason(
                    req.reason() != null && !req.reason().isBlank()
                        ? req.reason().trim()
                        : "Removed by moderation team"
                );
            }
            default -> throw new AuthException(HttpStatus.BAD_REQUEST, "invalid_action", "Action must be APPROVE, FLAG, or REMOVE.");
        }

        if (reel.getReaderShortId() != null) {
            readerShortRepository.findById(reel.getReaderShortId()).ifPresent(rs -> {
                rs.setModerationStatus(nextStatus);
                readerShortRepository.save(rs);
            });
        } else if ("APPROVED".equals(nextStatus)) {
            List<ReaderAuthor> authors = readerAuthorRepository.findAll();
            if (!authors.isEmpty()) {
                List<ReaderBook> books = readerBookRepository.findAll();
                ReaderBook linkedBook = books.stream()
                    .filter(b -> b.getTitle().equalsIgnoreCase(reel.getLinkedBookTitle()))
                    .findFirst()
                    .orElse(books.isEmpty() ? null : books.get(0));
                String mood = reel.getMood() != null && !reel.getMood().isBlank() ? reel.getMood() : "Fantasy";
                ReaderShort newShort = new ReaderShort();
                newShort.setTitle(reel.getTitle());
                newShort.setBook(linkedBook);
                newShort.setAuthor(authors.get(0));
                newShort.setAuthorHandle(reel.getUploadedBy());
                newShort.setUploaderRole(reel.getUploaderRole());
                newShort.setWorldSlug(mood.toLowerCase());
                newShort.setMoods(mood);
                newShort.setCaption(reel.getCaption());
                newShort.setHashtags("#booktok #wanderlit");
                newShort.setRating(4.8);
                newShort.setFormats("Read Online • PDF");
                newShort.setDurationSeconds(60);
                newShort.setBaseLikes(1);
                newShort.setSceneTheme("candlelit_scroll");
                newShort.setAudioKey("quiet_library");
                newShort.setVideoUrl(reel.getVideoUrl());
                newShort.setModerationStatus("APPROVED");
                newShort.setCreatedAt(Instant.now());
                ReaderShort savedShort = readerShortRepository.save(newShort);
                reel.setReaderShortId(savedShort.getId());
            }
        }

        if (reel.getPromotionId() != null) {
            promotionRepository.findById(reel.getPromotionId()).ifPresent(promo -> {
                promo.setStatus(nextStatus);
                if (reel.getReaderShortId() != null) {
                    promo.setReaderShortId(reel.getReaderShortId());
                }
                promotionRepository.save(promo);
            });
        }

        return toShortDto(shortModerationRepository.save(reel));
    }

    @Transactional
    public List<AdminOrderDto> listOrders() {
        ensureOrdersSeeded();
        return orderRepository.findAllByOrderByOrderedAtDesc().stream()
            .map(this::toOrderDto)
            .toList();
    }

    @Transactional
    public AdminOrderDto updateOrder(Long orderId, UpdateOrderRequest req) {
        AdminOrder order = orderRepository.findById(orderId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "order_not_found", "Order not found."));

        String action = req.action().trim().toUpperCase();
        switch (action) {
            case "UPDATE_DISPATCH" -> {
                if (req.fulfillmentStatus() != null && !req.fulfillmentStatus().isBlank()) {
                    order.setFulfillmentStatus(req.fulfillmentStatus().trim().toUpperCase());
                } else {
                    order.setFulfillmentStatus("DISPATCHED");
                }
                if (req.trackingNumber() != null && !req.trackingNumber().isBlank()) {
                    order.setTrackingNumber(req.trackingNumber().trim());
                }
            }
            case "REFUND" -> {
                order.setPaymentStatus("REFUNDED");
                order.setFulfillmentStatus("CANCELLED");
            }
            default -> throw new AuthException(HttpStatus.BAD_REQUEST, "invalid_action", "Action must be UPDATE_DISPATCH or REFUND.");
        }
        return toOrderDto(orderRepository.save(order));
    }

    @Transactional
    public List<CopyrightReportDto> listReports() {
        ensureReportsSeeded();
        return reportRepository.findAllByOrderByFiledAtDesc().stream()
            .map(this::toReportDto)
            .toList();
    }

    @Transactional
    public CopyrightReportDto resolveReport(Long reportId, ResolveReportRequest req) {
        AdminCopyrightReport report = reportRepository.findById(reportId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "report_not_found", "Copyright or moderation report not found."));

        String action = req.action().trim().toUpperCase();
        switch (action) {
            case "UPHOLD" -> {
                report.setStatus("UPHELD");
                report.setResolutionNote(
                    req.resolutionNote() != null && !req.resolutionNote().isBlank()
                        ? req.resolutionNote().trim()
                        : "Claim upheld; protective takedown executed."
                );
            }
            case "DISMISS" -> {
                report.setStatus("RESOLVED_CLOSED");
                report.setResolutionNote(
                    req.resolutionNote() != null && !req.resolutionNote().isBlank()
                        ? req.resolutionNote().trim()
                        : "Claim dismissed after archivist comparison."
                );
            }
            default -> throw new AuthException(HttpStatus.BAD_REQUEST, "invalid_action", "Action must be UPHOLD or DISMISS.");
        }
        return toReportDto(reportRepository.save(report));
    }

    @Transactional
    public PlatformSettingsDto getSettings() {
        AdminPlatformSettings s = settingsRepository.findById(1L)
            .orElseGet(() -> settingsRepository.save(new AdminPlatformSettings()));
        return toSettingsDto(s);
    }

    @Transactional
    public PlatformSettingsDto updateSettings(UpdatePlatformSettingsRequest req) {
        AdminPlatformSettings s = settingsRepository.findById(1L)
            .orElseGet(AdminPlatformSettings::new);
        s.setId(1L);
        s.setPlatformName(req.platformName().trim());
        s.setTagline(req.tagline().trim());
        s.setSupportedLanguages(req.supportedLanguages().trim());
        s.setMaintenanceMode(req.maintenanceMode());
        s.setFreePreviewPages(req.freePreviewPages());
        s.setMaxShortsDurationSeconds(req.maxShortsDurationSeconds());
        s.setAutoApproveVerifiedAuthors(req.autoApproveVerifiedAuthors());
        s.setAuthorRoyaltyPercent(req.authorRoyaltyPercent());
        s.setPlatformCommissionPercent(req.platformCommissionPercent());
        s.setFreePromoVideoTrialCount(req.freePromoVideoTrialCount());
        s.setCurrencyTaxRule(req.currencyTaxRule().trim());
        s.setEnforceAdmin2fa(req.enforceAdmin2fa());
        s.setAiCopyrightScan(req.aiCopyrightScan());
        s.setAutomatedDispatchEmails(req.automatedDispatchEmails());
        s.setUpdatedAt(Instant.now());
        return toSettingsDto(settingsRepository.save(s));
    }

    @Transactional
    public PaymentConfigDto getPaymentConfig() {
        ensurePaymentSeeded();
        AdminPaymentConfig cfg = paymentConfigRepository.findById(1L)
            .orElseGet(() -> paymentConfigRepository.save(new AdminPaymentConfig()));
        List<WebhookLogDto> logs = webhookLogRepository.findAllByOrderByCreatedAtDesc().stream()
            .limit(12)
            .map(this::toWebhookDto)
            .toList();
        return toPaymentConfigDto(cfg, logs);
    }

    @Transactional
    public PaymentConfigDto updatePaymentConfig(UpdatePaymentConfigRequest req) {
        ensurePaymentSeeded();
        AdminPaymentConfig cfg = paymentConfigRepository.findById(1L)
            .orElseGet(AdminPaymentConfig::new);
        cfg.setId(1L);
        cfg.setRazorpayEnabled(req.razorpayEnabled());
        cfg.setRazorpayMode(req.razorpayMode().trim().toUpperCase());
        cfg.setStripeEnabled(req.stripeEnabled());
        cfg.setStripeMode(req.stripeMode().trim().toUpperCase());
        cfg.setWalletEnabled(req.walletEnabled());
        cfg.setGstAutoCalculation(req.gstAutoCalculation());
        cfg.setDigitalPdfTaxRate(req.digitalPdfTaxRate());
        cfg.setPhysicalPaperbackTaxRate(req.physicalPaperbackTaxRate());
        cfg.setShippingZoneTaxBaseline(req.shippingZoneTaxBaseline().trim());
        cfg.setGuestCheckout(req.guestCheckout());
        cfg.setPromoCouponCodes(req.promoCouponCodes());
        cfg.setExpressOneClickBuy(req.expressOneClickBuy());
        cfg.setDefaultShippingFee(req.defaultShippingFee().trim());
        cfg.setWebhookEndpoint(req.webhookEndpoint().trim());
        cfg.setUpdatedAt(Instant.now());
        paymentConfigRepository.save(cfg);
        return getPaymentConfig();
    }

    @Transactional
    public WebhookLogDto triggerTestWebhook(String gatewayName) {
        ensurePaymentSeeded();
        AdminWebhookLog log = new AdminWebhookLog();
        log.setEventCode("evt_live_" + Long.toHexString(System.currentTimeMillis()).toUpperCase());
        log.setEventType("webhook.health_ping");
        log.setGatewayName(gatewayName != null && !gatewayName.isBlank() ? gatewayName.trim() : "Razorpay");
        log.setVerificationStatus("Verified • 200 OK");
        log.setCreatedAt(Instant.now());
        return toWebhookDto(webhookLogRepository.save(log));
    }

    private List<AdminNotificationDto> buildUrgentNotifications(
        List<BookSubmissionDto> books,
        List<ShortModerationDto> shorts,
        List<CopyrightReportDto> reports
    ) {
        List<AdminNotificationDto> list = new ArrayList<>();
        books.stream()
            .filter(b -> !"APPROVED".equals(b.status()) && !"REJECTED".equals(b.status()))
            .limit(2)
            .forEach(b -> list.add(new AdminNotificationDto(
                "book-" + b.id(),
                "Manuscript awaiting editorial review",
                 b.title() + " by " + b.authorName(),
                "books",
                "gold",
                b.submittedAt()
            )));
        shorts.stream()
            .filter(s -> "FLAGGED".equals(s.status()))
            .limit(2)
            .forEach(s -> list.add(new AdminNotificationDto(
                "short-" + s.id(),
                "Flagged Short Reel requires review",
                s.title() + " (" + (s.flagReason() != null ? s.flagReason() : "Moderation") + ")",
                "videos",
                "crimson",
                s.submittedAt()
            )));
        reports.stream()
            .filter(r -> "HIGH".equals(r.severity()) && !"RESOLVED_CLOSED".equals(r.status()) && !"UPHELD".equals(r.status()))
            .limit(2)
            .forEach(r -> list.add(new AdminNotificationDto(
                "report-" + r.id(),
                "High-priority Copyright Claim " + r.caseCode(),
                r.reportedTitle() + " â€¢ Claimant: " + r.claimantName(),
                "reports",
                "crimson",
                r.filedAt()
            )));
        return list;
    }

    private AdminUserDto toAdminUserDto(User u) {
        List<String> roleNames = u.getRoles().stream().map(Enum::name).sorted().toList();
        String primaryRole = u.getRoles().contains(Role.ADMIN)
            ? "ADMIN"
            : u.getRoles().contains(Role.AUTHOR)
                ? "AUTHOR"
                : "READER";
        int booksRead = (int) progressRepository.findByUserIdOrderByLastReadAtDesc(u.getId()).size();
        int booksPublished = "AUTHOR".equals(primaryRole) ? 2 : 0;
        String summary = "ADMIN".equals(primaryRole)
            ? "Archive Oversight • Active"
            : "AUTHOR".equals(primaryRole)
                ? booksPublished + " published • " + booksRead + " read"
                : booksRead + " books in sanctuary";
        String status = u.getAccountStatus() == AccountStatus.SUSPENDED
            ? "SUSPENDED"
            : u.isEmailVerified()
                ? "VERIFIED"
                : "ACTIVE";

        return new AdminUserDto(
            u.getId(),
            u.getFullName(),
            u.getEmail(),
            primaryRole,
            roleNames,
            status,
            u.isEmailVerified(),
            summary,
            booksRead,
            booksPublished,
            u.getCreatedAt(),
            u.getLastLoginAt()
        );
    }

    private BookSubmissionDto toBookDto(AdminBookSubmission b) {
        return new BookSubmissionDto(
            b.getId(),
            b.getTitle(),
            b.getAuthorName(),
            b.getAuthorEmail(),
            b.getGenreRealm(),
            b.getLanguage(),
            b.getWordCount(),
            b.getStatus(),
            b.getSubmittedAt(),
            b.getCoverGradient(),
            b.getSynopsis(),
            b.getSampleExcerpt(),
            b.getReviewReason()
        );
    }

    private ShortModerationDto toShortDto(AdminShortModeration s) {
        return new ShortModerationDto(
            s.getId(),
            s.getTitle(),
            s.getCaption(),
            s.getUploadedBy(),
            s.getUploaderRole(),
            s.getLinkedBookTitle(),
            s.getMood(),
            s.getDurationLabel(),
            s.getStatus(),
            s.getFlagReason(),
            s.getVideoUrl(),
            s.getSubmittedAt()
        );
    }

    private AdminOrderDto toOrderDto(AdminOrder o) {
        return new AdminOrderDto(
            o.getId(),
            o.getOrderCode(),
            o.getBookTitle(),
            o.getReaderName(),
            o.getReaderEmail(),
            o.getFormatLabel(),
            o.getAmountCents(),
            o.getCurrency(),
            o.getPaymentStatus(),
            o.getFulfillmentStatus(),
            o.getTrackingNumber(),
            o.getOrderedAt()
        );
    }

    private CopyrightReportDto toReportDto(AdminCopyrightReport r) {
        return new CopyrightReportDto(
            r.getId(),
            r.getCaseCode(),
            r.getReportedTitle(),
            r.getClaimantName(),
            r.getClaimType(),
            r.getSeverity(),
            r.getStatus(),
            r.getClaimantExcerpt(),
            r.getReportedExcerpt(),
            r.getResolutionNote(),
            r.getFiledAt()
        );
    }

    private PlatformSettingsDto toSettingsDto(AdminPlatformSettings s) {
        return new PlatformSettingsDto(
            s.getPlatformName(),
            s.getTagline(),
            s.getSupportedLanguages(),
            s.isMaintenanceMode(),
            s.getFreePreviewPages(),
            s.getMaxShortsDurationSeconds(),
            s.isAutoApproveVerifiedAuthors(),
            s.getAuthorRoyaltyPercent(),
            s.getPlatformCommissionPercent(),
            s.getFreePromoVideoTrialCount(),
            s.getCurrencyTaxRule(),
            s.isEnforceAdmin2fa(),
            s.isAiCopyrightScan(),
            s.isAutomatedDispatchEmails()
        );
    }

    private PaymentConfigDto toPaymentConfigDto(AdminPaymentConfig cfg, List<WebhookLogDto> logs) {
        return new PaymentConfigDto(
            cfg.isRazorpayEnabled(),
            cfg.getRazorpayMode(),
            cfg.isStripeEnabled(),
            cfg.getStripeMode(),
            cfg.isWalletEnabled(),
            cfg.isGstAutoCalculation(),
            cfg.getDigitalPdfTaxRate(),
            cfg.getPhysicalPaperbackTaxRate(),
            cfg.getShippingZoneTaxBaseline(),
            cfg.isGuestCheckout(),
            cfg.isPromoCouponCodes(),
            cfg.isExpressOneClickBuy(),
            cfg.getDefaultShippingFee(),
            cfg.getWebhookEndpoint(),
            logs
        );
    }

    private WebhookLogDto toWebhookDto(AdminWebhookLog w) {
        return new WebhookLogDto(
            w.getId(),
            w.getEventCode(),
            w.getEventType(),
            w.getGatewayName(),
            w.getVerificationStatus(),
            w.getCreatedAt()
        );
    }

    private void ensureSeeded() {
        ensureBooksSeeded();
        ensureShortsModerationSeeded();
        ensureOrdersSeeded();
        ensureReportsSeeded();
        if (settingsRepository.count() == 0) {
            settingsRepository.save(new AdminPlatformSettings());
        }
        ensurePaymentSeeded();
    }

    private void ensureBooksSeeded() {
        if (bookSubmissionRepository.count() > 0) return;
        Instant now = Instant.now();
        bookSubmissionRepository.saveAll(List.of(
            buildBook(
                "Shadows of Madurai",
                "Meera Venkat",
                "meera.venkat@wanderlit.com",
                "Historical Mystery",
                "Tamil & English",
                84200,
                "PENDING_REVIEW",
                now.minus(2, ChronoUnit.HOURS),
                "linear-gradient(155deg, #52202A 0%, #141015 100%)",
                "An archivist discovers coded palm-leaf scrolls beneath Madurai's pillared corridors.",
                "\"Between stone lamp-niches, the palm leaves still carried cardamom and secrets centuries old.\""
            ),
            buildBook(
                "The Astral Weaver",
                "Kavya Sundaram",
                "kavya.sundaram@wanderlit.com",
                "Fantasy",
                "English",
                112400,
                "UNDER_INSPECTION",
                now.minus(6, ChronoUnit.HOURS),
                "linear-gradient(155deg, #1B2D48 0%, #0E1829 100%)",
                "Star-looms bind constellations to coastal kingdoms whenever an heir chooses silence.",
                "\"Every comet leaves a silver thread on the spindle; only foolish kings cut it.\""
            ),
            buildBook(
                "Echoes Beyond Orion",
                "Aarav Sen",
                "aarav.sen@wanderlit.com",
                "Cosmic Fantasy",
                "English",
                96500,
                "PENDING_REVIEW",
                now.minus(1, ChronoUnit.DAYS),
                "linear-gradient(155deg, #251B3A 0%, #0D0B12 100%)",
                "Deep-space temple scribes archive human ballads across drifting orbital monasteries.",
                "\"When gravity faltered in Chapel Seven, every open volume rose like golden moths.\""
            ),
            buildBook(
                "The Seventh Platform at Midnight",
                "Julian Thorne",
                "julian.thorne@wanderlit.com",
                "Gothic Horror",
                "English",
                78900,
                "REVIEW_DELAYED",
                now.minus(2, ChronoUnit.DAYS),
                "linear-gradient(155deg, #2D1219 0%, #121113 100%)",
                "An unscheduled midnight express crosses an iron viaduct carrying sealed galleys.",
                "\"Do not show your lantern pass until the whistle echoes twice over the black river.\""
            )
        ));
    }

    private AdminBookSubmission buildBook(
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
        String sampleExcerpt
    ) {
        AdminBookSubmission b = new AdminBookSubmission();
        b.setTitle(title);
        b.setAuthorName(authorName);
        b.setAuthorEmail(authorEmail);
        b.setGenreRealm(genreRealm);
        b.setLanguage(language);
        b.setWordCount(wordCount);
        b.setStatus(status);
        b.setSubmittedAt(submittedAt);
        b.setCoverGradient(coverGradient);
        b.setSynopsis(synopsis);
        b.setSampleExcerpt(sampleExcerpt);
        return b;
    }

    private void ensureShortsModerationSeeded() {
        if (shortModerationRepository.findAll().stream()
            .anyMatch(s -> "Shadows of Madurai — Launch Teaser".equals(s.getTitle()))) {
            return;
        }
        Instant now = Instant.now();
        shortModerationRepository.saveAll(List.of(
            buildShortMod(
                "Shadows of Madurai — Launch Teaser",
                "Forgotten palm-leaf manuscripts awakened by candlelight. #booktok #wanderlit",
                "@AravindK_Author",
                "AUTHOR",
                "Shadows of Madurai",
                "Cozy",
                "0:58 • Cozy",
                "APPROVED",
                null,
                now.minus(3, ChronoUnit.HOURS)
            ),
            buildShortMod(
                "Midnight Clocktower Chapter Hook",
                "Why the thirteenth chime runs backwards in Candlelight Ward.",
                "@JulianThorne",
                "AUTHOR",
                "The Midnight Horologist",
                "Mystery",
                "0:54 • Mystery",
                "FLAGGED",
                "Audio/Copyright Match Check",
                now.minus(5, ChronoUnit.HOURS)
            ),
            buildShortMod(
                "Monsoon Sonnets Recital",
                "Bilingual Tamil & English monsoon verse recital under temple eaves.",
                "@KavyaSundaram",
                "AUTHOR",
                "Monsoon Sonnets of Mylapore",
                "Poetry",
                "0:46 • Poetry",
                "PENDING_REVIEW",
                null,
                now.minus(12, ChronoUnit.HOURS)
            ),
            buildShortMod(
                "Realm Curators Pick: Cosmic Monasteries",
                "Admin editorial spotlight featuring this week's indie worldbuilders.",
                "Master Archivist",
                "ADMIN",
                "Echoes Beyond Orion",
                "Fantasy",
                "0:60 • Fantasy",
                "APPROVED",
                null,
                now.minus(1, ChronoUnit.DAYS)
            )
        ));
    }

    private AdminShortModeration buildShortMod(
        String title,
        String caption,
        String uploadedBy,
        String uploaderRole,
        String linkedBookTitle,
        String mood,
        String durationLabel,
        String status,
        String flagReason,
        Instant submittedAt
    ) {
        AdminShortModeration s = new AdminShortModeration();
        s.setTitle(title);
        s.setCaption(caption);
        s.setUploadedBy(uploadedBy);
        s.setUploaderRole(uploaderRole);
        s.setLinkedBookTitle(linkedBookTitle);
        s.setMood(mood);
        s.setDurationLabel(durationLabel);
        s.setStatus(status);
        s.setFlagReason(flagReason);
        s.setSubmittedAt(submittedAt);
        return s;
    }

    private void ensureOrdersSeeded() {
        if (orderRepository.count() > 0) return;
        Instant now = Instant.now();
        orderRepository.saveAll(List.of(
            buildOrder("WL-ORD-9041", "The Starlight Cartographer", "Vishweshwari R.", "vish@wanderlit.com", "Bundle (Print + PDF)", 129900, "PAID", "DISPATCHED", "BLUEDART-8834921", now.minus(2, ChronoUnit.HOURS)),
            buildOrder("WL-ORD-9040", "Shadows of Madurai", "Karthik Subramanian", "karthik.s@reader.in", "Paperback", 59900, "PAID", "PENDING_DISPATCH", null, now.minus(7, ChronoUnit.HOURS)),
            buildOrder("WL-ORD-9039", "Monsoon Sonnets of Mylapore", "Ananya Rao", "ananya.rao@mail.com", "PDF", 29900, "PAID", "DIGITAL_READY", "DIGITAL-INSTANT", now.minus(1, ChronoUnit.DAYS)),
            buildOrder("WL-ORD-9038", "Chronicles of the Lotus Loom", "Rohan Deshmukh", "rohan.d@mail.com", "Paperback", 64900, "PAID", "DELIVERED", "DELHIVERY-512093", now.minus(3, ChronoUnit.DAYS)),
            buildOrder("WL-ORD-9037", "The Seventh Platform at Midnight", "Priya Nair", "priya.n@mail.com", "PDF", 34900, "REFUNDED", "CANCELLED", null, now.minus(5, ChronoUnit.DAYS))
        ));
    }

    private AdminOrder buildOrder(
        String orderCode,
        String bookTitle,
        String readerName,
        String readerEmail,
        String formatLabel,
        long amountCents,
        String paymentStatus,
        String fulfillmentStatus,
        String trackingNumber,
        Instant orderedAt
    ) {
        AdminOrder o = new AdminOrder();
        o.setOrderCode(orderCode);
        o.setBookTitle(bookTitle);
        o.setReaderName(readerName);
        o.setReaderEmail(readerEmail);
        o.setFormatLabel(formatLabel);
        o.setAmountCents(amountCents);
        o.setCurrency("INR");
        o.setPaymentStatus(paymentStatus);
        o.setFulfillmentStatus(fulfillmentStatus);
        o.setTrackingNumber(trackingNumber);
        o.setOrderedAt(orderedAt);
        return o;
    }

    private void ensureReportsSeeded() {
        if (reportRepository.count() > 0) return;
        Instant now = Instant.now();
        reportRepository.saveAll(List.of(
            buildReport(
                "DMCA-2026-104",
                "Whispering Temple Vaults",
                "Madras Literary Press",
                "COPYRIGHT_CLAIM",
                "HIGH",
                "UNDER_REVIEW",
                "\"Beside the granite colonnade, twelve oil wicks mirrored the winter solstice alignment.\"",
                "\"Beneath the stone pillars, twelve brass lamps traced the solstice shadow.\"",
                now.minus(4, ChronoUnit.HOURS)
            ),
            buildReport(
                "MOD-2026-089",
                "Crimson Lantern Alley",
                "Reader Community Flag",
                "CONTENT_REPORT",
                "MEDIUM",
                "INVESTIGATING",
                "Reported unlabelled mature chapter transition in Episode 4.",
                "Author notes indicate historical crime depiction; content advisory tag recommended.",
                now.minus(1, ChronoUnit.DAYS)
            ),
            buildReport(
                "PLAG-2026-061",
                "Silver Monsoon Letters",
                "K. Rangarajan",
                "PLAGIARISM",
                "LOW",
                "RESOLVED_CLOSED",
                "Suspected overlap with 2021 anthology preface.",
                "Verified independent manuscript draft timestamps predating anthology release.",
                now.minus(4, ChronoUnit.DAYS)
            )
        ));
    }

    private AdminCopyrightReport buildReport(
        String caseCode,
        String reportedTitle,
        String claimantName,
        String claimType,
        String severity,
        String status,
        String claimantExcerpt,
        String reportedExcerpt,
        Instant filedAt
    ) {
        AdminCopyrightReport r = new AdminCopyrightReport();
        r.setCaseCode(caseCode);
        r.setReportedTitle(reportedTitle);
        r.setClaimantName(claimantName);
        r.setClaimType(claimType);
        r.setSeverity(severity);
        r.setStatus(status);
        r.setClaimantExcerpt(claimantExcerpt);
        r.setReportedExcerpt(reportedExcerpt);
        r.setFiledAt(filedAt);
        return r;
    }

    private void ensurePaymentSeeded() {
        if (paymentConfigRepository.count() == 0) {
            paymentConfigRepository.save(new AdminPaymentConfig());
        }
        if (webhookLogRepository.count() == 0) {
            Instant now = Instant.now();
            webhookLogRepository.saveAll(List.of(
                buildWebhook("evt_94A21C", "payment.captured", "Razorpay", "Verified • 200 OK", now.minus(15, ChronoUnit.MINUTES)),
                buildWebhook("evt_88F10B", "charge.succeeded", "Stripe", "Verified • 200 OK", now.minus(42, ChronoUnit.MINUTES)),
                buildWebhook("evt_71D09E", "order.created", "Razorpay", "Handled • 200 OK", now.minus(2, ChronoUnit.HOURS)),
                buildWebhook("evt_60C04A", "payment.failed", "Stripe", "Handled • 200 OK", now.minus(5, ChronoUnit.HOURS))
            ));
        }
    }

    private AdminWebhookLog buildWebhook(
        String eventCode,
        String eventType,
        String gatewayName,
        String verificationStatus,
        Instant createdAt
    ) {
        AdminWebhookLog w = new AdminWebhookLog();
        w.setEventCode(eventCode);
        w.setEventType(eventType);
        w.setGatewayName(gatewayName);
        w.setVerificationStatus(verificationStatus);
        w.setCreatedAt(createdAt);
        return w;
    }
}
