package com.jyzhp.namiya.service;

import com.jyzhp.namiya.common.ApiException;
import com.jyzhp.namiya.common.CursorCodec;
import com.jyzhp.namiya.common.ErrorCode;
import com.jyzhp.namiya.domain.Paper;
import com.jyzhp.namiya.domain.ReplySource;
import com.jyzhp.namiya.domain.Tag;
import com.jyzhp.namiya.dto.CursorPage;
import com.jyzhp.namiya.dto.EchoDtos.EchoLetterView;
import com.jyzhp.namiya.dto.EchoDtos.EchoReplyView;
import com.jyzhp.namiya.dto.EchoRow;
import com.jyzhp.namiya.mapper.LetterMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
public class EchoService {

    private static final int MAX_PAGE_SIZE = 50;
    private static final int DEFAULT_PAGE_SIZE = 20;

    private final LetterMapper letterMapper;

    public EchoService(LetterMapper letterMapper) {
        this.letterMapper = letterMapper;
    }

    @Transactional(readOnly = true)
    public CursorPage<EchoLetterView> page(String cursor, int limit) {
        int pageSize = normalizeLimit(limit);
        CursorCodec.Cursor decoded = CursorCodec.decode(cursor);
        List<EchoRow> rows = letterMapper.selectEchoPage(
                decoded == null ? null : decoded.instant(),
                decoded == null ? null : decoded.id(),
                pageSize + 1);
        boolean hasMore = rows.size() > pageSize;
        List<EchoRow> pageRows = hasMore ? new ArrayList<>(rows.subList(0, pageSize)) : rows;
        String nextCursor = null;
        if (hasMore && !pageRows.isEmpty()) {
            EchoRow last = pageRows.get(pageRows.size() - 1);
            nextCursor = CursorCodec.encode(last.getRepliedAt(), last.getId());
        }
        List<EchoLetterView> items = pageRows.stream().map(row -> new EchoLetterView(
                row.getId(),
                row.getPenName(),
                Tag.valueOf(row.getTag()),
                Paper.valueOf(row.getPaper()),
                row.getContent(),
                Boolean.TRUE.equals(row.getListenOnly()),
                row.getRepliedAt(),
                new EchoReplyView(
                        row.getReplyContent(),
                        ReplySource.valueOf(row.getReplySource()),
                        row.getReplyCreatedAt()))
        ).toList();
        return new CursorPage<>(items, nextCursor);
    }

    private int normalizeLimit(int limit) {
        if (limit <= 0) {
            return DEFAULT_PAGE_SIZE;
        }
        if (limit > MAX_PAGE_SIZE) {
            throw new ApiException(ErrorCode.VALIDATION_FAILED, "单页数量不能超过 50");
        }
        return limit;
    }
}
