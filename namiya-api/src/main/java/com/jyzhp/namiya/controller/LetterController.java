package com.jyzhp.namiya.controller;

import com.jyzhp.namiya.common.ApiResponse;
import com.jyzhp.namiya.dto.CursorPage;
import com.jyzhp.namiya.dto.LetterDtos.CreateLetterRequest;
import com.jyzhp.namiya.dto.LetterDtos.CreateLetterResponse;
import com.jyzhp.namiya.dto.LetterDtos.LetterView;
import com.jyzhp.namiya.dto.LetterDtos.ThanksRequest;
import com.jyzhp.namiya.dto.LetterDtos.UnreadCountResponse;
import com.jyzhp.namiya.dto.LetterDtos.VisibilityRequest;
import com.jyzhp.namiya.service.LetterService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/letters")
public class LetterController {

    private final LetterService letterService;

    public LetterController(LetterService letterService) {
        this.letterService = letterService;
    }

    @PostMapping
    public ApiResponse<CreateLetterResponse> create(@AuthenticationPrincipal Jwt jwt,
                                                    @Valid @RequestBody CreateLetterRequest request) {
        return ApiResponse.ok(letterService.create(jwt.getSubject(), request));
    }

    @GetMapping("/mine")
    public ApiResponse<CursorPage<LetterView>> mine(@AuthenticationPrincipal Jwt jwt,
                                                    @RequestParam(required = false) String status,
                                                    @RequestParam(required = false) String cursor,
                                                    @RequestParam(defaultValue = "20") int limit) {
        return ApiResponse.ok(letterService.mine(jwt.getSubject(), status, cursor, limit));
    }

    @GetMapping("/unread-count")
    public ApiResponse<UnreadCountResponse> unreadCount(@AuthenticationPrincipal Jwt jwt) {
        return ApiResponse.ok(new UnreadCountResponse(letterService.unreadCount(jwt.getSubject())));
    }

    @GetMapping("/{id}")
    public ApiResponse<LetterView> detail(@AuthenticationPrincipal Jwt jwt, @PathVariable String id) {
        return ApiResponse.ok(letterService.getOwned(jwt.getSubject(), id));
    }

    @PostMapping("/{id}/read")
    public ApiResponse<LetterView> markRead(@AuthenticationPrincipal Jwt jwt, @PathVariable String id) {
        return ApiResponse.ok(letterService.markRead(jwt.getSubject(), id));
    }

    @PostMapping("/{id}/thanks")
    public ApiResponse<LetterView> addThanks(@AuthenticationPrincipal Jwt jwt,
                                             @PathVariable String id,
                                             @Valid @RequestBody ThanksRequest request) {
        return ApiResponse.ok(letterService.addThanks(jwt.getSubject(), id, request.message()));
    }

    @PatchMapping("/{id}/visibility")
    public ApiResponse<LetterView> updateVisibility(@AuthenticationPrincipal Jwt jwt,
                                                    @PathVariable String id,
                                                    @Valid @RequestBody VisibilityRequest request) {
        return ApiResponse.ok(letterService.updateVisibility(jwt.getSubject(), id, request.visibility()));
    }
}
