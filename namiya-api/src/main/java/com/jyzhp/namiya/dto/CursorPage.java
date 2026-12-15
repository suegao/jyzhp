package com.jyzhp.namiya.dto;

import java.time.Instant;

public record CursorPage<T>(java.util.List<T> items, String nextCursor) {
}
