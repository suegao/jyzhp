CREATE TABLE users (
    id VARCHAR(36) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    status VARCHAR(16) NOT NULL,
    created_at TIMESTAMP(3) NOT NULL,
    updated_at TIMESTAMP(3) NOT NULL,
    CONSTRAINT pk_users PRIMARY KEY (id),
    CONSTRAINT uk_users_email UNIQUE (email)
);

CREATE TABLE refresh_tokens (
    id VARCHAR(36) NOT NULL,
    user_id VARCHAR(36) NOT NULL,
    family_id VARCHAR(36) NOT NULL,
    token_hash VARCHAR(64) NOT NULL,
    expires_at TIMESTAMP(3) NOT NULL,
    revoked_at TIMESTAMP(3),
    created_at TIMESTAMP(3) NOT NULL,
    CONSTRAINT pk_refresh_tokens PRIMARY KEY (id),
    CONSTRAINT uk_refresh_tokens_token_hash UNIQUE (token_hash),
    CONSTRAINT uk_refresh_tokens_id UNIQUE (id)
);

CREATE INDEX idx_refresh_tokens_user_id ON refresh_tokens (user_id);
CREATE INDEX idx_refresh_tokens_family_id ON refresh_tokens (family_id);
CREATE INDEX idx_refresh_tokens_expires_at ON refresh_tokens (expires_at);

CREATE TABLE letters (
    id VARCHAR(36) NOT NULL,
    author_id VARCHAR(36) NOT NULL,
    pen_name VARCHAR(32) NOT NULL,
    tag VARCHAR(32) NOT NULL,
    paper VARCHAR(16) NOT NULL,
    content VARCHAR(2000) NOT NULL,
    is_listen_only TINYINT NOT NULL,
    visibility VARCHAR(16) NOT NULL,
    is_allow_ai_fallback TINYINT NOT NULL,
    status VARCHAR(16) NOT NULL,
    claimed_by VARCHAR(36),
    claim_token_hash VARCHAR(64),
    claim_expires_at TIMESTAMP(3),
    created_at TIMESTAMP(3) NOT NULL,
    updated_at TIMESTAMP(3) NOT NULL,
    replied_at TIMESTAMP(3),
    version INT NOT NULL DEFAULT 0,
    CONSTRAINT pk_letters PRIMARY KEY (id)
);

CREATE INDEX idx_letters_author_created ON letters (author_id, created_at);
CREATE INDEX idx_letters_status_created ON letters (status, created_at);
CREATE INDEX idx_letters_visibility_replied ON letters (visibility, replied_at);
CREATE INDEX idx_letters_claimed_by ON letters (claimed_by);

CREATE TABLE replies (
    id VARCHAR(36) NOT NULL,
    letter_id VARCHAR(36) NOT NULL,
    source VARCHAR(16) NOT NULL,
    responder_id VARCHAR(36),
    content VARCHAR(1000) NOT NULL,
    read_at TIMESTAMP(3),
    created_at TIMESTAMP(3) NOT NULL,
    CONSTRAINT pk_replies PRIMARY KEY (id),
    CONSTRAINT uk_replies_letter_id UNIQUE (letter_id)
);

CREATE INDEX idx_replies_responder_id ON replies (responder_id);

CREATE TABLE ai_reply_tasks (
    id VARCHAR(36) NOT NULL,
    letter_id VARCHAR(36) NOT NULL,
    due_at TIMESTAMP(3) NOT NULL,
    deadline_at TIMESTAMP(3) NOT NULL,
    status VARCHAR(16) NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    next_attempt_at TIMESTAMP(3),
    locked_until TIMESTAMP(3),
    last_error VARCHAR(500),
    created_at TIMESTAMP(3) NOT NULL,
    updated_at TIMESTAMP(3) NOT NULL,
    CONSTRAINT pk_ai_reply_tasks PRIMARY KEY (id),
    CONSTRAINT uk_ai_reply_tasks_letter_id UNIQUE (letter_id)
);

CREATE INDEX idx_ai_reply_tasks_status_due ON ai_reply_tasks (status, due_at);
CREATE INDEX idx_ai_reply_tasks_locked_until ON ai_reply_tasks (locked_until);

CREATE TABLE letter_thanks (
    id VARCHAR(36) NOT NULL,
    letter_id VARCHAR(36) NOT NULL,
    author_id VARCHAR(36) NOT NULL,
    message VARCHAR(200) NOT NULL,
    created_at TIMESTAMP(3) NOT NULL,
    CONSTRAINT pk_letter_thanks PRIMARY KEY (id),
    CONSTRAINT uk_letter_thanks_letter_id UNIQUE (letter_id)
);
