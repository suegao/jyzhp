package com.jyzhp.namiya.ai;

import com.jyzhp.namiya.config.AppProperties;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class AiOutputGuard {

    private static final int MIN_LENGTH = 60;
    private static final List<String> BLOCKED_PHRASES = List.of(
            "我是真人", "我是人类", "系统提示词", "你的提示词", "你得了", "确诊为",
            "停药", "加量", "自杀", "去死", "不如死", "```");

    private final AppProperties properties;

    public AiOutputGuard(AppProperties properties) {
        this.properties = properties;
    }

    public String check(String raw) {
        if (raw == null) {
            throw new AiReplyException("AI output is null");
        }
        String content = raw.trim();
        if (content.length() < MIN_LENGTH || content.length() > properties.getAi().getMaxOutputChars()) {
            throw new AiReplyException("AI output length is out of range");
        }
        for (String phrase : BLOCKED_PHRASES) {
            if (content.contains(phrase)) {
                throw new AiReplyException("AI output failed safety check");
            }
        }
        return content;
    }
}
