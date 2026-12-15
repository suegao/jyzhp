package com.jyzhp.namiya;

import org.mybatis.spring.annotation.MapperScan;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
@MapperScan("com.jyzhp.namiya.mapper")
@EnableScheduling
public class NamiyaApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(NamiyaApiApplication.class, args);
    }
}
