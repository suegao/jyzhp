package com.jyzhp.namiya.dto;

import lombok.Getter;
import lombok.Setter;

import java.time.Instant;

@Getter
@Setter
public class EchoRow {

    private String id;
    private String penName;
    private String tag;
    private String paper;
    private String content;
    private Boolean listenOnly;
    private Instant repliedAt;
    private String replyContent;
    private String replySource;
    private Instant replyCreatedAt;
}
