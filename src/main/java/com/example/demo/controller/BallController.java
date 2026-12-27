package com.example.demo.controller;

import java.util.List;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.example.demo.entity.Ball;
import com.example.demo.service.BallService;

@RestController
@RequestMapping("/api/matches/{matchId}/balls")
public class BallController {

    private final BallService ballService;

    public BallController(BallService ballService) {
        this.ballService = ballService;
    }

    @GetMapping
    public List<Ball> getBalls(
            @PathVariable String matchId,
            @RequestParam(defaultValue = "0") Integer since) {

        return ballService.getBalls(matchId, since);
    }
}