package com.jyzhp.namiya.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public final class AuthDtos {

    private AuthDtos() {
    }

    public record RegisterRequest(
            @NotBlank(message = "请填写邮箱")
            @Email(message = "邮箱格式不正确")
            @Size(max = 254, message = "邮箱太长了")
            String email,
            @NotBlank(message = "请填写密码")
            @Size(min = 8, max = 64, message = "密码长度需要在 8 到 64 位之间")
            String password) {
    }

    public record LoginRequest(
            @NotBlank(message = "请填写邮箱")
            @Email(message = "邮箱格式不正确")
            @Size(max = 254, message = "邮箱太长了")
            String email,
            @NotBlank(message = "请填写密码")
            @Size(max = 64, message = "密码太长了")
            String password) {
    }

    public record AuthUser(String id, String email, Instant createdAt) {
    }

    public record AuthResponse(String accessToken, long expiresInSeconds, AuthUser user) {
    }

    public record MeResponse(AuthUser user, long unreadCount) {
    }
}
