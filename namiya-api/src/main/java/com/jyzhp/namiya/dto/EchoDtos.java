package com.jyzhp.namiya.dto;

import com.jyzhp.namiya.domain.Paper;
import com.jyzhp.namiya.domain.ReplySource;
import com.jyzhp.namiya.domain.Tag;

import java.time.Instant;

public final class EchoDtos {

    private EchoDtos() {
    }

    public record EchoReplyView(String content, ReplySource source, Instant createdAt) {
    }

    public record EchoLetterView(
            String id,
            String penName,
            Tag tag,
            Paper paper,
            String content,
            boolean listenOnly,
            Instant repliedAt,
            EchoReplyView reply) {
    }
}
