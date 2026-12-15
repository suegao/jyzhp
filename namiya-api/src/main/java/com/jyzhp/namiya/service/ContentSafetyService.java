package com.jyzhp.namiya.service;

import com.jyzhp.namiya.common.ApiException;
import com.jyzhp.namiya.common.ErrorCode;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class ContentSafetyService {

    private static final List<String> BLOCKED_REPLY_PHRASES = List.of(
            "去死", "自杀吧", "活该", "废物", "你该死", "不如死了", "结束生命吧");

    public void assertSafeReply(String content) {
        for (String phrase : BLOCKED_REPLY_PHRASES) {
            if (content.contains(phrase)) {
                throw new ApiException(ErrorCode.VALIDATION_FAILED, "回信内容需要更温和一些，请换一种表达");
            }
        }
    }
}
