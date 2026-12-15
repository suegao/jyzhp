package com.jyzhp.namiya.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.jyzhp.namiya.dto.EchoRow;
import com.jyzhp.namiya.entity.LetterEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.Instant;
import java.util.List;

@Mapper
public interface LetterMapper extends BaseMapper<LetterEntity> {

    String LETTER_COLUMNS = "id, author_id, pen_name, tag, paper, content, is_listen_only, visibility, "
            + "is_allow_ai_fallback, status, claimed_by, claim_token_hash, claim_expires_at, "
            + "created_at, updated_at, replied_at, version";

    @Select("SELECT " + LETTER_COLUMNS + " FROM letters WHERE id = #{id}")
    LetterEntity selectLetterById(@Param("id") String id);

    @Select("SELECT " + LETTER_COLUMNS + " FROM letters "
            + "WHERE status = 'WAITING' AND author_id <> #{userId} "
            + "AND (claimed_by IS NULL OR claim_expires_at < #{now}) "
            + "ORDER BY RAND() LIMIT #{limit}")
    List<LetterEntity> selectRandomCandidates(@Param("userId") String userId,
                                               @Param("now") Instant now,
                                               @Param("limit") int limit);

    @Update("UPDATE letters SET claimed_by = NULL, claim_token_hash = NULL, claim_expires_at = NULL, "
            + "version = version + 1, updated_at = #{now} "
            + "WHERE claimed_by = #{userId} AND status = 'WAITING'")
    int releaseClaimsByUser(@Param("userId") String userId, @Param("now") Instant now);

    @Update("UPDATE letters SET claimed_by = #{userId}, claim_token_hash = #{tokenHash}, "
            + "claim_expires_at = #{expiresAt}, version = version + 1, updated_at = #{now} "
            + "WHERE id = #{id} AND status = 'WAITING' AND version = #{version} "
            + "AND (claimed_by IS NULL OR claim_expires_at < #{now})")
    int claimLetter(@Param("id") String id,
                    @Param("userId") String userId,
                    @Param("tokenHash") String tokenHash,
                    @Param("expiresAt") Instant expiresAt,
                    @Param("now") Instant now,
                    @Param("version") int version);

    @Update("UPDATE letters SET claimed_by = NULL, claim_token_hash = NULL, claim_expires_at = NULL, "
            + "version = version + 1, updated_at = #{now} "
            + "WHERE id = #{id} AND claimed_by = #{userId} AND status = 'WAITING'")
    int releaseClaim(@Param("id") String id, @Param("userId") String userId, @Param("now") Instant now);

    @Update("UPDATE letters SET status = 'REPLIED', replied_at = #{now}, claimed_by = NULL, "
            + "claim_token_hash = NULL, claim_expires_at = NULL, version = version + 1, updated_at = #{now} "
            + "WHERE id = #{id} AND status = 'WAITING' AND author_id <> #{responderId} "
            + "AND claimed_by = #{responderId} AND claim_token_hash = #{tokenHash} "
            + "AND claim_expires_at > #{now}")
    int markRepliedByHuman(@Param("id") String id,
                           @Param("responderId") String responderId,
                           @Param("tokenHash") String tokenHash,
                           @Param("now") Instant now);

    @Update("UPDATE letters SET status = 'REPLIED', replied_at = #{now}, claimed_by = NULL, "
            + "claim_token_hash = NULL, claim_expires_at = NULL, version = version + 1, updated_at = #{now} "
            + "WHERE id = #{id} AND status = 'WAITING'")
    int markRepliedByAi(@Param("id") String id, @Param("now") Instant now);

    @Update("UPDATE letters SET visibility = #{visibility}, version = version + 1, updated_at = #{now} "
            + "WHERE id = #{id} AND author_id = #{authorId} AND status = 'REPLIED'")
    int updateVisibility(@Param("id") String id,
                         @Param("authorId") String authorId,
                         @Param("visibility") String visibility,
                         @Param("now") Instant now);

    @Select("""
            <script>
            SELECT id, author_id, pen_name, tag, paper, content, is_listen_only, visibility,
                   is_allow_ai_fallback, status, claimed_by, claim_token_hash, claim_expires_at,
                   created_at, updated_at, replied_at, version
            FROM letters
            WHERE author_id = #{authorId}
            <if test="status != null">
                AND status = #{status}
            </if>
            <if test="cursorCreatedAt != null">
                AND (created_at &lt; #{cursorCreatedAt} OR (created_at = #{cursorCreatedAt} AND id &lt; #{cursorId}))
            </if>
            ORDER BY created_at DESC, id DESC
            LIMIT #{limit}
            </script>
            """)
    List<LetterEntity> selectMine(@Param("authorId") String authorId,
                                  @Param("status") String status,
                                  @Param("cursorCreatedAt") Instant cursorCreatedAt,
                                  @Param("cursorId") String cursorId,
                                  @Param("limit") int limit);

    @Select("""
            <script>
            SELECT l.id, l.pen_name, l.tag, l.paper, l.content, l.is_listen_only, l.replied_at,
                   r.content AS reply_content, r.source AS reply_source, r.created_at AS reply_created_at
            FROM letters l
            JOIN replies r ON r.letter_id = l.id
            WHERE l.visibility = 'PUBLIC' AND l.status = 'REPLIED'
            <if test="cursorRepliedAt != null">
                AND (l.replied_at &lt; #{cursorRepliedAt} OR (l.replied_at = #{cursorRepliedAt} AND l.id &lt; #{cursorId}))
            </if>
            ORDER BY l.replied_at DESC, l.id DESC
            LIMIT #{limit}
            </script>
            """)
    List<EchoRow> selectEchoPage(@Param("cursorRepliedAt") Instant cursorRepliedAt,
                                 @Param("cursorId") String cursorId,
                                 @Param("limit") int limit);

    @Select("SELECT COUNT(*) FROM letters l JOIN replies r ON r.letter_id = l.id "
            + "WHERE l.author_id = #{authorId} AND r.read_at IS NULL")
    long countUnreadByAuthor(@Param("authorId") String authorId);
}
