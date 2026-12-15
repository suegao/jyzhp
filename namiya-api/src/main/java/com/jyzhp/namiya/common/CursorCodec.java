package com.jyzhp.namiya.common;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Base64;

public final class CursorCodec {

    private CursorCodec() {
    }

    public static String encode(Instant instant, String id) {
        String raw = instant.toString() + "|" + id;
        return Base64.getUrlEncoder().withoutPadding().encodeToString(raw.getBytes(StandardCharsets.UTF_8));
    }

    public static Cursor decode(String cursor) {
        if (cursor == null || cursor.isBlank()) {
            return null;
        }
        try {
            String raw = new String(Base64.getUrlDecoder().decode(cursor), StandardCharsets.UTF_8);
            int separator = raw.lastIndexOf('|');
            if (separator <= 0 || separator == raw.length() - 1) {
                throw new IllegalArgumentException("cursor format");
            }
            Instant instant = Instant.parse(raw.substring(0, separator));
            String id = raw.substring(separator + 1);
            return new Cursor(instant, id);
        } catch (RuntimeException exception) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "分页游标无效");
        }
    }

    public record Cursor(Instant instant, String id) {
    }
}
