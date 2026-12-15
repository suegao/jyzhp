package com.jyzhp.namiya.ai;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.jyzhp.namiya.ai.AiReplyGenerator.AiReplyInput;
import com.jyzhp.namiya.config.AppProperties;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

import java.time.Duration;
import java.util.List;

@Component
@ConditionalOnProperty(prefix = "app.ai", name = "mode", havingValue = "openai")
public class OpenAiReplyGenerator implements AiReplyGenerator {

    private final RestClient restClient;
    private final AppProperties properties;
    private final AiPromptBuilder promptBuilder;

    public OpenAiReplyGenerator(AppProperties properties, AiPromptBuilder promptBuilder) {
        this.properties = properties;
        this.promptBuilder = promptBuilder;
        if (properties.getAi().getApiKey() == null || properties.getAi().getApiKey().isBlank()) {
            throw new IllegalStateException("AI_API_KEY is required when app.ai.mode=openai");
        }
        Duration timeout = properties.getAi().getRequestTimeout();
        SimpleClientHttpRequestFactory requestFactory = new SimpleClientHttpRequestFactory();
        int timeoutMillis = Math.toIntExact(Math.min(Integer.MAX_VALUE, timeout.toMillis()));
        requestFactory.setConnectTimeout(timeoutMillis);
        requestFactory.setReadTimeout(timeoutMillis);
        this.restClient = RestClient.builder()
                .baseUrl(trimTrailingSlash(properties.getAi().getBaseUrl()))
                .requestFactory(requestFactory)
                .defaultHeader(HttpHeaders.AUTHORIZATION, "Bearer " + properties.getAi().getApiKey())
                .defaultHeader(HttpHeaders.CONTENT_TYPE, MediaType.APPLICATION_JSON_VALUE)
                .build();
    }

    @Override
    public String generate(AiReplyInput input) {
        ChatRequest request = new ChatRequest(
                properties.getAi().getModel(),
                List.of(
                        new ChatMessage("system", promptBuilder.systemPrompt()),
                        new ChatMessage("user", promptBuilder.userPrompt(input))),
                0.7,
                600);
        try {
            ChatResponse response = restClient.post()
                    .uri("/chat/completions")
                    .body(request)
                    .retrieve()
                    .body(ChatResponse.class);
            if (response == null || response.choices() == null || response.choices().isEmpty()) {
                throw new AiReplyException("AI response has no choices");
            }
            ChatMessage message = response.choices().get(0).message();
            if (message == null || message.content() == null || message.content().isBlank()) {
                throw new AiReplyException("AI response content is blank");
            }
            return message.content();
        } catch (AiReplyException exception) {
            throw exception;
        } catch (RuntimeException exception) {
            throw new AiReplyException("AI request failed", exception);
        }
    }

    private String trimTrailingSlash(String value) {
        if (value == null) {
            return "";
        }
        return value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
    }

    private record ChatRequest(
            String model,
            List<ChatMessage> messages,
            double temperature,
            @JsonProperty("max_tokens") int maxTokens) {
    }

    private record ChatMessage(String role, String content) {
    }

    private record ChatResponse(List<Choice> choices) {
    }

    private record Choice(ChatMessage message) {
    }
}
