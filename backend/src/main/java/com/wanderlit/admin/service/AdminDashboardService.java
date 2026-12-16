package com.wanderlit.admin.service;

import com.wanderlit.admin.dto.AdminDtos.AdminDashboardResponse;
import com.wanderlit.admin.dto.AdminDtos.AdminManuscriptDto;
import com.wanderlit.admin.dto.AdminDtos.AdminProfileDto;
import com.wanderlit.admin.dto.AdminDtos.AdminPromotionDto;
import com.wanderlit.admin.dto.AdminDtos.AdminPromotionRequestDto;
import com.wanderlit.admin.dto.AdminDtos.AdminReaderReviewDto;
import com.wanderlit.admin.dto.AdminDtos.CreateManuscriptRequest;
import com.wanderlit.admin.dto.AdminDtos.CreatePromotionHelpRequest;
import com.wanderlit.admin.dto.AdminDtos.CreatePromotionRequest;
import com.wanderlit.admin.dto.AdminDtos.KpiOverviewDto;
import com.wanderlit.admin.dto.AdminDtos.PendingAuthorRequestDto;
import com.wanderlit.admin.dto.AdminDtos.PerformanceOverviewDto;
import com.wanderlit.admin.dto.AdminDtos.UpdateManuscriptRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdateManuscriptStatusRequest;
import com.wanderlit.admin.dto.AdminDtos.UploadManuscriptRequest;
import com.wanderlit.admin.model.AdminManuscript;
import com.wanderlit.admin.model.AdminPromotion;
import com.wanderlit.admin.model.AdminPromotionRequest;
import com.wanderlit.admin.model.AdminReaderReview;
import com.wanderlit.admin.model.AdminShortModeration;
import com.wanderlit.admin.repository.AdminManuscriptRepository;
import com.wanderlit.admin.repository.AdminPromotionRepository;
import com.wanderlit.admin.repository.AdminPromotionRequestRepository;
import com.wanderlit.admin.repository.AdminReaderReviewRepository;
import com.wanderlit.admin.repository.AdminShortModerationRepository;
import com.wanderlit.auth.exception.AuthException;
import com.wanderlit.auth.model.AuthorRequestStatus;
import com.wanderlit.auth.model.Role;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.AuthorRequestRepository;
import com.wanderlit.auth.repository.UserRepository;
import com.wanderlit.reader.dto.ReaderDtos.ReaderNotificationDto;
import com.wanderlit.reader.model.ReaderAuthor;
import com.wanderlit.reader.model.ReaderBook;
import com.wanderlit.reader.model.ReaderNotification;
import com.wanderlit.reader.model.ReaderShort;
import com.wanderlit.reader.repository.ReaderAuthorRepository;
import com.wanderlit.reader.repository.ReaderBookRepository;
import com.wanderlit.reader.repository.ReaderNotificationRepository;
import com.wanderlit.reader.repository.ReaderShortRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;
import java.util.Set;

@Service
public class AdminDashboardService {

    private static final Set<String> VALID_STAGES = Set.of(
        "DRAFT",
        "EDITING",
        "UNDER_REVIEW",
        "IN_PRODUCTION",
        "PRE_ORDER",
        "PUBLISHED"
    );

    private static final List<String> COVER_GRADIENTS = List.of(
        "linear-gradient(155deg, #3D101C 0%, #141015 100%)",
        "linear-gradient(155deg, #1F2942 0%, #0E1320 100%)",
        "linear-gradient(155deg, #4B3312 0%, #1B1308 100%)",
        "linear-gradient(155deg, #271E3E 0%, #120E1D 100%)",
        "linear-gradient(155deg, #1E382C 0%, #0D1914 100%)"
    );

    private final AdminManuscriptRepository manuscriptRepository;
    private final AdminReaderReviewRepository reviewRepository;
    private final AdminPromotionRepository promotionRepository;
    private final AdminPromotionRequestRepository promotionRequestRepository;
    private final AuthorRequestRepository authorRequestRepository;
    private final ReaderNotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final ReaderShortRepository readerShortRepository;
    private final ReaderAuthorRepository readerAuthorRepository;
    private final ReaderBookRepository readerBookRepository;
    private final AdminShortModerationRepository shortModerationRepository;

