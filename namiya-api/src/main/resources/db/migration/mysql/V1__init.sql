CREATE TABLE users (
    id CHAR(36) NOT NULL,
    email VARCHAR(254) NOT NULL,
    password_hash VARCHAR(100) NOT NULL,
    status VARCHAR(16) NOT NULL,
    created_at DATETIME(3) NOT NULL,
    updated_at DATETIME(3) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_users_email (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE refresh_tokens (
    id CHAR(36) NOT NULL,
    user_id CHAR(36) NOT NULL,
    family_id CHAR(36) NOT NULL,
    token_hash CHAR(64) NOT NULL,
    expires_at DATETIME(3) NOT NULL,
    revoked_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_refresh_tokens_token_hash (token_hash),
    KEY idx_refresh_tokens_user_id (user_id),
    KEY idx_refresh_tokens_family_id (family_id),
    KEY idx_refresh_tokens_expires_at (expires_at)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE letters (
    id CHAR(36) NOT NULL,
    author_id CHAR(36) NOT NULL,
    pen_name VARCHAR(32) NOT NULL,
    tag VARCHAR(32) NOT NULL,
    paper VARCHAR(16) NOT NULL,
    content VARCHAR(2000) NOT NULL,
    is_listen_only TINYINT NOT NULL,
    visibility VARCHAR(16) NOT NULL,
    is_allow_ai_fallback TINYINT NOT NULL,
    status VARCHAR(16) NOT NULL,
    claimed_by CHAR(36) NULL,
    claim_token_hash CHAR(64) NULL,
    claim_expires_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL,
    updated_at DATETIME(3) NOT NULL,
    replied_at DATETIME(3) NULL,
    version INT NOT NULL DEFAULT 0,
    PRIMARY KEY (id),
    KEY idx_letters_author_created (author_id, created_at),
    KEY idx_letters_status_created (status, created_at),
    KEY idx_letters_visibility_replied (visibility, replied_at),
    KEY idx_letters_claimed_by (claimed_by)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE replies (
    id CHAR(36) NOT NULL,
    letter_id CHAR(36) NOT NULL,
    source VARCHAR(16) NOT NULL,
    responder_id CHAR(36) NULL,
    content VARCHAR(1000) NOT NULL,
    read_at DATETIME(3) NULL,
    created_at DATETIME(3) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_replies_letter_id (letter_id),
    KEY idx_replies_responder_id (responder_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE ai_reply_tasks (
    id CHAR(36) NOT NULL,
    letter_id CHAR(36) NOT NULL,
    due_at DATETIME(3) NOT NULL,
    deadline_at DATETIME(3) NOT NULL,
    status VARCHAR(16) NOT NULL,
    attempts INT NOT NULL DEFAULT 0,
    next_attempt_at DATETIME(3) NULL,
    locked_until DATETIME(3) NULL,
    last_error VARCHAR(500) NULL,
    created_at DATETIME(3) NOT NULL,
    updated_at DATETIME(3) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_ai_reply_tasks_letter_id (letter_id),
    KEY idx_ai_reply_tasks_status_due (status, due_at),
    KEY idx_ai_reply_tasks_locked_until (locked_until)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

CREATE TABLE letter_thanks (
    id CHAR(36) NOT NULL,
    letter_id CHAR(36) NOT NULL,
    author_id CHAR(36) NOT NULL,
    message VARCHAR(200) NOT NULL,
    created_at DATETIME(3) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_letter_thanks_letter_id (letter_id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
