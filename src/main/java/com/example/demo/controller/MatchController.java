package com.example.demo.controller;

import java.util.List;
import java.util.Map;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/matches")
public class MatchController {

    @GetMapping
    public List<Map<String, Object>> getMatches() {

        return List.of(
            Map.of(
                "id", "demo",
                "name", "India vs Australia",
                "status", "LIVE",
                "venue", "Melbourne Cricket Ground",
                "score", "125/3",
                "overs", "15.2"
            )
        );
    }
}