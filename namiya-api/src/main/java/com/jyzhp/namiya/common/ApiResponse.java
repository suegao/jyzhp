package com.jyzhp.namiya.common;

public record ApiResponse<T>(T data, String requestId) {

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(data, RequestContext.currentRequestId());
    }
}
