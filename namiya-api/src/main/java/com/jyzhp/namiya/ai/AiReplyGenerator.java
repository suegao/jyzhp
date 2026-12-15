package com.jyzhp.namiya.ai;

public interface AiReplyGenerator {

    String generate(AiReplyInput input);

    record AiReplyInput(String penName, String tagLabel, String content, boolean listenOnly) {
    }
}
