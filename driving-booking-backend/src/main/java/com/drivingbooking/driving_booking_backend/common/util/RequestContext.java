package com.drivingbooking.driving_booking_backend.common.util;

import org.slf4j.MDC;

public final class RequestContext {
    private RequestContext() {
    }

    public static String getRequestId() {
        String requestId = MDC.get("requestId");
        return requestId == null ? "" : requestId;
    }
}
