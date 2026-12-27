package com.example.demo.service;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import com.example.demo.entity.Ball;

@Service
public class SimulatorService {

    private final BallService ballService;
    private final SimpMessagingTemplate messagingTemplate;

    private static final String MATCH_ID = "demo";

    public SimulatorService(
            BallService ballService,
            SimpMessagingTemplate messagingTemplate) {
        this.ballService = ballService;
        this.messagingTemplate = messagingTemplate;
    }

    // fixedDelay: a run never overlaps the previous one in this instance.
    // synchronized: guards against any other in-process caller.
    // Across instances the DB unique key (match_id, seq) rejects duplicates.
    @Scheduled(fixedDelay = 3000)
    public synchronized void generateBall() {

        Ball savedBall;
        try {
            savedBall = ballService.createNextBall(MATCH_ID);
        } catch (DataIntegrityViolationException e) {
            // Another instance took this seq; next tick re-reads max(seq).
            System.out.println("Simulator: seq already taken, skipping this tick");
            return;
        }

        messagingTemplate.convertAndSend(
                "/topic/matches/demo/balls",
                savedBall
        );

        System.out.println("LIVE BALL: " + savedBall.getCommentary());
    }
}