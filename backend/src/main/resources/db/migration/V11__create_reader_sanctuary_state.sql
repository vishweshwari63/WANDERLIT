CREATE TABLE reader_book_highlights (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id BIGINT NOT NULL REFERENCES reader_books(id) ON DELETE CASCADE,
    page_number INT NOT NULL,
    selected_text TEXT NOT NULL,
    color_key VARCHAR(40) NOT NULL,
    color_rgba VARCHAR(64) NOT NULL,
    note_label VARCHAR(160),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reader_highlights_user_book ON reader_book_highlights(user_id, book_id);

CREATE TABLE reader_book_bookmarks (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id BIGINT NOT NULL REFERENCES reader_books(id) ON DELETE CASCADE,
    page_number INT NOT NULL DEFAULT 1,
    preset_id VARCHAR(64) NOT NULL DEFAULT 'burgundy-silk',
    shape VARCHAR(32) NOT NULL DEFAULT 'ribbon',
    label VARCHAR(120) NOT NULL DEFAULT 'Burgundy Silk Tassel',
    custom_image_data TEXT,
    is_closed BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_reader_book_bookmark UNIQUE (user_id, book_id)
);

CREATE INDEX idx_reader_bookmarks_user_book ON reader_book_bookmarks(user_id, book_id);

CREATE TABLE reader_sticky_notes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    book_id BIGINT NOT NULL REFERENCES reader_books(id) ON DELETE CASCADE,
    page_number INT NOT NULL DEFAULT 1,
    sheet_page_index INT NOT NULL DEFAULT 1,
    content TEXT NOT NULL,
    page_color VARCHAR(32) NOT NULL DEFAULT 'warm-ivory',
    text_color VARCHAR(32) NOT NULL DEFAULT '#241913',
    font_style VARCHAR(24) NOT NULL DEFAULT 'serif',
    font_size INT NOT NULL DEFAULT 15,
    pos_x DOUBLE PRECISION NOT NULL DEFAULT 72.0,
    pos_y DOUBLE PRECISION NOT NULL DEFAULT 28.0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reader_sticky_notes_user_book ON reader_sticky_notes(user_id, book_id);
