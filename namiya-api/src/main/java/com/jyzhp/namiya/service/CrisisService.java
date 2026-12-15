package com.jyzhp.namiya.service;

import com.jyzhp.namiya.common.ApiException;
import com.jyzhp.namiya.common.ErrorCode;
import com.jyzhp.namiya.config.AppProperties;
import org.springframework.stereotype.Service;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class CrisisService {

    private final AppProperties properties;

    public CrisisService(AppProperties properties) {
        this.properties = properties;
    }

    public boolean containsRisk(String text) {
        if (text == null || text.isBlank()) {
            return false;
        }
        String normalizedText = normalize(text);
        for (String keyword : properties.getCrisis().getKeywords()) {
            String normalizedKeyword = normalize(keyword);
            if (!normalizedKeyword.isEmpty() && normalizedText.contains(normalizedKeyword)) {
                return true;
            }
        }
        return false;
    }

    public void assertSafeLetter(String text) {
        if (containsRisk(text)) {
            Map<String, Object> details = new LinkedHashMap<>();
            details.put("resources", properties.getCrisis().getResources());
            throw new ApiException(
                    ErrorCode.CRISIS_SUPPORT_REQUIRED,
                    ErrorCode.CRISIS_SUPPORT_REQUIRED.getMessage(),
                    null,
                    details);
        }
    }

    public List<Map<String, String>> resources() {
        return properties.getCrisis().getResources().stream()
                .map(resource -> {
                    Map<String, String> result = new LinkedHashMap<>();
                    result.put("label", resource.getLabel());
                    result.put("number", resource.getNumber());
                    return result;
                })
                .toList();
    }

    private String normalize(String value) {
        return value.replaceAll("\\s+", "").toLowerCase();
    }
}
