package com.jyzhp.namiya.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.jyzhp.namiya.entity.UserEntity;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface UserMapper extends BaseMapper<UserEntity> {
}
