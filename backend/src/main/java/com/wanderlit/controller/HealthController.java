package com.wanderlit.controller;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class HealthController {

    private final JdbcTemplate jdbcTemplate;

    public HealthController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping("/api/db-health")
    public Map<String, Object> databaseHealth() {

        String database = jdbcTemplate.queryForObject(
            "SELECT current_database()",
            String.class
        );

        Integer result = jdbcTemplate.queryForObject(
            "SELECT 1",
            Integer.class
        );

        return Map.of(
            "backend", "RUNNING",
            "database", database,
            "connection", result == 1 ? "CONNECTED" : "FAILED"
        );
    }
}