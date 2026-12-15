package com.jyzhp.namiya.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@TableName("ai_reply_tasks")
public class AiReplyTaskEntity {

    @TableId(type = IdType.INPUT)
    private String id;
    private String letterId;
    private Instant dueAt;
    private Instant deadlineAt;
    private String status;
    private Integer attempts;
    private Instant nextAttemptAt;
    private Instant lockedUntil;
    private String lastError;
    private Instant createdAt;
    private Instant updatedAt;
}
