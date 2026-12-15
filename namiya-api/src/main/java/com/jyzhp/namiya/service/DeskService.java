package com.jyzhp.namiya.service;

import com.jyzhp.namiya.common.ApiException;
import com.jyzhp.namiya.common.ErrorCode;
import com.jyzhp.namiya.config.AppProperties;
import com.jyzhp.namiya.domain.LetterStatus;
import com.jyzhp.namiya.domain.Paper;
import com.jyzhp.namiya.domain.ReplySource;
import com.jyzhp.namiya.domain.Tag;
import com.jyzhp.namiya.dto.DeskDtos.DrawLetterResponse;
import com.jyzhp.namiya.dto.DeskDtos.DrawnLetterView;
import com.jyzhp.namiya.dto.DeskDtos.ReplyRequest;
import com.jyzhp.namiya.dto.DeskDtos.ReplyResponse;
import com.jyzhp.namiya.entity.LetterEntity;
import com.jyzhp.namiya.entity.ReplyEntity;
import com.jyzhp.namiya.mapper.AiReplyTaskMapper;
import com.jyzhp.namiya.mapper.LetterMapper;
import com.jyzhp.namiya.mapper.ReplyMapper;
import com.jyzhp.namiya.security.TokenService;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
public class DeskService {

    private static final Duration CLAIM_DURATION = Duration.ofMinutes(15);
    private static final int CANDIDATE_BATCH = 20;

    private final LetterMapper letterMapper;
    private final ReplyMapper replyMapper;
    private final AiReplyTaskMapper aiReplyTaskMapper;
    private final TokenService tokenService;
    private final AppProperties properties;
    private final Clock clock;
    private final RateLimitService rateLimitService;
    private final ContentSafetyService contentSafetyService;

    public DeskService(LetterMapper letterMapper,
                       ReplyMapper replyMapper,
                       AiReplyTaskMapper aiReplyTaskMapper,
                       TokenService tokenService,
                       AppProperties properties,
                       Clock clock,
                       RateLimitService rateLimitService,
                       ContentSafetyService contentSafetyService) {
        this.letterMapper = letterMapper;
        this.replyMapper = replyMapper;
        this.aiReplyTaskMapper = aiReplyTaskMapper;
        this.tokenService = tokenService;
        this.properties = properties;
        this.clock = clock;
        this.rateLimitService = rateLimitService;
        this.contentSafetyService = contentSafetyService;
    }

    @Transactional
    public DrawLetterResponse draw(String userId) {
        rateLimitService.check("draw:" + userId, properties.getRateLimit().getDrawPerHour(), Duration.ofHours(1));
        Instant now = clock.instant();

        // 每个值班人只保留一个有效领取，换一封时先释放旧信。
        letterMapper.releaseClaimsByUser(userId, now);

        List<LetterEntity> candidates = letterMapper.selectRandomCandidates(userId, now, CANDIDATE_BATCH);
        for (LetterEntity candidate : candidates) {
            String claimToken = tokenService.newOpaqueToken();
            String tokenHash = tokenService.sha256Hex(claimToken);
            Instant expiresAt = now.plus(CLAIM_DURATION);
            int updated = letterMapper.claimLetter(
                    candidate.getId(),
                    userId,
                    tokenHash,
                    expiresAt,
                    now,
                    candidate.getVersion() == null ? 0 : candidate.getVersion());
            if (updated == 1) {
                DrawnLetterView view = new DrawnLetterView(
                        candidate.getId(),
                        candidate.getPenName(),
                        Tag.valueOf(candidate.getTag()),
                        Paper.valueOf(candidate.getPaper()),
                        candidate.getContent(),
                        Boolean.TRUE.equals(candidate.getListenOnly()),
                        candidate.getCreatedAt());
                return new DrawLetterResponse(view, claimToken, expiresAt);
            }
        }
        throw new ApiException(ErrorCode.NO_LETTER_AVAILABLE);
    }

    public void release(String userId, String letterId) {
        letterMapper.releaseClaim(letterId, userId, clock.instant());
    }

    @Transactional
    public ReplyResponse reply(String userId, String letterId, ReplyRequest request) {
        rateLimitService.check("reply:" + userId, properties.getRateLimit().getReplyPerDay(), Duration.ofDays(1));

        LetterEntity letter = letterMapper.selectLetterById(letterId);
        if (letter == null) {
            throw new ApiException(ErrorCode.LETTER_NOT_FOUND);
        }
        if (letter.getAuthorId().equals(userId)) {
            throw new ApiException(ErrorCode.FORBIDDEN, "不能回复自己写的信");
        }
        if (LetterStatus.REPLIED.name().equals(letter.getStatus())) {
            throw new ApiException(ErrorCode.LETTER_ALREADY_REPLIED);
        }
        if (!LetterStatus.WAITING.name().equals(letter.getStatus())) {
            throw new ApiException(ErrorCode.LETTER_NOT_WAITING);
        }

        Instant now = clock.instant();
        String tokenHash = tokenService.sha256Hex(request.claimToken());
        if (!userId.equals(letter.getClaimedBy()) || !tokenHash.equals(letter.getClaimTokenHash())) {
            throw new ApiException(ErrorCode.CLAIM_INVALID);
        }
        if (letter.getClaimExpiresAt() == null || !letter.getClaimExpiresAt().isAfter(now)) {
            throw new ApiException(ErrorCode.CLAIM_EXPIRED);
        }

        String content = request.content().trim();
        contentSafetyService.assertSafeReply(content);

        int updated = letterMapper.markRepliedByHuman(letterId, userId, tokenHash, now);
        if (updated == 0) {
            throw new ApiException(ErrorCode.CLAIM_EXPIRED);
        }

        ReplyEntity reply = new ReplyEntity();
        reply.setId(tokenService.newId());
        reply.setLetterId(letterId);
        reply.setSource(ReplySource.HUMAN.name());
        reply.setResponderId(userId);
        reply.setContent(content);
        reply.setCreatedAt(now);
        try {
            replyMapper.insert(reply);
        } catch (DuplicateKeyException exception) {
            throw new ApiException(ErrorCode.LETTER_ALREADY_REPLIED);
        }
        aiReplyTaskMapper.cancelByLetter(letterId, now);
        return new ReplyResponse(letterId, now);
    }
}
