package com.jyzhp.namiya.service;

import com.github.benmanes.caffeine.cache.Cache;
import com.github.benmanes.caffeine.cache.Caffeine;
import com.jyzhp.namiya.common.ApiException;
import com.jyzhp.namiya.common.ErrorCode;
import com.jyzhp.namiya.config.AppProperties;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class RateLimitService {

    private final AppProperties properties;
    private final Clock clock;
    private final Cache<String, AtomicInteger> counters;

    public RateLimitService(AppProperties properties, Clock clock) {
        this.properties = properties;
        this.clock = clock;
        this.counters = Caffeine.newBuilder()
                .maximumSize(20_000)
                .expireAfterWrite(Duration.ofHours(25))
                .build();
    }

    public void check(String key, int limit, Duration window) {
        if (!properties.getRateLimit().isEnabled() || limit <= 0) {
            return;
        }
        long windowMillis = Math.max(1L, window.toMillis());
        long bucket = Math.floorDiv(clock.millis(), windowMillis);
        String cacheKey = key + ":" + windowMillis + ":" + bucket;
        AtomicInteger counter = counters.get(cacheKey, ignored -> new AtomicInteger());
        if (counter != null && counter.incrementAndGet() > limit) {
            throw new ApiException(ErrorCode.RATE_LIMITED);
        }
    }
}
