package com.wanderlit.admin.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "admin_platform_settings")
@Getter
@Setter
@NoArgsConstructor
public class AdminPlatformSettings {

    @Id
    private Long id = 1L;

    @Column(name = "platform_name", nullable = false, length = 80)
    private String platformName = "WANDERLIT";

    @Column(nullable = false, length = 180)
    private String tagline = "GET LOST BEYOND REALITY.";

    @Column(name = "supported_languages", nullable = false, length = 120)
    private String supportedLanguages = "Tamil & English (Multi-lingual)";

    @Column(name = "maintenance_mode", nullable = false)
    private boolean maintenanceMode = false;

    @Column(name = "free_preview_pages", nullable = false)
    private int freePreviewPages = 10;

    @Column(name = "max_shorts_duration_seconds", nullable = false)
    private int maxShortsDurationSeconds = 60;

    @Column(name = "auto_approve_verified_authors", nullable = false)
    private boolean autoApproveVerifiedAuthors = false;

    @Column(name = "author_royalty_percent", nullable = false)
    private int authorRoyaltyPercent = 85;

    @Column(name = "platform_commission_percent", nullable = false)
    private int platformCommissionPercent = 15;

    @Column(name = "free_promo_video_trial_count", nullable = false)
    private int freePromoVideoTrialCount = 1;

    @Column(name = "currency_tax_rule", nullable = false, length = 120)
    private String currencyTaxRule = "INR (₹) • Dual GST/VAT Auto-Split";

    @Column(name = "enforce_admin_2fa", nullable = false)
    private boolean enforceAdmin2fa = true;

    @Column(name = "ai_copyright_scan", nullable = false)
    private boolean aiCopyrightScan = true;

    @Column(name = "automated_dispatch_emails", nullable = false)
    private boolean automatedDispatchEmails = true;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}
