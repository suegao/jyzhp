package com.jyzhp.namiya.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.jyzhp.namiya.common.ApiException;
import com.jyzhp.namiya.common.ErrorCode;
import com.jyzhp.namiya.config.AppProperties;
import com.jyzhp.namiya.domain.UserStatus;
import com.jyzhp.namiya.dto.AuthDtos.AuthResponse;
import com.jyzhp.namiya.dto.AuthDtos.AuthUser;
import com.jyzhp.namiya.dto.AuthDtos.LoginRequest;
import com.jyzhp.namiya.dto.AuthDtos.MeResponse;
import com.jyzhp.namiya.dto.AuthDtos.RegisterRequest;
import com.jyzhp.namiya.entity.RefreshTokenEntity;
import com.jyzhp.namiya.entity.UserEntity;
import com.jyzhp.namiya.mapper.LetterMapper;
import com.jyzhp.namiya.mapper.RefreshTokenMapper;
import com.jyzhp.namiya.mapper.UserMapper;
import com.jyzhp.namiya.security.JwtService;
import com.jyzhp.namiya.security.TokenService;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionTemplate;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.Locale;

@Service
public class AuthService {

    private static final Duration LOGIN_WINDOW = Duration.ofMinutes(1);

    private final UserMapper userMapper;
    private final RefreshTokenMapper refreshTokenMapper;
    private final LetterMapper letterMapper;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final TokenService tokenService;
    private final RateLimitService rateLimitService;
    private final AppProperties properties;
    private final Clock clock;
    private final TransactionTemplate transactionTemplate;

    public AuthService(UserMapper userMapper,
                       RefreshTokenMapper refreshTokenMapper,
                       LetterMapper letterMapper,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService,
                       TokenService tokenService,
                       RateLimitService rateLimitService,
                       AppProperties properties,
                       Clock clock,
                       TransactionTemplate transactionTemplate) {
        this.userMapper = userMapper;
        this.refreshTokenMapper = refreshTokenMapper;
        this.letterMapper = letterMapper;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.tokenService = tokenService;
        this.rateLimitService = rateLimitService;
        this.properties = properties;
        this.clock = clock;
        this.transactionTemplate = transactionTemplate;
    }

    public AuthResult register(RegisterRequest request, String clientKey) {
        rateLimitService.check("register:" + clientKey, properties.getRateLimit().getRegisterPerMinute(), LOGIN_WINDOW);
        String email = normalizeEmail(request.email());
        Long existing = userMapper.selectCount(new LambdaQueryWrapper<UserEntity>()
                .eq(UserEntity::getEmail, email));
        if (existing != null && existing > 0) {
            throw new ApiException(ErrorCode.AUTH_EMAIL_EXISTS);
        }

        Instant now = clock.instant();
        UserEntity user = new UserEntity();
        user.setId(tokenService.newId());
        user.setEmail(email);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        user.setStatus(UserStatus.ACTIVE.name());
        user.setCreatedAt(now);
        user.setUpdatedAt(now);
        try {
            userMapper.insert(user);
        } catch (DuplicateKeyException exception) {
            throw new ApiException(ErrorCode.AUTH_EMAIL_EXISTS);
        }
        return issueForNewFamily(user);
    }

    public AuthResult login(LoginRequest request, String clientKey) {
        rateLimitService.check("login:" + clientKey, properties.getRateLimit().getLoginPerMinute(), LOGIN_WINDOW);
        String email = normalizeEmail(request.email());
        UserEntity user = userMapper.selectOne(new LambdaQueryWrapper<UserEntity>()
                .eq(UserEntity::getEmail, email)
                .last("LIMIT 1"));
        if (user == null || !UserStatus.ACTIVE.name().equals(user.getStatus())
                || !passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new ApiException(ErrorCode.AUTH_INVALID_CREDENTIALS);
        }
        return issueForNewFamily(user);
    }

