package com.jyzhp.namiya.common;

import java.util.Map;

public record ErrorResponse(ErrorDetail error, String requestId) {

    public static ErrorResponse of(ErrorCode code, String message, Map<String, String> fields, Object details) {
        return new ErrorResponse(
                new ErrorDetail(code.name(), message == null ? code.getMessage() : message, fields, details),
                RequestContext.currentRequestId());
    }

    public record ErrorDetail(String code, String message, Map<String, String> fields, Object details) {
    }
}
