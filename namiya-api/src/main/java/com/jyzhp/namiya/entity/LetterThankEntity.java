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
@TableName("letter_thanks")
public class LetterThankEntity {

    @TableId(type = IdType.INPUT)
    private String id;
    private String letterId;
    private String authorId;
    private String message;
    private Instant createdAt;
}
