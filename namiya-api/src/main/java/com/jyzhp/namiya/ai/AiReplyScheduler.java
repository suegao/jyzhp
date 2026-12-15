package com.jyzhp.namiya.ai;

import com.jyzhp.namiya.ai.AiReplyGenerator.AiReplyInput;
import com.jyzhp.namiya.config.AppProperties;
import com.jyzhp.namiya.domain.LetterStatus;
import com.jyzhp.namiya.domain.Tag;
import com.jyzhp.namiya.entity.AiReplyTaskEntity;
import com.jyzhp.namiya.entity.LetterEntity;
import com.jyzhp.namiya.mapper.AiReplyTaskMapper;
import com.jyzhp.namiya.mapper.LetterMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.Clock;
import java.time.Duration;
import java.time.Instant;
import java.util.List;

@Service
@ConditionalOnProperty(prefix = "app.ai", name = "enabled", havingValue = "true", matchIfMissing = true)
public class AiReplyScheduler {

    private static final Logger log = LoggerFactory.getLogger(AiReplyScheduler.class);
    private static final int TASK_BATCH = 10;

    private final AiReplyTaskMapper aiReplyTaskMapper;
    private final LetterMapper letterMapper;
    private final AiReplyGenerator generator;
    private final AiOutputGuard outputGuard;
    private final AiReplyFinalizer finalizer;
    private final AppProperties properties;
    private final Clock clock;

    public AiReplyScheduler(AiReplyTaskMapper aiReplyTaskMapper,
                            LetterMapper letterMapper,
                            AiReplyGenerator generator,
                            AiOutputGuard outputGuard,
                            AiReplyFinalizer finalizer,
                            AppProperties properties,
                            Clock clock) {
        this.aiReplyTaskMapper = aiReplyTaskMapper;
        this.letterMapper = letterMapper;
        this.generator = generator;
        this.outputGuard = outputGuard;
        this.finalizer = finalizer;
        this.properties = properties;
        this.clock = clock;
    }

    @Scheduled(fixedDelayString = "${app.ai.poll-interval-ms:30000}",
            initialDelayString = "${app.ai.initial-delay-ms:15000}")
    public void tick() {
        processDueTasks();
    }

    public int processDueTasks() {
        Instant now = clock.instant();
        aiReplyTaskMapper.recoverStale(now);
        List<AiReplyTaskEntity> tasks = aiReplyTaskMapper.selectDue(now, TASK_BATCH);
        int processed = 0;
        for (AiReplyTaskEntity task : tasks) {
            Instant lockedUntil = now.plus(properties.getAi().getLockDuration());
            if (aiReplyTaskMapper.claimTask(task.getId(), now, lockedUntil) != 1) {
                continue;
            }
            processed++;
            int attempts = (task.getAttempts() == null ? 0 : task.getAttempts()) + 1;
            task.setAttempts(attempts);
            try {
                LetterEntity letter = letterMapper.selectLetterById(task.getLetterId());
                if (letter == null || !LetterStatus.WAITING.name().equals(letter.getStatus())) {
                    aiReplyTaskMapper.markCancelled(task.getId(), clock.instant());
                    continue;
                }
                String content = outputGuard.check(generator.generate(new AiReplyInput(
                        letter.getPenName(),
                        Tag.valueOf(letter.getTag()).getLabel(),
                        letter.getContent(),
                        Boolean.TRUE.equals(letter.getListenOnly()))));
                finalizer.finalizeReply(task, content);
            } catch (DataIntegrityViolationException exception) {
                // 真人回信或另一个执行者抢先写入时，唯一约束会抛错，这里静默取消 AI 任务。
                aiReplyTaskMapper.cancelByLetter(task.getLetterId(), clock.instant());
            } catch (RuntimeException exception) {
                handleFailure(task, exception);
            }
        }
        return processed;
    }

    private void handleFailure(AiReplyTaskEntity task, RuntimeException exception) {
        Instant now = clock.instant();
        String error = exception.getClass().getSimpleName();
        int maxAttempts = properties.getAi().getMaxAttempts();
        if (task.getAttempts() >= maxAttempts) {
            aiReplyTaskMapper.markFailed(task.getId(), now, truncate(error));
            log.warn("AI reply task failed permanently, taskId={}, letterId={}, attempts={}",
                    task.getId(), task.getLetterId(), task.getAttempts());
            return;
        }
        Duration backoff = backoffFor(task.getAttempts());
        Instant nextAttemptAt = now.plus(backoff);
        if (!nextAttemptAt.isBefore(task.getDeadlineAt())) {
            aiReplyTaskMapper.markFailed(task.getId(), now, truncate(error));
            log.warn("AI reply task reached deadline, taskId={}, letterId={}, attempts={}",
                    task.getId(), task.getLetterId(), task.getAttempts());
            return;
        }
        aiReplyTaskMapper.reschedule(task.getId(), now, nextAttemptAt, truncate(error));
        log.warn("AI reply task will retry, taskId={}, letterId={}, attempts={}, error={}",
                task.getId(), task.getLetterId(), task.getAttempts(), error);
    }

    private Duration backoffFor(int attempts) {
        if (attempts <= 1) {
            return Duration.ofMinutes(1);
        }
        if (attempts == 2) {
            return Duration.ofMinutes(5);
        }
        return Duration.ofMinutes(15);
    }

    private String truncate(String value) {
        if (value == null) {
            return null;
        }
        return value.length() <= 200 ? value : value.substring(0, 200);
    }
}
