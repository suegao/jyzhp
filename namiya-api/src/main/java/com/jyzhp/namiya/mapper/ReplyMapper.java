package com.jyzhp.namiya.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.jyzhp.namiya.entity.ReplyEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.time.Instant;

@Mapper
public interface ReplyMapper extends BaseMapper<ReplyEntity> {

    @Select("SELECT id, letter_id, source, responder_id, content, read_at, created_at "
            + "FROM replies WHERE letter_id = #{letterId}")
    ReplyEntity selectByLetterId(@Param("letterId") String letterId);

    @Update("UPDATE replies SET read_at = #{now} WHERE letter_id = #{letterId} AND read_at IS NULL")
    int markRead(@Param("letterId") String letterId, @Param("now") Instant now);
}
