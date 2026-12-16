CREATE TABLE admin_manuscripts (
    id BIGSERIAL PRIMARY KEY,
    owner_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(200) NOT NULL,
    author_name VARCHAR(150) NOT NULL,
    genre VARCHAR(80) NOT NULL,
    stage VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    word_count INT NOT NULL DEFAULT 0,
    current_chapter INT NOT NULL DEFAULT 1,
    total_chapters INT NOT NULL DEFAULT 12,
    progress_percent INT NOT NULL DEFAULT 0,
    synopsis TEXT NOT NULL,
    content TEXT NOT NULL,
    file_name VARCHAR(255),
    highlight_badge VARCHAR(64),
    rating DOUBLE PRECISION NOT NULL DEFAULT 4.8,
    monthly_views BIGINT NOT NULL DEFAULT 0,
    royalties_amount DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    cover_gradient VARCHAR(255) NOT NULL,
    editorial_notes VARCHAR(600),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_admin_manuscripts_stage ON admin_manuscripts(stage);

CREATE TABLE admin_reader_reviews (
    id BIGSERIAL PRIMARY KEY,
    manuscript_id BIGINT REFERENCES admin_manuscripts(id) ON DELETE SET NULL,
    book_title VARCHAR(200) NOT NULL,
    reviewer_name VARCHAR(120) NOT NULL,
    reviewer_badge VARCHAR(64) NOT NULL DEFAULT 'Verified Reader',
    rating INT NOT NULL DEFAULT 5,
    review_text TEXT NOT NULL,
    pinned BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_promotions (
    id BIGSERIAL PRIMARY KEY,
    created_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    book_title VARCHAR(200) NOT NULL,
    media_type VARCHAR(32) NOT NULL DEFAULT 'VIDEO',
    file_name VARCHAR(255) NOT NULL,
    file_size_label VARCHAR(48),
    caption VARCHAR(500),
    status VARCHAR(32) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE admin_promotion_requests (
    id BIGSERIAL PRIMARY KEY,
    created_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL,
    book_title VARCHAR(200) NOT NULL,
    payment_option VARCHAR(64) NOT NULL,
    free_trial_applied BOOLEAN NOT NULL DEFAULT TRUE,
    notes VARCHAR(500),
    status VARCHAR(32) NOT NULL DEFAULT 'REQUESTED',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);
