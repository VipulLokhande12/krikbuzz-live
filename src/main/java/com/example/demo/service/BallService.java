package com.example.demo.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.demo.entity.Ball;
import com.example.demo.repository.BallRepository;

@Service
public class BallService {

    private final BallRepository ballRepository;

    public BallService(BallRepository ballRepository) {
        this.ballRepository = ballRepository;
    }

    public List<Ball> getBalls(String matchId, Integer since) {
        return ballRepository
                .findByMatchIdAndSeqGreaterThanOrderBySeqAsc(matchId, since);
    }

    /**
     * Creates the next ball for a match. The seq is always max(seq)+1 read from
     * the database, so it resumes after restarts and stays correct if another
     * instance inserted rows. The unique (match_id, seq) constraint rejects a
     * concurrent duplicate with DataIntegrityViolationException.
     */
    @Transactional
    public Ball createNextBall(String matchId) {
        int seq = ballRepository.findMaxSeqByMatchId(matchId) + 1;

        int[] possibleRuns = {0, 1, 1, 2, 4, 6};
        int runs = possibleRuns[(seq - 1) % possibleRuns.length];

        Ball ball = new Ball();
        ball.setMatchId(matchId);
        ball.setSeq(seq);
        ball.setInnings(1);
        ball.setOverNumber((seq - 1) / 6);
        ball.setBallNumber(((seq - 1) % 6) + 1);
        ball.setRuns(runs);
        ball.setCommentary("Ball " + seq + ": " + runs + " runs scored.");

        return ballRepository.saveAndFlush(ball);
    }

    public Ball saveBall(Ball ball) {
        return ballRepository.save(ball);
    }
}