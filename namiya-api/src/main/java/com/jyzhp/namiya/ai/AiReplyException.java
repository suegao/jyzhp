package com.jyzhp.namiya.ai;

public class AiReplyException extends RuntimeException {

    public AiReplyException(String message) {
        super(message);
    }

    public AiReplyException(String message, Throwable cause) {
        super(message, cause);
    }
}
