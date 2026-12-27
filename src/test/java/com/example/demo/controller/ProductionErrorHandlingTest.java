package com.example.demo.controller;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Map;

import org.junit.jupiter.api.Test;
import org.springframework.dao.DataAccessResourceFailureException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;

class ProductionErrorHandlingTest {

    @Test
    void healthCheckReportsDatabaseConnectivity() {
        JdbcTemplate jdbcTemplate = org.mockito.Mockito.mock(JdbcTemplate.class);
        when(jdbcTemplate.queryForObject("SELECT 1", Integer.class)).thenReturn(1);

        ResponseEntity<Map<String, String>> response =
                new HealthController(jdbcTemplate).health();

        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertEquals(Map.of("status", "ok", "database", "ok"), response.getBody());
        verify(jdbcTemplate).queryForObject("SELECT 1", Integer.class);
    }

    @Test
    void healthCheckDoesNotExposeDatabaseFailureDetails() {
        JdbcTemplate jdbcTemplate = org.mockito.Mockito.mock(JdbcTemplate.class);
        when(jdbcTemplate.queryForObject("SELECT 1", Integer.class))
                .thenThrow(new DataAccessResourceFailureException("private connection detail"));

        ResponseEntity<Map<String, String>> response =
                new HealthController(jdbcTemplate).health();

        assertEquals(HttpStatus.SERVICE_UNAVAILABLE, response.getStatusCode());
        assertEquals(
                Map.of("status", "unavailable", "database", "unavailable"),
                response.getBody());
        assertFalse(response.getBody().toString().contains("private connection detail"));
    }

    @Test
    void unexpectedApiErrorsUseSafeGenericResponse() {
        String internalDetail = "private connection detail";
        ResponseEntity<Map<String, Object>> response =
                new ApiExceptionHandler().handleUnexpectedFailure(
                        new IllegalStateException(internalDetail));

        assertEquals(HttpStatus.INTERNAL_SERVER_ERROR, response.getStatusCode());
        assertFalse(response.getBody().toString().contains(internalDetail));
        assertEquals(
                "The request could not be completed right now.",
                response.getBody().get("message"));
    }
}
