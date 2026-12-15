package com.jyzhp.namiya.controller;

import com.jyzhp.namiya.common.ApiResponse;
import com.jyzhp.namiya.dto.DeskDtos.DrawLetterResponse;
import com.jyzhp.namiya.dto.DeskDtos.ReplyRequest;
import com.jyzhp.namiya.dto.DeskDtos.ReplyResponse;
import com.jyzhp.namiya.service.DeskService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/desk")
public class DeskController {

    private final DeskService deskService;

    public DeskController(DeskService deskService) {
        this.deskService = deskService;
    }

    @PostMapping("/draw")
    public ApiResponse<DrawLetterResponse> draw(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.ok(deskService.draw(jwt.getSubject()));
    }

    @PostMapping("/letters/{id}/release")
    public ApiResponse<Void> release(@AuthenticationPrincipal Jwt jwt, @PathVariable String id) {
        deskService.release(jwt.getSubject(), id);
        return ApiResponse.ok(null);
    }

    @PostMapping("/letters/{id}/reply")
    public ApiResponse<ReplyResponse> reply(@AuthenticationPrincipal Jwt jwt,
                                            @PathVariable String id,
                                            @Valid @RequestBody ReplyRequest request) {
        return ApiResponse.ok(deskService.reply(jwt.getSubject(), id, request));
    }
}
