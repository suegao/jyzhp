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
@TableName("users")
public class UserEntity {

    @TableId(type = IdType.INPUT)
    private String id;
    private String email;
    private String passwordHash;
    private String status;
    private Instant createdAt;
    private Instant updatedAt;
}
