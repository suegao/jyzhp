package com.jyzhp.namiya.ai;

import com.jyzhp.namiya.domain.LetterStatus;
import com.jyzhp.namiya.domain.ReplySource;
import com.jyzhp.namiya.entity.AiReplyTaskEntity;
import com.jyzhp.namiya.entity.LetterEntity;
import com.jyzhp.namiya.entity.ReplyEntity;
import com.jyzhp.namiya.mapper.AiReplyTaskMapper;
import com.jyzhp.namiya.mapper.LetterMapper;
import com.jyzhp.namiya.mapper.ReplyMapper;
import com.jyzhp.namiya.security.TokenService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Clock;
import java.time.Instant;

@Service
public class AiReplyFinalizer {

    private final LetterMapper letterMapper;
    private final ReplyMapper replyMapper;
    private final AiReplyTaskMapper aiReplyTaskMapper;
    private final TokenService tokenService;
    private final Clock clock;

    public AiReplyFinalizer(LetterMapper letterMapper,
                            ReplyMapper replyMapper,
                            AiReplyTaskMapper aiReplyTaskMapper,
                            TokenService tokenService,
                            Clock clock) {
        this.letterMapper = letterMapper;
        this.replyMapper = replyMapper;
        this.aiReplyTaskMapper = aiReplyTaskMapper;
        this.tokenService = tokenService;
        this.clock = clock;
    }

    @Transactional
    public boolean finalizeReply(AiReplyTaskEntity task, String content) {
        Instant now = clock.instant();
        LetterEntity letter = letterMapper.selectLetterById(task.getLetterId());
        if (letter == null
                || !LetterStatus.WAITING.name().equals(letter.getStatus())
                || replyMapper.selectByLetterId(letter.getId()) != null) {
            aiReplyTaskMapper.markCancelled(task.getId(), now);
            return false;
        }

        int updated = letterMapper.markRepliedByAi(letter.getId(), now);
        if (updated == 0) {
            aiReplyTaskMapper.markCancelled(task.getId(), now);
            return false;
        }

        ReplyEntity reply = new ReplyEntity();
        reply.setId(tokenService.newId());
        reply.setLetterId(letter.getId());
        reply.setSource(ReplySource.AI.name());
        reply.setContent(content);
        reply.setCreatedAt(now);
        replyMapper.insert(reply);

        aiReplyTaskMapper.markSucceeded(task.getId(), now);
        return true;
    }
}
