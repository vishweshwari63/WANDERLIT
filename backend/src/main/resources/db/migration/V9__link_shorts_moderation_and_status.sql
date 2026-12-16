ALTER TABLE reader_shorts
    ADD COLUMN IF NOT EXISTS moderation_status VARCHAR(32) NOT NULL DEFAULT 'APPROVED';

ALTER TABLE reader_shorts
    ADD COLUMN IF NOT EXISTS created_by_user_id BIGINT REFERENCES users(id) ON DELETE SET NULL;

ALTER TABLE admin_short_moderations
    ADD COLUMN IF NOT EXISTS reader_short_id BIGINT REFERENCES reader_shorts(id) ON DELETE SET NULL;

ALTER TABLE admin_short_moderations
    ADD COLUMN IF NOT EXISTS promotion_id BIGINT REFERENCES admin_promotions(id) ON DELETE SET NULL;

ALTER TABLE admin_promotions
    ADD COLUMN IF NOT EXISTS video_url VARCHAR(500);

ALTER TABLE admin_promotions
    ADD COLUMN IF NOT EXISTS reader_short_id BIGINT REFERENCES reader_shorts(id) ON DELETE SET NULL;
