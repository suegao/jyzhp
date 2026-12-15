package com.jyzhp.namiya.common;

import java.util.Map;
import java.util.UUID;

public final class RequestContext {

    public static final String REQUEST_ID_ATTRIBUTE = "requestId";
    public static final String MDC_REQUEST_ID = "requestId";

    private RequestContext() {
    }

    public static String currentRequestId() {
        String requestId = org.slf4j.MDC.get(MDC_REQUEST_ID);
        if (requestId == null || requestId.isBlank()) {
            return UUID.randomUUID().toString();
        }
        return requestId;
    }
}
