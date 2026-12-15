package com.jyzhp.namiya.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;
import java.util.ArrayList;
import java.util.List;

@Getter
@Setter
@ConfigurationProperties(prefix = "app")
public class AppProperties {

    private final Jwt jwt = new Jwt();
    private final RefreshToken refreshToken = new RefreshToken();
    private final Ai ai = new Ai();
    private final Crisis crisis = new Crisis();
    private final RateLimit rateLimit = new RateLimit();
    private final Cors cors = new Cors();

    @Getter
    @Setter
    public static class Jwt {
        private String issuer = "namiya-api";
        private String secret;
        private Duration accessTokenTtl = Duration.ofMinutes(15);
    }

    @Getter
    @Setter
    public static class RefreshToken {
        private Duration ttl = Duration.ofDays(30);
        private String cookieName = "namiya_refresh";
        private boolean cookieSecure = false;
        private String cookieSameSite = "Lax";
    }

    @Getter
    @Setter
    public static class Ai {
        private boolean enabled = true;
        private String mode = "stub";
        private String baseUrl = "https://api.openai.com/v1";
        private String apiKey = "";
        private String model = "gpt-4o-mini";
        private Duration delay = Duration.ofHours(6);
        private Duration jitter = Duration.ofHours(1);
        private Duration deadline = Duration.ofHours(7);
        private long pollIntervalMs = 30_000L;
        private Duration lockDuration = Duration.ofMinutes(2);
        private Duration requestTimeout = Duration.ofSeconds(20);
        private int maxAttempts = 3;
        private int maxOutputChars = 800;
    }

    @Getter
    @Setter
    public static class Crisis {
        private List<String> keywords = new ArrayList<>();
        private List<SupportResource> resources = new ArrayList<>();
    }

    @Getter
    @Setter
    public static class SupportResource {
        private String label;
        private String number;
    }

    @Getter
    @Setter
    public static class RateLimit {
        private boolean enabled = true;
        private int loginPerMinute = 30;
        private int registerPerMinute = 20;
        private int letterPerDay = 50;
        private int replyPerDay = 200;
        private int drawPerHour = 300;
    }

    @Getter
    @Setter
    public static class Cors {
        private List<String> allowedOrigins = new ArrayList<>();
    }
}
