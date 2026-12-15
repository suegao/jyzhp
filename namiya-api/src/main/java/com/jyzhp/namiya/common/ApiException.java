package com.jyzhp.namiya.common;

import java.util.Map;

public class ApiException extends RuntimeException {

    private final ErrorCode errorCode;
    private final Map<String, String> fields;
    private final Object details;

    public ApiException(ErrorCode errorCode) {
        this(errorCode, errorCode.getMessage(), null, null);
    }

    public ApiException(ErrorCode errorCode, String message) {
        this(errorCode, message, null, null);
    }

    public ApiException(ErrorCode errorCode, String message, Map<String, String> fields) {
        this(errorCode, message, fields, null);
    }

    public ApiException(ErrorCode errorCode, String message, Map<String, String> fields, Object details) {
        super(message);
        this.errorCode = errorCode;
        this.fields = fields;
        this.details = details;
    }

    public ErrorCode getErrorCode() {
        return errorCode;
    }

    public Map<String, String> getFields() {
        return fields;
    }

    public Object getDetails() {
        return details;
    }
}
