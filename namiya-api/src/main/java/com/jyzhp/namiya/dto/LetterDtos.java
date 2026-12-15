package com.jyzhp.namiya.dto;

import com.jyzhp.namiya.domain.LetterStatus;
import com.jyzhp.namiya.domain.Paper;
import com.jyzhp.namiya.domain.ReplySource;
import com.jyzhp.namiya.domain.Tag;
import com.jyzhp.namiya.domain.Visibility;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class LetterDtos {

    private LetterDtos() {
    }

    public record CreateLetterRequest(
            @NotBlank(message = "请留下一个匿名笔名")
            @Size(min = 1, max = 16, message = "笔名需要在 1 到 16 个字之间")
            String penName,
            @NotNull(message = "请选择一个标签")
            Tag tag,
            @NotNull(message = "请选择一种信纸")
            Paper paper,
            @NotBlank(message = "写一点心事再投递吧")
            @Size(min = 5, max = 2000, message = "信件正文需要在 5 到 2000 个字之间")
            String content,
            @NotNull(message = "请选择是否只需倾听")
            Boolean listenOnly,
            @NotNull(message = "请选择信件可见范围")
            Visibility visibility,
            @NotNull(message = "请选择是否允许 AI 兜底回信")
            Boolean allowAiFallback) {
    }

    public record CreateLetterResponse(
            String id,
            LetterStatus status,
            Visibility visibility,
            boolean allowAiFallback,
            Instant createdAt) {
    }

    public record ReplyView(
            String content,
            ReplySource source,
            Instant createdAt,
            Instant readAt) {
    }

    public record ThanksView(String message, Instant createdAt) {
    }

    public record LetterView(
            String id,
            String penName,
            Tag tag,
            Paper paper,
            String content,
            boolean listenOnly,
            Visibility visibility,
            boolean allowAiFallback,
            LetterStatus status,
            Instant createdAt,
            Instant repliedAt,
            ReplyView reply,
            ThanksView thanks) {
    }

    public record ThanksRequest(
            @NotBlank(message = "写一句简短的致谢吧")
            @Size(min = 1, max = 100, message = "感谢卡需要在 1 到 100 个字之间")
            String message) {
    }

    public record VisibilityRequest(@NotNull(message = "请选择可见范围") Visibility visibility) {
    }

    public record UnreadCountResponse(long count) {
    }
}
