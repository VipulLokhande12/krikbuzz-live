package com.example.demo.controller;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class ApiExceptionHandler {

    private static final Logger logger =
            LoggerFactory.getLogger(ApiExceptionHandler.class);

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleResponseStatus(
            ResponseStatusException exception) {
        HttpStatusCode status = exception.getStatusCode();
        String message = switch (status.value()) {
            case 400 -> "The request is invalid.";
            case 401 -> "Authentication failed.";
            case 403 -> "The request is not authorized.";
            case 404 -> "The requested resource was not found.";
            case 409 -> "A resource with that identifier already exists.";
            default -> status.is4xxClientError()
                    ? "The request could not be processed."
                    : "The request could not be completed.";
        };
        return response(status, "Request failed", message);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<Map<String, Object>> handleUnreadableRequest() {
        return response(
                HttpStatus.BAD_REQUEST,
                "Invalid request",
                "The request body is invalid.");
    }

    @ExceptionHandler(DataAccessException.class)
    public ResponseEntity<Map<String, Object>> handleDatabaseFailure(
            DataAccessException exception) {
        logger.error("Database request failed ({})",
                exception.getClass().getSimpleName());
        return response(
                HttpStatus.SERVICE_UNAVAILABLE,
                "Service unavailable",
                "The request could not be completed right now.");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleUnexpectedFailure(
            Exception exception) {
        logger.error("Unhandled API exception.", exception);
        return response(
                HttpStatus.INTERNAL_SERVER_ERROR,
                "Internal server error",
                "The request could not be completed right now.");
    }

    private ResponseEntity<Map<String, Object>> response(
            HttpStatusCode status,
            String error,
            String message) {
        return ResponseEntity.status(status).body(Map.of(
                "status", status.value(),
                "error", error,
                "message", message));
    }
}
