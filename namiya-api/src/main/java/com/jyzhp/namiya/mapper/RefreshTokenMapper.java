package com.jyzhp.namiya.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.jyzhp.namiya.entity.RefreshTokenEntity;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

import java.time.Instant;

@Mapper
public interface RefreshTokenMapper extends BaseMapper<RefreshTokenEntity> {

    @Update("UPDATE refresh_tokens SET revoked_at = #{now} WHERE family_id = #{familyId} AND revoked_at IS NULL")
    int revokeFamily(@Param("familyId") String familyId, @Param("now") Instant now);

    @Update("UPDATE refresh_tokens SET revoked_at = #{now} WHERE user_id = #{userId} AND revoked_at IS NULL")
    int revokeAllByUser(@Param("userId") String userId, @Param("now") Instant now);
}