    public AdminDashboardService(
        AdminManuscriptRepository manuscriptRepository,
        AdminReaderReviewRepository reviewRepository,
        AdminPromotionRepository promotionRepository,
        AdminPromotionRequestRepository promotionRequestRepository,
        AuthorRequestRepository authorRequestRepository,
        ReaderNotificationRepository notificationRepository,
        UserRepository userRepository,
        ReaderShortRepository readerShortRepository,
        ReaderAuthorRepository readerAuthorRepository,
        ReaderBookRepository readerBookRepository,
        AdminShortModerationRepository shortModerationRepository
    ) {
        this.manuscriptRepository = manuscriptRepository;
        this.reviewRepository = reviewRepository;
        this.promotionRepository = promotionRepository;
        this.promotionRequestRepository = promotionRequestRepository;
        this.authorRequestRepository = authorRequestRepository;
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.readerShortRepository = readerShortRepository;
        this.readerAuthorRepository = readerAuthorRepository;
        this.readerBookRepository = readerBookRepository;
        this.shortModerationRepository = shortModerationRepository;
    }

    @Transactional
    public AdminDashboardResponse getDashboard(Long adminUserId) {
        User admin = userRepository.findById(adminUserId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Administrator account not found."));

        ensureSeedEditorialData(admin);
        ensureAdminNotifications(admin);

        List<AdminManuscript> allManuscripts = manuscriptRepository.findAllByOrderByUpdatedAtDesc();
        List<AdminReaderReview> allReviews = reviewRepository.findAllByOrderByPinnedDescCreatedAtDesc();
        List<AdminPromotion> allPromotions = promotionRepository.findAllByOrderByCreatedAtDesc();
        List<AdminPromotionRequest> allPromoRequests = promotionRequestRepository.findAllByOrderByCreatedAtDesc();
        List<ReaderNotification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(adminUserId);

        List<AdminManuscriptDto> draftPipeline = allManuscripts.stream()
            .filter(m -> "DRAFT".equalsIgnoreCase(m.getStage()))
            .map(this::toManuscriptDto)
            .toList();

        List<AdminManuscriptDto> activeManuscripts = allManuscripts.stream()
            .filter(m -> "UNDER_REVIEW".equalsIgnoreCase(m.getStage()) || "EDITING".equalsIgnoreCase(m.getStage()))
            .map(this::toManuscriptDto)
            .toList();

        List<AdminManuscriptDto> catalogBookshelf = allManuscripts.stream()
            .filter(m -> Set.of("PUBLISHED", "PRE_ORDER", "IN_PRODUCTION", "DRAFT").contains(m.getStage().toUpperCase(Locale.ROOT)))
            .map(this::toManuscriptDto)
            .toList();

        int publishedCount = (int) allManuscripts.stream()
            .filter(m -> "PUBLISHED".equalsIgnoreCase(m.getStage()))
            .count();

        long totalViews = allManuscripts.stream()
            .mapToLong(AdminManuscript::getMonthlyViews)
            .sum();

        double totalRoyalties = allManuscripts.stream()
            .mapToDouble(AdminManuscript::getRoyaltiesAmount)
            .sum();

        double avgRating = allManuscripts.stream()
            .filter(m -> m.getRating() > 0)
            .mapToDouble(AdminManuscript::getRating)
            .average()
            .orElse(4.8);
        double roundedAvgRating = Math.round(avgRating * 10.0) / 10.0;

        int positiveReviews = (int) allReviews.stream().filter(r -> r.getRating() >= 4).count();
        int sentimentPercent = allReviews.isEmpty() ? 96 : Math.round((positiveReviews * 100.0f) / allReviews.size());

        boolean isAdmin = admin.getRoles().contains(Role.ADMIN);

        List<PendingAuthorRequestDto> pendingAuthorRequests = isAdmin
            ? authorRequestRepository
                .findByStatusOrderByCreatedAtAsc(AuthorRequestStatus.PENDING)
                .stream()
                .map(req -> new PendingAuthorRequestDto(
                    req.getId(),
                    req.getUser().getId(),
                    req.getUser().getEmail(),
                    req.getPenName() != null ? req.getPenName() : req.getUser().getFullName(),
                    req.getStatus().name(),
                    req.getCreatedAt()
                ))
                .toList()
            : List.of();

        return new AdminDashboardResponse(
            new AdminProfileDto(
                admin.getFullName(),
                admin.getEmail(),
                isAdmin ? "Chief Realm Archivist" : "Independent Author",
                isAdmin ? "ARCH-IV · CLEARANCE" : "AUTHOR · STUDIO",
                admin.getThemePreference()
            ),
            new PerformanceOverviewDto(
                allManuscripts.size(),
                totalViews,
                Math.round(totalRoyalties * 100.0) / 100.0,
                roundedAvgRating
            ),
            draftPipeline,
            activeManuscripts,
            catalogBookshelf,
            allReviews.stream().map(this::toReviewDto).toList(),
            new KpiOverviewDto(
                publishedCount,
                Math.max(18420L, totalViews / 2),
                "42 min",
                Math.round(totalRoyalties * 100.0) / 100.0,
                sentimentPercent >= 90 ? "Overwhelmingly Glowing" : "Warmly Received",
                sentimentPercent
            ),
            allPromotions.stream().map(this::toPromotionDto).toList(),
            allPromoRequests.stream().map(this::toPromotionRequestDto).toList(),
            pendingAuthorRequests,
            notifications.stream()
                .map(n -> new ReaderNotificationDto(
                    n.getId(),
                    n.getTitle(),
                    n.getMessage(),
                    n.getNotificationType(),
                    n.isRead(),
                    n.getCreatedAt()
                ))
                .toList()
        );
    }

    @Transactional
    public AdminManuscriptDto createManuscript(Long userId, CreateManuscriptRequest req) {
        User admin = userRepository.findById(userId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Administrator account not found."));

        String stage = normalizeStage(req.stage(), "DRAFT");
        String content = req.content() != null && !req.content().isBlank()
            ? req.content().trim()
            : req.synopsis().trim();
        int chapters = req.totalChapters() != null ? req.totalChapters() : 12;
        int words = countWords(content);

        AdminManuscript manuscript = new AdminManuscript();
        manuscript.setOwnerUserId(userId);
        manuscript.setTitle(req.title().trim());
        manuscript.setAuthorName(req.authorName() != null && !req.authorName().isBlank()
            ? req.authorName().trim()
            : admin.getFullName());
        manuscript.setGenre(req.genre().trim());
        manuscript.setStage(stage);
        manuscript.setTotalChapters(chapters);
        manuscript.setCurrentChapter(1);
        manuscript.setWordCount(Math.max(words, 120));
        manuscript.setProgressPercent(Math.max(8, Math.round((1.0f / chapters) * 100)));
        manuscript.setSynopsis(req.synopsis().trim());
        manuscript.setContent(content);
        manuscript.setRating(4.8);
        manuscript.setMonthlyViews(0);
        manuscript.setRoyaltiesAmount(0.0);
        manuscript.setCoverGradient(COVER_GRADIENTS.get((int) (manuscriptRepository.count() % COVER_GRADIENTS.size())));
        manuscript.setEditorialNotes("Initialized inside WANDERLIT Publishing Studio.");

        return toManuscriptDto(manuscriptRepository.save(manuscript));
    }

    @Transactional
    public AdminManuscriptDto uploadManuscript(Long userId, UploadManuscriptRequest req) {
        User admin = userRepository.findById(userId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Administrator account not found."));

        String stage = normalizeStage(req.stage(), "UNDER_REVIEW");
        String content = req.content() != null && !req.content().isBlank()
            ? req.content().trim()
            : req.synopsis().trim();
        int chapters = req.totalChapters() != null ? req.totalChapters() : 16;
        int words = req.wordCount() != null && req.wordCount() > 0 ? req.wordCount() : Math.max(countWords(content), 2400);

        AdminManuscript manuscript = new AdminManuscript();
        manuscript.setOwnerUserId(userId);
        manuscript.setTitle(req.title().trim());
        manuscript.setAuthorName(req.authorName() != null && !req.authorName().isBlank()
            ? req.authorName().trim()
            : admin.getFullName());
        manuscript.setGenre(req.genre().trim());
        manuscript.setStage(stage);
        manuscript.setFileName(req.fileName().trim());
        manuscript.setTotalChapters(chapters);
        manuscript.setCurrentChapter("UNDER_REVIEW".equals(stage) ? chapters : Math.max(1, chapters / 2));
        manuscript.setWordCount(words);
        manuscript.setProgressPercent("UNDER_REVIEW".equals(stage) ? 92 : 65);
        manuscript.setSynopsis(req.synopsis().trim());
        manuscript.setContent(content);
        manuscript.setRating(4.9);
        manuscript.setMonthlyViews(420);
        manuscript.setRoyaltiesAmount(0.0);
        manuscript.setCoverGradient(COVER_GRADIENTS.get((int) (manuscriptRepository.count() % COVER_GRADIENTS.size())));
        manuscript.setEditorialNotes("Uploaded file: " + req.fileName().trim());

        return toManuscriptDto(manuscriptRepository.save(manuscript));
    }

    @Transactional
    public AdminManuscriptDto updateManuscript(Long id, UpdateManuscriptRequest req) {
        AdminManuscript m = manuscriptRepository.findById(id)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "MANUSCRIPT_NOT_FOUND", "Manuscript not found."));

        if (req.title() != null && !req.title().isBlank()) m.setTitle(req.title().trim());
        if (req.genre() != null && !req.genre().isBlank()) m.setGenre(req.genre().trim());
        if (req.synopsis() != null && !req.synopsis().isBlank()) m.setSynopsis(req.synopsis().trim());
        if (req.content() != null && !req.content().isBlank()) {
            m.setContent(req.content().trim());
            if (req.wordCount() == null) {
                m.setWordCount(Math.max(m.getWordCount(), countWords(req.content())));
            }
        }
        if (req.wordCount() != null) m.setWordCount(req.wordCount());
        if (req.totalChapters() != null) m.setTotalChapters(req.totalChapters());
        if (req.currentChapter() != null) {
            int bounded = Math.min(req.currentChapter(), m.getTotalChapters());
            m.setCurrentChapter(Math.max(1, bounded));
        }
        m.setProgressPercent(Math.min(100, Math.round((m.getCurrentChapter() * 100.0f) / Math.max(1, m.getTotalChapters()))));
        if (req.stage() != null && !req.stage().isBlank()) {
            m.setStage(normalizeStage(req.stage(), m.getStage()));
        }
        if (req.editorialNotes() != null) m.setEditorialNotes(req.editorialNotes().trim());

        return toManuscriptDto(manuscriptRepository.save(m));
    }

    @Transactional
    public AdminManuscriptDto updateManuscriptStatus(Long id, UpdateManuscriptStatusRequest req) {
        AdminManuscript m = manuscriptRepository.findById(id)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "MANUSCRIPT_NOT_FOUND", "Manuscript not found."));

