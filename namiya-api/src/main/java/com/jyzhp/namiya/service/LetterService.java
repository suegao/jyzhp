package com.jyzhp.namiya.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.jyzhp.namiya.common.ApiException;
import com.jyzhp.namiya.common.CursorCodec;
import com.jyzhp.namiya.common.ErrorCode;
import com.jyzhp.namiya.config.AppProperties;
import com.jyzhp.namiya.domain.LetterStatus;
import com.jyzhp.namiya.domain.Paper;
import com.jyzhp.namiya.domain.ReplySource;
import com.jyzhp.namiya.domain.Tag;
import com.jyzhp.namiya.domain.TaskStatus;
import com.jyzhp.namiya.domain.Visibility;
import com.jyzhp.namiya.dto.CursorPage;
import com.jyzhp.namiya.dto.LetterDtos.CreateLetterRequest;
import com.jyzhp.namiya.dto.LetterDtos.CreateLetterResponse;
import com.jyzhp.namiya.dto.LetterDtos.LetterView;
import com.jyzhp.namiya.dto.LetterDtos.ReplyView;
import com.jyzhp.namiya.dto.LetterDtos.ThanksView;
import com.jyzhp.namiya.entity.AiReplyTaskEntity;
import com.jyzhp.namiya.entity.LetterEntity;
import com.jyzhp.namiya.entity.LetterThankEntity;
import com.jyzhp.namiya.entity.ReplyEntity;
import com.jyzhp.namiya.mapper.AiReplyTaskMapper;
import com.jyzhp.namiya.mapper.LetterMapper;
import com.jyzhp.namiya.mapper.LetterThankMapper;
import com.jyzhp.namiya.mapper.ReplyMapper;
import com.jyzhp.namiya.security.TokenService;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;

