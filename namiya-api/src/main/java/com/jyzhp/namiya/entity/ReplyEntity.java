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
@TableName("replies")
public class ReplyEntity {

    @TableId(type = IdType.INPUT)
    private String id;
    private String letterId;
    private String source;
    private String responderId;
    private String content;
    private Instant readAt;
    private Instant createdAt;
}
