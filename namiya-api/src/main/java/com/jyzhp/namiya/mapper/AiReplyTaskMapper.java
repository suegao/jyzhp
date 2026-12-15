package com.jyzhp.namiya.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.jyzhp.namiya.entity.AiReplyTaskEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.Instant;
import java.util.List;

@Mapper
public interface AiReplyTaskMapper extends BaseMapper<AiReplyTaskEntity> {

    @Select("SELECT id, letter_id, due_at, deadline_at, status, attempts, next_attempt_at, "
            + "locked_until, last_error, created_at, updated_at FROM ai_reply_tasks "
            + "WHERE status = 'PENDING' AND due_at <= #{now} "
            + "AND (next_attempt_at IS NULL OR next_attempt_at <= #{now}) "
            + "AND deadline_at > #{now} ORDER BY due_at ASC LIMIT #{limit}")
    List<AiReplyTaskEntity> selectDue(@Param("now") Instant now, @Param("limit") int limit);

    @Update("UPDATE ai_reply_tasks SET status = 'PROCESSING', attempts = attempts + 1, "
            + "locked_until = #{lockedUntil}, updated_at = #{now} "
            + "WHERE id = #{id} AND status = 'PENDING' AND due_at <= #{now} "
            + "AND (next_attempt_at IS NULL OR next_attempt_at <= #{now}) AND deadline_at > #{now}")
    int claimTask(@Param("id") String id,
                  @Param("now") Instant now,
                  @Param("lockedUntil") Instant lockedUntil);

    @Update("UPDATE ai_reply_tasks SET status = 'PENDING', locked_until = NULL, "
            + "next_attempt_at = #{now}, updated_at = #{now} "
            + "WHERE status = 'PROCESSING' AND locked_until < #{now}")
    int recoverStale(@Param("now") Instant now);

    @Update("UPDATE ai_reply_tasks SET status = 'CANCELLED', locked_until = NULL, updated_at = #{now} "
            + "WHERE letter_id = #{letterId} AND status IN ('PENDING', 'PROCESSING')")
    int cancelByLetter(@Param("letterId") String letterId, @Param("now") Instant now);

    @Update("UPDATE ai_reply_tasks SET status = 'SUCCEEDED', locked_until = NULL, updated_at = #{now} "
            + "WHERE id = #{id} AND status = 'PROCESSING'")
    int markSucceeded(@Param("id") String id, @Param("now") Instant now);

    @Update("UPDATE ai_reply_tasks SET status = 'CANCELLED', locked_until = NULL, updated_at = #{now} "
            + "WHERE id = #{id} AND status = 'PROCESSING'")
    int markCancelled(@Param("id") String id, @Param("now") Instant now);

    @Update("UPDATE ai_reply_tasks SET status = 'PENDING', locked_until = NULL, "
            + "next_attempt_at = #{nextAttemptAt}, last_error = #{error}, updated_at = #{now} "
            + "WHERE id = #{id} AND status = 'PROCESSING'")
    int reschedule(@Param("id") String id,
                   @Param("now") Instant now,
                   @Param("nextAttemptAt") Instant nextAttemptAt,
                   @Param("error") String error);

    @Update("UPDATE ai_reply_tasks SET status = 'FAILED', locked_until = NULL, "
            + "last_error = #{error}, updated_at = #{now} WHERE id = #{id} AND status = 'PROCESSING'")
    int markFailed(@Param("id") String id, @Param("now") Instant now, @Param("error") String error);
}