@Service
public class LetterService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final int DEFAULT_PAGE_SIZE = 20;

    private final LetterMapper letterMapper;
    private final ReplyMapper replyMapper;
    private final LetterThankMapper letterThankMapper;
    private final AiReplyTaskMapper aiReplyTaskMapper;
    private final AppProperties properties;
    private final Clock clock;
    private final TokenService tokenService;
    private final CrisisService crisisService;
    private final RateLimitService rateLimitService;

    public LetterService(LetterMapper letterMapper,
                         ReplyMapper replyMapper,
                         LetterThankMapper letterThankMapper,
                         AiReplyTaskMapper aiReplyTaskMapper,
                         AppProperties properties,
                         Clock clock,
                         TokenService tokenService,
                         CrisisService crisisService,
                         RateLimitService rateLimitService) {
        this.letterMapper = letterMapper;
        this.replyMapper = replyMapper;
        this.letterThankMapper = letterThankMapper;
        this.aiReplyTaskMapper = aiReplyTaskMapper;
        this.properties = properties;
        this.clock = clock;
        this.tokenService = tokenService;
        this.crisisService = crisisService;
        this.rateLimitService = rateLimitService;
    }

    @Transactional
    public CreateLetterResponse create(String userId, CreateLetterRequest request) {
        rateLimitService.check("letter:" + userId, properties.getRateLimit().getLetterPerDay(), Duration.ofDays(1));

        String content = request.content().trim();
        String penName = request.penName().trim();
        crisisService.assertSafeLetter(content);
        if (crisisService.containsRisk(penName)) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "请换一个不包含伤害性词语的笔名");
        }

        Instant now = clock.instant();
        LetterEntity letter = new LetterEntity();
        letter.setId(tokenService.newId());
        letter.setAuthorId(userId);
        letter.setPenName(penName);
        letter.setTag(request.tag().name());
        letter.setPaper(request.paper().name());
        letter.setContent(content);
        letter.setListenOnly(request.listenOnly());
        letter.setVisibility(request.visibility().name());
        letter.setAllowAiFallback(request.allowAiFallback());
        letter.setStatus(LetterStatus.WAITING.name());
        letter.setCreatedAt(now);
        letter.setUpdatedAt(now);
        letter.setVersion(0);
        letterMapper.insert(letter);

        if (properties.getAi().isEnabled() && Boolean.TRUE.equals(request.allowAiFallback())) {
            createAiTask(letter, now);
        }

        return new CreateLetterResponse(
                letter.getId(),
                LetterStatus.WAITING,
                Visibility.valueOf(letter.getVisibility()),
                Boolean.TRUE.equals(letter.getAllowAiFallback()),
                letter.getCreatedAt());
    }

    public CursorPage<LetterView> mine(String userId, String statusValue, String cursor, int limit) {
        int pageSize = normalizeLimit(limit);
        String status = parseStatus(statusValue);
        CursorCodec.Cursor decoded = CursorCodec.decode(cursor);
        List<LetterEntity> rows = letterMapper.selectMine(
                userId,
                status,
                decoded == null ? null : decoded.instant(),
                decoded == null ? null : decoded.id(),
                pageSize + 1);
        boolean hasMore = rows.size() > pageSize;
        List<LetterEntity> pageRows = hasMore ? new ArrayList<>(rows.subList(0, pageSize)) : rows;
        String nextCursor = null;
        if (hasMore && !pageRows.isEmpty()) {
            LetterEntity last = pageRows.get(pageRows.size() - 1);
            nextCursor = CursorCodec.encode(last.getCreatedAt(), last.getId());
        }
        List<LetterView> items = pageRows.stream().map(this::toView).toList();
        return new CursorPage<>(items, nextCursor);
    }

    @Transactional(readOnly = true)
    public LetterView getOwned(String userId, String letterId) {
        return toView(requireOwned(userId, letterId));
    }

    @Transactional
    public LetterView markRead(String userId, String letterId) {
        LetterEntity letter = requireOwned(userId, letterId);
        ReplyEntity reply = replyMapper.selectByLetterId(letterId);
        if (reply != null && reply.getReadAt() == null) {
            replyMapper.markRead(letterId, clock.instant());
        }
        return toView(letter);
    }

    @Transactional
    public LetterView addThanks(String userId, String letterId, String message) {
        LetterEntity letter = requireOwned(userId, letterId);
        if (!LetterStatus.REPLIED.name().equals(letter.getStatus()) || replyMapper.selectByLetterId(letterId) == null) {
            throw new ApiException(ErrorCode.LETTER_NOT_WAITING, "还没有收到回信，暂时不能写感谢卡");
        }
        LetterThankEntity existing = letterThankMapper.selectOne(new LambdaQueryWrapper<LetterThankEntity>()
                .eq(LetterThankEntity::getLetterId, letterId)
                .last("LIMIT 1"));
        if (existing != null) {
            throw new ApiException(ErrorCode.THANKS_ALREADY_EXISTS);
        }
        LetterThankEntity thank = new LetterThankEntity();
        thank.setId(tokenService.newId());
        thank.setLetterId(letterId);
        thank.setAuthorId(userId);
        thank.setMessage(message.trim());
        thank.setCreatedAt(clock.instant());
        try {
            letterThankMapper.insert(thank);
        } catch (DuplicateKeyException exception) {
            throw new ApiException(ErrorCode.THANKS_ALREADY_EXISTS);
        }
        return toView(letter);
    }

    @Transactional
    public LetterView updateVisibility(String userId, String letterId, Visibility visibility) {
        LetterEntity letter = requireOwned(userId, letterId);
        if (!LetterStatus.REPLIED.name().equals(letter.getStatus())) {
            throw new ApiException(ErrorCode.LETTER_NOT_WAITING, "收到回信之后才可以公开到回音壁");
        }
        Instant now = clock.instant();
        int updated = letterMapper.updateVisibility(letterId, userId, visibility.name(), now);
        if (updated == 0) {
            throw new ApiException(ErrorCode.CONFLICT);
        }
        letter.setVisibility(visibility.name());
        letter.setUpdatedAt(now);
        return toView(letter);
    }

    @Transactional(readOnly = true)
    public long unreadCount(String userId) {
        return letterMapper.countUnreadByAuthor(userId);
    }

    private void createAiTask(LetterEntity letter, Instant now) {
        long jitterMillis = Math.max(0L, properties.getAi().getJitter().toMillis());
        long randomOffset = jitterMillis == 0
                ? 0L
                : ThreadLocalRandom.current().nextLong(jitterMillis);
        Instant deadline = now.plus(properties.getAi().getDeadline());
        Instant dueAt = now.plus(properties.getAi().getDelay()).plusMillis(randomOffset);
        if (!dueAt.isBefore(deadline)) {
            dueAt = deadline.minusSeconds(1);
        }
        AiReplyTaskEntity task = new AiReplyTaskEntity();
        task.setId(tokenService.newId());
        task.setLetterId(letter.getId());
        task.setDueAt(dueAt);
        task.setDeadlineAt(deadline);
        task.setStatus(TaskStatus.PENDING.name());
        task.setAttempts(0);
        task.setCreatedAt(now);
        task.setUpdatedAt(now);
        aiReplyTaskMapper.insert(task);
    }

    private LetterEntity requireOwned(String userId, String letterId) {
        LetterEntity letter = letterMapper.selectLetterById(letterId);
        if (letter == null) {
            throw new ApiException(ErrorCode.LETTER_NOT_FOUND);
        }
        if (!letter.getAuthorId().equals(userId)) {
            throw new ApiException(ErrorCode.LETTER_FORBIDDEN);
        }
        return letter;
    }

    private LetterView toView(LetterEntity letter) {
        ReplyEntity reply = replyMapper.selectByLetterId(letter.getId());
        LetterThankEntity thank = letterThankMapper.selectOne(new LambdaQueryWrapper<LetterThankEntity>()
                .eq(LetterThankEntity::getLetterId, letter.getId())
                .last("LIMIT 1"));
        ReplyView replyView = reply == null ? null : new ReplyView(
                reply.getContent(),
                ReplySource.valueOf(reply.getSource()),
                reply.getCreatedAt(),
                reply.getReadAt());
        ThanksView thanksView = thank == null ? null : new ThanksView(thank.getMessage(), thank.getCreatedAt());
        return new LetterView(
                letter.getId(),
                letter.getPenName(),
                Tag.valueOf(letter.getTag()),
                Paper.valueOf(letter.getPaper()),
                letter.getContent(),
                Boolean.TRUE.equals(letter.getListenOnly()),
                Visibility.valueOf(letter.getVisibility()),
                Boolean.TRUE.equals(letter.getAllowAiFallback()),
                LetterStatus.valueOf(letter.getStatus()),
                letter.getCreatedAt(),
                letter.getRepliedAt(),
                replyView,
                thanksView);
    }

    private int normalizeLimit(int limit) {
        if (limit <= 0) {
            return DEFAULT_PAGE_SIZE;
        }
        if (limit > MAX_PAGE_SIZE) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "单页数量不能超过 50");
        }
        return limit;
    }

    private String parseStatus(String statusValue) {
        if (statusValue == null || statusValue.isBlank()) {
            return null;
        }
        try {
            return LetterStatus.valueOf(statusValue.trim().toUpperCase()).name();
        } catch (IllegalArgumentException exception) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "信件状态筛选值不正确");
        }
    }
}
