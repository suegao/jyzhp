package com.jyzhp.namiya.security;

import com.jyzhp.namiya.config.AppProperties;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

@Service
public class CookieService {

    private static final String COOKIE_PATH = "/api/v1/auth";

    private final AppProperties properties;

    public CookieService(AppProperties properties) {
        this.properties = properties;
    }

    public ResponseCookie createRefreshCookie(String token) {
        return baseCookie(token)
                .maxAge(properties.getRefreshToken().getTtl())
                .build();
    }

    public ResponseCookie clearRefreshCookie() {
        return baseCookie("")
                .maxAge(0)
                .build();
    }

    public String cookieName() {
        return properties.getRefreshToken().getCookieName();
    }

    private ResponseCookie.ResponseCookieBuilder baseCookie(String value) {
        return ResponseCookie.from(properties.getRefreshToken().getCookieName(), value)
                .httpOnly(true)
                .secure(properties.getRefreshToken().isCookieSecure())
                .sameSite(properties.getRefreshToken().getCookieSameSite())
                .path(COOKIE_PATH);
    }
}
