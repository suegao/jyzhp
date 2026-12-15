package com.jyzhp.namiya;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.jyzhp.namiya.ai.AiReplyScheduler;
import com.jyzhp.namiya.domain.Visibility;
import com.jyzhp.namiya.entity.AiReplyTaskEntity;
import com.jyzhp.namiya.entity.LetterEntity;
import com.jyzhp.namiya.mapper.AiReplyTaskMapper;
import com.jyzhp.namiya.mapper.LetterMapper;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class NamiyaFlowIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private AiReplyScheduler aiReplyScheduler;

    @Autowired
    private LetterMapper letterMapper;

    @Autowired
    private AiReplyTaskMapper aiReplyTaskMapper;

    @Test
    void humanReplyMarksReadThanksAndPublishesToEchoWall() throws Exception {
        Session author = register("author");
        Session responder = register("responder");
        String letterId = createLetter(author, "毕业第三年，我还在寻找自己的方向。", Visibility.PRIVATE, false, false);

        mockMvc.perform(post("/api/v1/desk/draw").header("Authorization", bearer(author)))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error.code").value("NO_LETTER_AVAILABLE"));

        MvcResult drawResult = mockMvc.perform(post("/api/v1/desk/draw").header("Authorization", bearer(responder)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.letter.id").value(letterId))
                .andReturn();
        JsonNode drawData = data(drawResult);
        String claimToken = drawData.path("claimToken").asText();

        mockMvc.perform(post("/api/v1/desk/letters/{id}/reply", letterId)
                        .header("Authorization", bearer(responder))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("content", "谢谢你把心事写下来，你已经在认真生活了。", "claimToken", claimToken))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.letterId").value(letterId));

        mockMvc.perform(post("/api/v1/desk/letters/{id}/reply", letterId)
                        .header("Authorization", bearer(responder))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("content", "第二封回信不应该成功，这里再写长一点。", "claimToken", claimToken))))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error.code").value("LETTER_ALREADY_REPLIED"));

        mockMvc.perform(get("/api/v1/letters/mine").header("Authorization", bearer(author)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id").value(letterId))
                .andExpect(jsonPath("$.data.items[0].status").value("REPLIED"))
                .andExpect(jsonPath("$.data.items[0].reply.source").value("HUMAN"))
                .andExpect(jsonPath("$.data.items[0].reply.readAt").doesNotExist())
                .andExpect(jsonPath("$.data.items[0].visibility").value("PRIVATE"));

        mockMvc.perform(post("/api/v1/letters/{id}/read", letterId).header("Authorization", bearer(author)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.reply.readAt").isNotEmpty());

        mockMvc.perform(post("/api/v1/letters/{id}/thanks", letterId)
                        .header("Authorization", bearer(author))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("message", "谢谢你，读完心里平静了很多。"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.thanks.message").value("谢谢你，读完心里平静了很多。"));

        mockMvc.perform(get("/api/v1/echo-wall"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items").isEmpty());

        mockMvc.perform(patch("/api/v1/letters/{id}/visibility", letterId)
                        .header("Authorization", bearer(author))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("visibility", "PUBLIC"))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.visibility").value("PUBLIC"));

        MvcResult echoResult = mockMvc.perform(get("/api/v1/echo-wall"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id").value(letterId))
                .andExpect(jsonPath("$.data.items[0].penName").value("测试笔名"))
                .andExpect(jsonPath("$.data.items[0].reply.content").isNotEmpty())
                .andReturn();
        String echoJson = echoResult.getResponse().getContentAsString(StandardCharsets.UTF_8);
        assertThat(echoJson).doesNotContain(author.email());
        assertThat(echoJson).doesNotContain("authorId");
        assertThat(echoJson).doesNotContain("responderId");
    }

    @Test
    void crisisContentIsRejectedAndNotPersisted() throws Exception {
        Session author = register("crisis");
        String content = "我最近真的不想活了，觉得很累。";

        mockMvc.perform(post("/api/v1/letters")
                        .header("Authorization", bearer(author))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(letterJson(content, Visibility.PRIVATE, false, false)))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.error.code").value("CRISIS_SUPPORT_REQUIRED"))
                .andExpect(jsonPath("$.error.details.resources[0].number").isNotEmpty());

        Long count = letterMapper.selectCount(new LambdaQueryWrapper<LetterEntity>()
                .eq(LetterEntity::getContent, content));
        assertThat(count).isZero();
    }

    @Test
    void aiFallbackCreatesLabeledReplyWhenNobodyAnswers() throws Exception {
        Session author = register("ai");
        String letterId = createLetter(author, "换了一个城市生活，偶尔还是会觉得孤单。", Visibility.PRIVATE, false, true);

        int processed = aiReplyScheduler.processDueTasks();
        assertThat(processed).isPositive();

        mockMvc.perform(get("/api/v1/letters/mine").header("Authorization", bearer(author)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].id").value(letterId))
                .andExpect(jsonPath("$.data.items[0].status").value("REPLIED"))
                .andExpect(jsonPath("$.data.items[0].reply.source").value("AI"));
    }

    @Test
    void humanReplyCancelsPendingAiTask() throws Exception {
        Session author = register("human-wins");
        Session responder = register("helper");
        String letterId = createLetter(author, "最近在准备一个很重要的决定，有点不安。", Visibility.PRIVATE, false, true);

        MvcResult drawResult = mockMvc.perform(post("/api/v1/desk/draw").header("Authorization", bearer(responder)))
                .andExpect(status().isOk())
                .andReturn();
        String claimToken = data(drawResult).path("claimToken").asText();

        mockMvc.perform(post("/api/v1/desk/letters/{id}/reply", letterId)
                        .header("Authorization", bearer(responder))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("content", "面对重要决定会不安很自然，你已经准备得很认真。", "claimToken", claimToken))))
                .andExpect(status().isOk());

        aiReplyScheduler.processDueTasks();

        mockMvc.perform(get("/api/v1/letters/mine").header("Authorization", bearer(author)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.items[0].reply.source").value("HUMAN"));

        AiReplyTaskEntity task = aiReplyTaskMapper.selectOne(new LambdaQueryWrapper<AiReplyTaskEntity>()
                .eq(AiReplyTaskEntity::getLetterId, letterId));
        assertThat(task).isNotNull();
        assertThat(task.getStatus()).isEqualTo("CANCELLED");
    }

    @Test
    void refreshTokenRotatesAndIsHttpOnly() throws Exception {
        Session author = register("refresh");
        assertThat(author.refreshCookie().isHttpOnly()).isTrue();

        MvcResult refreshed = mockMvc.perform(post("/api/v1/auth/refresh")
                        .cookie(author.refreshCookie()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
                .andReturn();
        Cookie rotated = refreshed.getResponse().getCookie("namiya_refresh");
        assertThat(rotated).isNotNull();
        assertThat(rotated.getValue()).isNotEqualTo(author.refreshCookie().getValue());
    }

    private Session register(String prefix) throws Exception {
        String email = prefix + "-" + UUID.randomUUID() + "@example.com";
        MvcResult result = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(json(Map.of("email", email, "password", "password123"))))
                .andExpect(status().isOk())
                .andReturn();
        JsonNode data = data(result);
        Cookie cookie = result.getResponse().getCookie("namiya_refresh");
        assertThat(cookie).isNotNull();
        return new Session(data.path("accessToken").asText(), cookie, email);
    }

    private String createLetter(Session session,
                                String content,
                                Visibility visibility,
                                boolean listenOnly,
                                boolean allowAiFallback) throws Exception {
        MvcResult result = mockMvc.perform(post("/api/v1/letters")
                        .header("Authorization", bearer(session))
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(letterJson(content, visibility, listenOnly, allowAiFallback)))
                .andExpect(status().isOk())
                .andReturn();
        return data(result).path("id").asText();
    }

    private String letterJson(String content, Visibility visibility, boolean listenOnly, boolean allowAiFallback)
            throws Exception {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("penName", "测试笔名");
        body.put("tag", "CONFUSED");
        body.put("paper", "XUAN");
        body.put("content", content);
        body.put("listenOnly", listenOnly);
        body.put("visibility", visibility.name());
        body.put("allowAiFallback", allowAiFallback);
        return json(body);
    }

    private JsonNode data(MvcResult result) throws Exception {
        return objectMapper.readTree(result.getResponse().getContentAsString(StandardCharsets.UTF_8)).path("data");
    }

    private String json(Object value) throws Exception {
        return objectMapper.writeValueAsString(value);
    }

    private String bearer(Session session) {
        return "Bearer " + session.accessToken();
    }

    private record Session(String accessToken, Cookie refreshCookie, String email) {
    }
}
