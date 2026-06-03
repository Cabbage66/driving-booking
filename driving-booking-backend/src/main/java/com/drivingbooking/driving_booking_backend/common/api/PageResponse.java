package com.drivingbooking.driving_booking_backend.common.api;

import java.util.Collections;
import java.util.List;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class PageResponse<T> {
    private final List<T> list;
    private final long pageNo;
    private final long pageSize;
    private final long total;
    private final long totalPages;

    public static <T> PageResponse<T> of(List<T> list, long pageNo, long pageSize, long total) {
        long totalPages = pageSize <= 0 ? 0 : (total + pageSize - 1) / pageSize;
        return PageResponse.<T>builder()
                .list(list == null ? Collections.emptyList() : list)
                .pageNo(pageNo)
                .pageSize(pageSize)
                .total(total)
                .totalPages(totalPages)
                .build();
    }
}
