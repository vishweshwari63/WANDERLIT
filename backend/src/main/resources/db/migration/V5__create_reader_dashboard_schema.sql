ALTER TABLE users
    ADD COLUMN IF NOT EXISTS theme_preference VARCHAR(16) NOT NULL DEFAULT 'dark';

CREATE TABLE reader_authors (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    realm_specialty VARCHAR(150) NOT NULL,
    bio TEXT NOT NULL,
    avatar_initials VARCHAR(8) NOT NULL,
    accent_color VARCHAR(32) NOT NULL,
    base_followers INT NOT NULL DEFAULT 120
);

CREATE TABLE reader_books (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    author_id BIGINT NOT NULL REFERENCES reader_authors(id) ON DELETE CASCADE,
    genre VARCHAR(80) NOT NULL,
    total_chapters INT NOT NULL,
    reading_minutes INT NOT NULL,
    cover_gradient VARCHAR(255) NOT NULL,
    cover_accent VARCHAR(32) NOT NULL,
    blurb TEXT NOT NULL,
    sample_passage TEXT NOT NULL
);

CREATE TABLE reader_book_progress (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id BIGINT NOT NULL REFERENCES reader_books(id) ON DELETE CASCADE,
    current_chapter INT NOT NULL DEFAULT 1,
    progress_percent INT NOT NULL DEFAULT 0,
    hours_spent DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    completed BOOLEAN NOT NULL DEFAULT FALSE,
    last_read_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_reader_book_progress UNIQUE (user_id, book_id)
);

CREATE INDEX idx_reader_book_progress_user ON reader_book_progress(user_id);

CREATE TABLE reader_author_follows (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    author_id BIGINT NOT NULL REFERENCES reader_authors(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_reader_author_follow UNIQUE (user_id, author_id)
);

CREATE INDEX idx_reader_author_follows_user ON reader_author_follows(user_id);

CREATE TABLE reader_notes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id BIGINT NOT NULL REFERENCES reader_books(id) ON DELETE CASCADE,
    chapter_title VARCHAR(150) NOT NULL,
    quote_text TEXT NOT NULL,
    note_text TEXT,
    page_ref VARCHAR(64),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reader_notes_user ON reader_notes(user_id);

CREATE TABLE reader_notifications (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(160) NOT NULL,
    message VARCHAR(500) NOT NULL,
    notification_type VARCHAR(32) NOT NULL,
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reader_notifications_user ON reader_notifications(user_id);
