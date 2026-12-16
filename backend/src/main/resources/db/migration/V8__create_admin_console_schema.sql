CREATE TABLE admin_book_submissions (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author_name VARCHAR(150) NOT NULL,
    author_email VARCHAR(255) NOT NULL,
    genre_realm VARCHAR(80) NOT NULL,
    language VARCHAR(64) NOT NULL,
    word_count INT NOT NULL,
    status VARCHAR(32) NOT NULL,
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    cover_gradient VARCHAR(255) NOT NULL,
    synopsis TEXT NOT NULL,
    sample_excerpt TEXT NOT NULL,
    review_reason VARCHAR(500)
);

CREATE TABLE admin_short_moderations (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    caption TEXT NOT NULL,
    uploaded_by VARCHAR(150) NOT NULL,
    uploader_role VARCHAR(32) NOT NULL,
    linked_book_title VARCHAR(200) NOT NULL,
    mood VARCHAR(64) NOT NULL,
    duration_label VARCHAR(32) NOT NULL,
    status VARCHAR(48) NOT NULL,
    flag_reason VARCHAR(200),
    video_url VARCHAR(500),
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_orders (
    id BIGSERIAL PRIMARY KEY,
    order_code VARCHAR(40) NOT NULL UNIQUE,
    book_title VARCHAR(200) NOT NULL,
    reader_name VARCHAR(150) NOT NULL,
    reader_email VARCHAR(255) NOT NULL,
    format_label VARCHAR(64) NOT NULL,
    amount_cents BIGINT NOT NULL,
    currency VARCHAR(12) NOT NULL DEFAULT 'INR',
    payment_status VARCHAR(32) NOT NULL,
    fulfillment_status VARCHAR(40) NOT NULL,
    tracking_number VARCHAR(80),
    ordered_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_copyright_reports (
    id BIGSERIAL PRIMARY KEY,
    case_code VARCHAR(40) NOT NULL UNIQUE,
    reported_title VARCHAR(200) NOT NULL,
    claimant_name VARCHAR(150) NOT NULL,
    claim_type VARCHAR(48) NOT NULL,
    severity VARCHAR(24) NOT NULL,
    status VARCHAR(40) NOT NULL,
    claimant_excerpt TEXT NOT NULL,
    reported_excerpt TEXT NOT NULL,
    resolution_note VARCHAR(500),
    filed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_platform_settings (
    id BIGINT PRIMARY KEY,
    platform_name VARCHAR(80) NOT NULL,
    tagline VARCHAR(180) NOT NULL,
    supported_languages VARCHAR(120) NOT NULL,
    maintenance_mode BOOLEAN NOT NULL DEFAULT FALSE,
    free_preview_pages INT NOT NULL DEFAULT 10,
    max_shorts_duration_seconds INT NOT NULL DEFAULT 60,
    auto_approve_verified_authors BOOLEAN NOT NULL DEFAULT FALSE,
    author_royalty_percent INT NOT NULL DEFAULT 85,
    platform_commission_percent INT NOT NULL DEFAULT 15,
    free_promo_video_trial_count INT NOT NULL DEFAULT 1,
    currency_tax_rule VARCHAR(120) NOT NULL,
    enforce_admin_2fa BOOLEAN NOT NULL DEFAULT TRUE,
    ai_copyright_scan BOOLEAN NOT NULL DEFAULT TRUE,
    automated_dispatch_emails BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_payment_config (
    id BIGINT PRIMARY KEY,
    razorpay_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    razorpay_mode VARCHAR(32) NOT NULL DEFAULT 'LIVE',
    stripe_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    stripe_mode VARCHAR(32) NOT NULL DEFAULT 'LIVE',
    wallet_enabled BOOLEAN NOT NULL DEFAULT TRUE,
    gst_auto_calculation BOOLEAN NOT NULL DEFAULT TRUE,
    digital_pdf_tax_rate INT NOT NULL DEFAULT 18,
    physical_paperback_tax_rate INT NOT NULL DEFAULT 5,
    shipping_zone_tax_baseline VARCHAR(160) NOT NULL,
    guest_checkout BOOLEAN NOT NULL DEFAULT FALSE,
    promo_coupon_codes BOOLEAN NOT NULL DEFAULT TRUE,
    express_one_click_buy BOOLEAN NOT NULL DEFAULT TRUE,
    default_shipping_fee VARCHAR(32) NOT NULL DEFAULT '₹49.00',
    webhook_endpoint VARCHAR(255) NOT NULL DEFAULT 'https://api.wanderlit.com/webhooks/payments',
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_webhook_logs (
    id BIGSERIAL PRIMARY KEY,
    event_code VARCHAR(48) NOT NULL,
    event_type VARCHAR(80) NOT NULL,
    gateway_name VARCHAR(48) NOT NULL,
    verification_status VARCHAR(64) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
