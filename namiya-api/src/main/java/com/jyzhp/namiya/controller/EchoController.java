package com.jyzhp.namiya.controller;

import com.jyzhp.namiya.common.ApiResponse;
import com.jyzhp.namiya.dto.CursorPage;
import com.jyzhp.namiya.dto.EchoDtos.EchoLetterView;
import com.jyzhp.namiya.service.EchoService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/echo-wall")
public class EchoController {

    private final EchoService echoService;

    public EchoController(EchoService echoService) {
        this.echoService = echoService;
    }

    @GetMapping
    public ApiResponse<CursorPage<EchoLetterView>> page(@RequestParam(required = false) String cursor,
                                                         @RequestParam(defaultValue = "20") int limit) {
        return ApiResponse.ok(echoService.page(cursor, limit));
    }
}
