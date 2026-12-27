package com.example.demo.config;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.util.List;

import org.junit.jupiter.api.Test;

class CorsConfigTest {

    private final CorsConfig corsConfig = new CorsConfig();

    @Test
    void parsesConfiguredOriginsForRestAndWebSocket() {
        assertEquals(
                List.of("https://krikbuzz.example", "https://preview.example"),
                corsConfig.allowedOrigins(
                        " https://krikbuzz.example, https://preview.example "));
    }

    @Test
    void rejectsUnrestrictedWildcardOrigin() {
        assertThrows(
                IllegalArgumentException.class,
                () -> corsConfig.allowedOrigins("https://krikbuzz.example,*"));
    }
}