        String nextStage = normalizeStage(req.stage(), m.getStage());
        m.setStage(nextStage);
        if ("PUBLISHED".equals(nextStage) || "PRE_ORDER".equals(nextStage)) {
            m.setProgressPercent(100);
            m.setCurrentChapter(m.getTotalChapters());
            if (m.getMonthlyViews() == 0) {
                m.setMonthlyViews(1250);
            }
        }
        if (req.editorialNotes() != null && !req.editorialNotes().isBlank()) {
            m.setEditorialNotes(req.editorialNotes().trim());
        }
        if (req.highlightBadge() != null) {
            m.setHighlightBadge(req.highlightBadge().isBlank() ? null : req.highlightBadge().trim());
        }

        return toManuscriptDto(manuscriptRepository.save(m));
    }

    @Transactional
    public AdminReaderReviewDto togglePinReview(Long reviewId) {
        AdminReaderReview review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "REVIEW_NOT_FOUND", "Reader review not found."));
        review.setPinned(!review.isPinned());
        return toReviewDto(reviewRepository.save(review));
    }

    @Transactional
    public AdminPromotionDto createPromotion(Long userId, CreatePromotionRequest req) {
        User uploader = userRepository.findById(userId)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "USER_NOT_FOUND", "Account not found."));

        boolean isAdmin = uploader.getRoles().contains(Role.ADMIN);
        String mediaType = req.mediaType().trim().toUpperCase(Locale.ROOT);
        boolean isVideo = "VIDEO".equals(mediaType);

        AdminPromotion promo = new AdminPromotion();
        promo.setCreatedByUserId(userId);
        promo.setBookTitle(req.bookTitle().trim());
        promo.setMediaType(mediaType);
        promo.setFileName(req.fileName().trim());
        promo.setFileSizeLabel(req.fileSizeLabel() != null && !req.fileSizeLabel().isBlank()
            ? req.fileSizeLabel().trim()
            : "Studio Asset");
        promo.setCaption(req.caption() != null ? req.caption().trim() : "");
        promo.setVideoUrl(req.videoUrl() != null && !req.videoUrl().isBlank() ? req.videoUrl().trim() : null);
        promo.setStatus(isVideo && !isAdmin ? "PENDING_REVIEW" : "ACTIVE");

        final AdminPromotion persistedPromo = promotionRepository.save(promo);
        AdminPromotion resultPromo = persistedPromo;

        if (isVideo) {
            ReaderAuthor author = readerAuthorRepository.findAll().stream()
                .filter(a -> a.getName().equalsIgnoreCase(uploader.getFullName()))
                .findFirst()
                .orElseGet(() -> readerAuthorRepository.findAll().stream().findFirst().orElseGet(() -> {
                    ReaderAuthor created = new ReaderAuthor();
                    created.setName(uploader.getFullName());
                    created.setRealmSpecialty("Independent Author");
                    created.setBio("WANDERLIT guild storyteller.");
                    created.setAvatarInitials(uploader.getFullName().substring(0, Math.min(2, uploader.getFullName().length())).toUpperCase(Locale.ROOT));
                    created.setAccentColor("#E5C158");
                    created.setBaseFollowers(120);
                    return readerAuthorRepository.save(created);
                }));

            List<ReaderBook> books = readerBookRepository.findAll();
            ReaderBook matchedBook = books.stream()
                .filter(b -> b.getTitle().equalsIgnoreCase(persistedPromo.getBookTitle()))
                .findFirst()
                .orElse(books.isEmpty() ? null : books.get(0));

            String worldSlug = req.worldSlug() != null && !req.worldSlug().isBlank()
                ? req.worldSlug().trim().toLowerCase(Locale.ROOT)
                : "fantasy";
            String moods = req.moods() != null && !req.moods().isBlank()
                ? req.moods().trim()
                : "Fantasy,Cozy";
            String primaryMood = java.util.Arrays.stream(moods.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .findFirst()
                .orElse("Fantasy");
            String moderationStatus = isAdmin ? "APPROVED" : "PENDING_REVIEW";
            String handle = "@" + uploader.getFullName().replaceAll("\\s+", "") + "_WANDERLIT";

            ReaderShort shortReel = new ReaderShort();
            shortReel.setTitle(persistedPromo.getBookTitle());
            shortReel.setBook(matchedBook);
            shortReel.setAuthor(author);
            shortReel.setAuthorHandle(handle);
            shortReel.setUploaderRole(isAdmin ? "ADMIN" : "AUTHOR");
            shortReel.setWorldSlug(worldSlug);
            shortReel.setMoods(moods);
            shortReel.setCaption(
                persistedPromo.getCaption() != null && !persistedPromo.getCaption().isBlank()
                    ? persistedPromo.getCaption()
                    : "60-second promotional trailer for " + persistedPromo.getBookTitle()
            );
            shortReel.setHashtags("#booktok #wanderlit");
            shortReel.setRating(4.9);
            shortReel.setFormats("Read Online • PDF");
            shortReel.setDurationSeconds(60);
            shortReel.setBaseLikes(1);
            shortReel.setSceneTheme("candlelit_scroll");
            shortReel.setAudioKey("quiet_library");
            shortReel.setVideoUrl(persistedPromo.getVideoUrl());
            shortReel.setModerationStatus(moderationStatus);
            shortReel.setCreatedByUserId(userId);
            shortReel.setCreatedAt(Instant.now());
            ReaderShort savedShort = readerShortRepository.save(shortReel);

            persistedPromo.setReaderShortId(savedShort.getId());
            resultPromo = promotionRepository.save(persistedPromo);

            AdminShortModeration mod = new AdminShortModeration();
            mod.setTitle(savedShort.getTitle());
            mod.setCaption(savedShort.getCaption());
            mod.setUploadedBy(handle);
            mod.setUploaderRole(savedShort.getUploaderRole());
            mod.setLinkedBookTitle(resultPromo.getBookTitle());
            mod.setMood(primaryMood);
            mod.setDurationLabel("0:60 • " + primaryMood);
            mod.setStatus(moderationStatus);
            mod.setVideoUrl(resultPromo.getVideoUrl());
            mod.setReaderShortId(savedShort.getId());
            mod.setPromotionId(resultPromo.getId());
            mod.setSubmittedAt(Instant.now());
            shortModerationRepository.save(mod);
        }

        return toPromotionDto(resultPromo);
    }

    @Transactional
    public AdminPromotionRequestDto createPromotionHelpRequest(Long userId, CreatePromotionHelpRequest req) {
        AdminPromotionRequest promoReq = new AdminPromotionRequest();
        promoReq.setCreatedByUserId(userId);
        promoReq.setBookTitle(req.bookTitle().trim());
        promoReq.setPaymentOption(req.paymentOption().trim());
        promoReq.setFreeTrialApplied(req.freeTrialApplied() == null || req.freeTrialApplied());
        promoReq.setNotes(req.notes() != null ? req.notes().trim() : "");
        promoReq.setStatus("REQUESTED");
        return toPromotionRequestDto(promotionRequestRepository.save(promoReq));
    }

    private void ensureSeedEditorialData(User admin) {
        if (manuscriptRepository.count() > 0) {
            return;
        }

        Instant now = Instant.now();

        AdminManuscript d1 = createSeedManuscript(
            admin.getId(),
            "Lanterns Over Kaveri",
            "Kavya Sundaram",
            "Mythic Fantasy",
            "DRAFT",
            42850,
            12,
            18,
            67,
            "A cartographer's apprentice traces sunken Sangam bells that only ring beneath monsoon eclipses.",
            "Chapter XII: The river held its breath between temple steps while copper lanterns drifted past the reeds...",
            null,
            null,
            4.8,
            1420,
            620.50,
            COVER_GRADIENTS.get(0),
            "Chapter 12 pacing tightened; ready for beta scene polish.",
            now.minus(2, ChronoUnit.HOURS)
        );

        createSeedManuscript(
            admin.getId(),
            "The Brass Horologist's Debt",
            "Julian Thorne",
            "Gaslamp Mystery",
            "DRAFT",
            28400,
            8,
            16,
            50,
            "Every timepiece in St. Jude's Square loses seven minutes whenever a sealed letter changes hands.",
            "Chapter VIII: The mainspring clicked thrice in the dark, and the ledger page turned by itself...",
            null,
            null,
            4.7,
            890,
            340.00,
            COVER_GRADIENTS.get(1),
            "Needs forensic clockwork diagram check in Act II.",
            now.minus(1, ChronoUnit.DAYS)
        );

        createSeedManuscript(
            admin.getId(),
            "Silk & Monsoon Epistles",
            "Meera Venkat",
            "Historical Romance",
            "DRAFT",
            19600,
            5,
            14,
            36,
            "Two archival translators correspond across Malabar ports through marginalia in century-old folios.",
            "Chapter V: Inside the cedar chest lay three folded letters scented with cardamom and rain...",
            null,
            null,
            4.9,
            640,
            210.00,
            COVER_GRADIENTS.get(2),
            "Expanding the Pondicherry correspondence arc.",
            now.minus(3, ChronoUnit.DAYS)
        );

        AdminManuscript a1 = createSeedManuscript(
            admin.getId(),
            "Shadows of Madurai",
            "Aarav Sen",
            "Dark Fantasy",
            "UNDER_REVIEW",
            76400,
            22,
            22,
            100,
            "An exiled temple astronomer decodes eclipse prophecies carved into forgotten pillar reliefs.",
            "Final proof submitted for Archivist seal and typography verification.",
            "shadows-of-madurai-final.docx",
            "Trending",
            4.9,
            18900,
            4280.75,
            COVER_GRADIENTS.get(0),
            "Awaiting final Archivist sign-off for Solstice release.",
            now.minus(5, ChronoUnit.HOURS)
        );

        createSeedManuscript(
            admin.getId(),
            "Cipher of the Obsidian Vault",
            "Eleanor Vance",
            "Horror",
            "EDITING",
            64120,
            18,
            20,
            90,
            "A rare-book conservator discovers an encrypted cipher hidden beneath gold-leaf endpapers.",
            "Line-editing Chapters 17-19 for tension and cadence.",
            "obsidian-vault-ed2.pdf",
            null,
            4.8,
            9640,
            1950.25,
            COVER_GRADIENTS.get(3),
            "Copy-edit pass 2 in progress with senior desk editor.",
            now.minus(9, ChronoUnit.HOURS)
        );

        AdminManuscript p1 = createSeedManuscript(
            admin.getId(),
            "The Starlight Cartographer",
            "Kavya Sundaram",
            "Fantasy",
            "PUBLISHED",
            94200,
            24,
            24,
            100,
            "Mapping constellations that only appear above libraries built before the Iron Age.",
            "Published Collector & Digital Edition.",
            "starlight-cartographer-master.pdf",
            "Best Seller",
            4.9,
            48200,
            14680.40,
            COVER_GRADIENTS.get(2),
            "Frontlist flagship title — featured in Sanctuary Spotlight.",
            now.minus(4, ChronoUnit.DAYS)
        );

        AdminManuscript p2 = createSeedManuscript(
            admin.getId(),
            "Velvet Nocturne at Pier Nine",
            "Julian Thorne",
            "Mystery",
            "PUBLISHED",
            81500,
            20,
            20,
            100,
            "Fog rolls off Victoria Pier as an inspector reconstructs a vanishing night train.",
            "Published Mystery Guild Selection.",
            "velvet-nocturne-master.pdf",
            "4.9 ★ Rating",
            4.9,
            31750,
            9840.90,
            COVER_GRADIENTS.get(1),
            "Consistent top-3 reader retention across chapters.",
            now.minus(6, ChronoUnit.DAYS)
        );

        createSeedManuscript(
            admin.getId(),
            "Hymns of the Silver Monsoon",
            "Meera Venkat",
            "Poetry",
            "PRE_ORDER",
            34800,
            14,
            14,
            100,
            "Bilingual Tamil and English verses bound in midnight cloth and champagne foil.",
            "Pre-order edition queued for next Friday launch.",
            "silver-monsoon-galley.pdf",
            "Trending",
            4.8,
            14300,
            3920.00,
            COVER_GRADIENTS.get(4),
            "Pre-order reservations open with audio reading bonus.",
            now.minus(2, ChronoUnit.DAYS)
        );

        createSeedManuscript(
            admin.getId(),
            "Crown of Ivory Ash",
            "Raghavendra Rao",
            "Epic Lore",
            "IN_PRODUCTION",
            102300,
            28,
            28,
            100,
            "Chronicles of five coastal dynasties bound by an oath carved in starlit ivory.",
            "Typesetting and gold-foil cover plates in production.",
            "crown-ivory-ash-plates.pdf",
            null,
            4.8,
            7400,
            1120.00,
            COVER_GRADIENTS.get(3),
            "Print plates and audiobook mastering scheduled.",
            now.minus(3, ChronoUnit.DAYS)
        );

        createSeedManuscript(
            admin.getId(),
            "Letters Across the Bay",
            "Meera Venkat",
            "Romance",
            "PUBLISHED",
            68500,
            18,
            18,
            100,
            "Two bookbinders separated by ocean voyages keep their promise through secret marginalia stitched into the spine.",
            "Collector hardcover and digital bilingual edition available across realms.",
            "letters-across-bay-final.pdf",
            "4.9 ★ Rating",
            4.9,
            24600,
            7420.50,
            COVER_GRADIENTS.get(0),
            "Featured across Romance & Literary Epistles shelves.",
            now.minus(5, ChronoUnit.DAYS)
        );

        createSeedManuscript(
            admin.getId(),
            "The Seventh Platform at Midnight",
            "Julian Thorne",
            "Horror",
            "PRE_ORDER",
            78900,
            20,
            20,
            100,
            "A night archivist boards an unscheduled express train carrying sealed manuscripts that rewrite tomorrow's headlines.",
            "Final galley locked for midnight launch reservation.",
            "seventh-platform-galley.pdf",
            "Trending",
            4.8,
            15900,
            4680.00,
            COVER_GRADIENTS.get(1),
            "Audio teaser scheduled for WANDERLIT Shorts carousel.",
            now.minus(7, ChronoUnit.DAYS)
        );

        // Seed reader reviews and promotion assets linked to the seeded manuscripts
        if (reviewRepository.count() == 0) {
            reviewRepository.saveAll(List.of(
                createReview(p1.getId(), "The Starlight Cartographer", "Ananya Krishnan", "Guild Patron", 5,
                    "Every page feels dipped in candlelight and sea salt. I finished three chapters past midnight without noticing time.", true, now.minus(4, ChronoUnit.HOURS)),
                createReview(p2.getId(), "Velvet Nocturne at Pier Nine", "Siddharth Nair", "Verified Reader", 5,
                    "The gaslamp pacing and puzzle box ending are unmatched. Best mystery drop on WANDERLIT this season.", true, now.minus(12, ChronoUnit.HOURS)),
                createReview(a1.getId(), "Shadows of Madurai", "Lakshmi Narayanan", "Early Reviewer", 5,
                    "The Tamil architectural imagery glows off the screen. The glossary and chapter transitions are seamless.", false, now.minus(1, ChronoUnit.DAYS)),
                createReview(p1.getId(), "The Starlight Cartographer", "Clara Ashford", "Archivist Circle", 5,
                    "Bought the hardcover after reading the 10-page preview. The atmospheric prose lingers for days.", false, now.minus(2, ChronoUnit.DAYS)),
                createReview(d1.getId(), "Lanterns Over Kaveri", "Devraj Menon", "Beta Reader", 4,
                    "Chapter XII had me holding my breath—cannot wait for the full release on the catalog shelf.", false, now.minus(3, ChronoUnit.DAYS))
            ));
        }

        if (promotionRepository.count() == 0) {
            AdminPromotion promo1 = new AdminPromotion();
            promo1.setCreatedByUserId(admin.getId());
            promo1.setBookTitle("The Starlight Cartographer");
            promo1.setMediaType("VIDEO");
            promo1.setFileName("starlight-reel-60s.mp4");
            promo1.setFileSizeLabel("18.4 MB");
            promo1.setCaption("60-second atmospheric trailer for WANDERLIT Shorts spotlight.");
            promo1.setStatus("ACTIVE");

            AdminPromotion promo2 = new AdminPromotion();
            promo2.setCreatedByUserId(admin.getId());
            promo2.setBookTitle("Hymns of the Silver Monsoon");
            promo2.setMediaType("POSTER");
            promo2.setFileName("monsoon-gold-foil-poster.png");
            promo2.setFileSizeLabel("4.2 MB");
            promo2.setCaption("Pre-order showcase banner for World Library Rack.");
            promo2.setStatus("ACTIVE");

            promotionRepository.saveAll(List.of(promo1, promo2));
        }
    }

    private AdminManuscript createSeedManuscript(
        Long ownerUserId,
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
        Instant timestamp
    ) {
        AdminManuscript m = new AdminManuscript();
        m.setOwnerUserId(ownerUserId);
        m.setTitle(title);
        m.setAuthorName(authorName);
        m.setGenre(genre);
        m.setStage(stage);
        m.setWordCount(wordCount);
        m.setCurrentChapter(currentChapter);
        m.setTotalChapters(totalChapters);
        m.setProgressPercent(progressPercent);
        m.setSynopsis(synopsis);
        m.setContent(content);
        m.setFileName(fileName);
        m.setHighlightBadge(highlightBadge);
        m.setRating(rating);
        m.setMonthlyViews(monthlyViews);
        m.setRoyaltiesAmount(royaltiesAmount);
        m.setCoverGradient(coverGradient);
        m.setEditorialNotes(editorialNotes);
        m.setCreatedAt(timestamp);
        m.setUpdatedAt(timestamp);
        return manuscriptRepository.save(m);
    }

    private AdminReaderReview createReview(
        Long manuscriptId,
        String bookTitle,
        String reviewerName,
        String reviewerBadge,
        int rating,
        String reviewText,
        boolean pinned,
        Instant createdAt
    ) {
        AdminReaderReview r = new AdminReaderReview();
        r.setManuscriptId(manuscriptId);
        r.setBookTitle(bookTitle);
        r.setReviewerName(reviewerName);
        r.setReviewerBadge(reviewerBadge);
        r.setRating(rating);
        r.setReviewText(reviewText);
        r.setPinned(pinned);
        r.setCreatedAt(createdAt);
        return r;
    }

    private void ensureAdminNotifications(User admin) {
        if (!notificationRepository.findByUserIdOrderByCreatedAtDesc(admin.getId()).isEmpty()) {
            return;
        }
        ReaderNotification n1 = new ReaderNotification();
        n1.setUser(admin);
        n1.setTitle("Manuscript Ready for Review");
        n1.setMessage("'Shadows of Madurai' passed automated formatting and awaits your Archivist seal.");
        n1.setNotificationType("EDITORIAL");
        n1.setRead(false);

        ReaderNotification n2 = new ReaderNotification();
        n2.setUser(admin);
        n2.setTitle("Promo Free Trial Available");
        n2.setMessage("Your studio account has 1 Video Free Trial ready to activate for any frontlist title.");
        n2.setNotificationType("PROMO");
        n2.setRead(false);

        notificationRepository.saveAll(List.of(n1, n2));
    }

    private String normalizeStage(String raw, String fallback) {
        if (raw == null || raw.isBlank()) return fallback;
        String normalized = raw.trim().toUpperCase(Locale.ROOT).replace('-', '_').replace(' ', '_');
        if (!VALID_STAGES.contains(normalized)) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "INVALID_STAGE", "Unsupported manuscript stage: " + raw);
        }
        return normalized;
    }

    private int countWords(String text) {
        if (text == null || text.isBlank()) return 0;
        return text.trim().split("\\s+").length;
    }

    private AdminManuscriptDto toManuscriptDto(AdminManuscript m) {
        return new AdminManuscriptDto(
            m.getId(),
            m.getTitle(),
            m.getAuthorName(),
            m.getGenre(),
            m.getStage(),
            m.getWordCount(),
            m.getCurrentChapter(),
            m.getTotalChapters(),
            m.getProgressPercent(),
            m.getSynopsis(),
            m.getContent(),
            m.getFileName(),
            m.getHighlightBadge(),
            m.getRating(),
            m.getMonthlyViews(),
            m.getRoyaltiesAmount(),
            m.getCoverGradient(),
            m.getEditorialNotes(),
            m.getUpdatedAt()
        );
    }

    private AdminReaderReviewDto toReviewDto(AdminReaderReview r) {
        return new AdminReaderReviewDto(
            r.getId(),
            r.getManuscriptId(),
            r.getBookTitle(),
            r.getReviewerName(),
            r.getReviewerBadge(),
            r.getRating(),
            r.getReviewText(),
            r.isPinned(),
            r.getCreatedAt()
        );
    }

    private AdminPromotionDto toPromotionDto(AdminPromotion p) {
        return new AdminPromotionDto(
            p.getId(),
            p.getBookTitle(),
            p.getMediaType(),
            p.getFileName(),
            p.getFileSizeLabel(),
            p.getCaption(),
            p.getStatus(),
            p.getVideoUrl(),
            p.getReaderShortId(),
            p.getCreatedAt()
        );
    }

    private AdminPromotionRequestDto toPromotionRequestDto(AdminPromotionRequest r) {
        return new AdminPromotionRequestDto(
            r.getId(),
            r.getBookTitle(),
            r.getPaymentOption(),
            r.isFreeTrialApplied(),
            r.getNotes(),
            r.getStatus(),
            r.getCreatedAt()
        );
    }
}
