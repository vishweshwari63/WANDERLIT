CREATE TABLE policy_documents (
    id BIGSERIAL PRIMARY KEY,
    policy_type VARCHAR(32) NOT NULL,
    version VARCHAR(32) NOT NULL,
    title VARCHAR(200) NOT NULL,
    subtitle VARCHAR(500) NOT NULL,
    content_json TEXT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'DRAFT',
    effective_date DATE NOT NULL,
    last_updated_date DATE NOT NULL,
    published_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_policy_type_version UNIQUE (policy_type, version)
);

CREATE INDEX idx_policy_documents_type_status ON policy_documents(policy_type, status);

CREATE TABLE user_policy_acceptances (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    policy_document_id BIGINT NOT NULL REFERENCES policy_documents(id) ON DELETE RESTRICT,
    policy_type VARCHAR(32) NOT NULL,
    policy_version VARCHAR(32) NOT NULL,
    acceptance_action VARCHAR(32) NOT NULL,
    auth_method VARCHAR(32) NOT NULL,
    ip_address VARCHAR(64),
    user_agent VARCHAR(500),
    accepted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_policy_acceptances_user ON user_policy_acceptances(user_id);
CREATE INDEX idx_user_policy_acceptances_doc ON user_policy_acceptances(policy_document_id);
