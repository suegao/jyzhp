package com.jyzhp.namiya.dto;

import com.jyzhp.namiya.domain.Paper;
import com.jyzhp.namiya.domain.Tag;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class DeskDtos {

    private DeskDtos() {
    }

    public record DrawnLetterView(
            String id,
            String penName,
            Tag tag,
            Paper paper,
            String content,
            boolean listenOnly,
            Instant createdAt) {
    }

    public record DrawLetterResponse(
            DrawnLetterView letter,
            String claimToken,
            Instant claimExpiresAt) {
    }

    public record ReplyRequest(
            @NotBlank(message = "写几句温柔的话再封缄吧")
            @Size(min = 10, max = 1000, message = "回信需要在 10 到 1000 个字之间")
            String content,
            @NotBlank(message = "缺少领取凭证，请重新抽信")
            String claimToken) {
    }

    public record ReplyResponse(String letterId, Instant repliedAt) {
    }
}
