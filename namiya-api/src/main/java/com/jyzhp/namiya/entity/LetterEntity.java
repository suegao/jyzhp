package com.jyzhp.namiya.entity;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableField;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
@NoArgsConstructor
@TableName("letters")
public class LetterEntity {

    @TableId(type = IdType.INPUT)
    private String id;
    private String authorId;
    private String penName;
    private String tag;
    private String paper;
    private String content;
    @TableField("is_listen_only")
    private Boolean listenOnly;
    private String visibility;
    @TableField("is_allow_ai_fallback")
    private Boolean allowAiFallback;
    private String status;
    private String claimedBy;
    private String claimTokenHash;
    private Instant claimExpiresAt;
    private Instant createdAt;
    private Instant updatedAt;
    private Instant repliedAt;
    private Integer version;
}
