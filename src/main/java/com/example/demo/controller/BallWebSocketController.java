package com.example.demo.controller;

import java.util.List;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Controller;

import com.example.demo.entity.Ball;
import com.example.demo.service.BallService;

@Controller
public class BallWebSocketController {

    private final BallService ballService;

    public BallWebSocketController(BallService ballService) {
        this.ballService = ballService;
    }

    @MessageMapping("/replay")
    public List<Ball> replay(@Payload ReplayRequest request) {
        Integer since = request == null || request.getSince() == null
                ? 0
                : Math.max(request.getSince(), 0);
        String matchId = request == null ? null : request.getMatchId();
        if (matchId == null || matchId.isBlank()) {
            return List.of();
        }
        return ballService.getBalls(matchId, since);
    }

    public static class ReplayRequest {
        private String matchId;
        private Integer since;

        public String getMatchId() {
            return matchId;
        }

        public void setMatchId(String matchId) {
            this.matchId = matchId;
        }

        public Integer getSince() {
            return since;
        }

        public void setSince(Integer since) {
            this.since = since;
        }
    }
}