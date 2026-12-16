CREATE TABLE reader_shorts (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    book_id BIGINT REFERENCES reader_books(id) ON DELETE SET NULL,
    author_id BIGINT NOT NULL REFERENCES reader_authors(id) ON DELETE CASCADE,
    author_handle VARCHAR(80) NOT NULL,
    uploader_role VARCHAR(32) NOT NULL DEFAULT 'AUTHOR',
    world_slug VARCHAR(64) NOT NULL,
    moods VARCHAR(180) NOT NULL,
    caption TEXT NOT NULL,
    hashtags VARCHAR(200) NOT NULL,
    rating DOUBLE PRECISION NOT NULL DEFAULT 4.8,
    formats VARCHAR(120) NOT NULL DEFAULT 'Read Online • PDF',
    duration_seconds INT NOT NULL DEFAULT 60,
    base_likes INT NOT NULL DEFAULT 1200,
    scene_theme VARCHAR(48) NOT NULL,
    audio_key VARCHAR(48) NOT NULL,
    video_url VARCHAR(500),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE reader_short_likes (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    short_id BIGINT NOT NULL REFERENCES reader_shorts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_reader_short_like UNIQUE (user_id, short_id)
);

CREATE INDEX idx_reader_short_likes_user ON reader_short_likes(user_id);

CREATE TABLE reader_short_saves (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    short_id BIGINT NOT NULL REFERENCES reader_shorts(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_reader_short_save UNIQUE (user_id, short_id)
);

CREATE INDEX idx_reader_short_saves_user ON reader_short_saves(user_id);

CREATE TABLE reader_short_comments (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    short_id BIGINT NOT NULL REFERENCES reader_shorts(id) ON DELETE CASCADE,
    comment_text VARCHAR(600) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_reader_short_comments_short ON reader_short_comments(short_id);