    public AuthResult refresh(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            throw new ApiException(ErrorCode.AUTH_REFRESH_INVALID);
        }
        String tokenHash = tokenService.sha256Hex(rawRefreshToken);
        RefreshTokenEntity token = refreshTokenMapper.selectOne(new LambdaQueryWrapper<RefreshTokenEntity>()
                .eq(RefreshTokenEntity::getTokenHash, tokenHash)
                .last("LIMIT 1"));
        if (token == null) {
            throw new ApiException(ErrorCode.AUTH_REFRESH_INVALID);
        }
        Instant now = clock.instant();
        if (token.getRevokedAt() != null) {
            // 旧 refresh token 被再次使用，视为泄露信号，撤销整个登录家族。
            refreshTokenMapper.revokeFamily(token.getFamilyId(), now);
            throw new ApiException(ErrorCode.AUTH_REFRESH_REUSED);
        }
        if (!token.getExpiresAt().isAfter(now)) {
            throw new ApiException(ErrorCode.AUTH_REFRESH_INVALID);
        }
        AuthResult result = transactionTemplate.execute(status -> rotate(token, now));
        if (result == null) {
            throw new ApiException(ErrorCode.AUTH_REFRESH_INVALID);
        }
        return result;
    }

    public void logout(String rawRefreshToken) {
        if (rawRefreshToken == null || rawRefreshToken.isBlank()) {
            return;
        }
        String tokenHash = tokenService.sha256Hex(rawRefreshToken);
        RefreshTokenEntity token = refreshTokenMapper.selectOne(new LambdaQueryWrapper<RefreshTokenEntity>()
                .eq(RefreshTokenEntity::getTokenHash, tokenHash)
                .last("LIMIT 1"));
        if (token != null && token.getRevokedAt() == null) {
            Instant now = clock.instant();
            token.setRevokedAt(now);
            refreshTokenMapper.updateById(token);
        }
    }

    public MeResponse me(String userId) {
        UserEntity user = requireUser(userId);
        long unread = letterMapper.countUnreadByAuthor(userId);
        return new MeResponse(toView(user), unread);
    }

    private AuthResult rotate(RefreshTokenEntity token, Instant now) {
        UserEntity user = userMapper.selectById(token.getUserId());
        if (user == null || !UserStatus.ACTIVE.name().equals(user.getStatus())) {
            throw new ApiException(ErrorCode.AUTH_REFRESH_INVALID);
        }
        token.setRevokedAt(now);
        refreshTokenMapper.updateById(token);
        return issueTokens(user, token.getFamilyId(), now);
    }

    private AuthResult issueForNewFamily(UserEntity user) {
        Instant now = clock.instant();
        return transactionTemplate.execute(status -> issueTokens(user, tokenService.newId(), now));
    }

    private AuthResult issueTokens(UserEntity user, String familyId, Instant now) {
        String rawRefreshToken = tokenService.newOpaqueToken();
        RefreshTokenEntity token = new RefreshTokenEntity();
        token.setId(tokenService.newId());
        token.setUserId(user.getId());
        token.setFamilyId(familyId);
        token.setTokenHash(tokenService.sha256Hex(rawRefreshToken));
        token.setExpiresAt(now.plus(properties.getRefreshToken().getTtl()));
        token.setCreatedAt(now);
        refreshTokenMapper.insert(token);

        String accessToken = jwtService.generateAccessToken(user.getId());
        return new AuthResult(accessToken, jwtService.accessTokenSeconds(), toView(user), rawRefreshToken);
    }

    private UserEntity requireUser(String userId) {
        UserEntity user = userMapper.selectById(userId);
        if (user == null || !UserStatus.ACTIVE.name().equals(user.getStatus())) {
            throw new ApiException(ErrorCode.AUTH_UNAUTHORIZED);
        }
        return user;
    }

    private AuthUser toView(UserEntity user) {
        return new AuthUser(user.getId(), user.getEmail(), user.getCreatedAt());
    }

    private String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    public record AuthResult(String accessToken, long expiresInSeconds, AuthUser user, String refreshToken) {

        public AuthResponse toResponse() {
            return new AuthResponse(accessToken, expiresInSeconds, user);
        }
    }
}
