package com.example.demo;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.util.List;

import com.example.demo.entity.Ball;
import com.example.demo.repository.BallRepository;
import com.example.demo.service.BallService;
import com.example.demo.config.BallReplayConfig;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

class BallReplayOrderingTest {

    @Test
    void replayQueryReturnsOnlySequencesAfterSinceInAscendingOrder() {
        BallRepository repository = Mockito.mock(BallRepository.class);
        Mockito.when(repository.findByMatchIdAndSeqGreaterThanOrderBySeqAsc("demo", 10))
                .thenReturn(List.of(ball(11), ball(12), ball(13)));

        BallService service = new BallService(repository);
        List<Ball> replay = service.getBalls("demo", 10);

        assertTrue(replay.get(0).getSeq() == 11);
        assertTrue(replay.get(1).getSeq() == 12);
        assertTrue(replay.get(2).getSeq() == 13);
        Mockito.verify(repository)
                .findByMatchIdAndSeqGreaterThanOrderBySeqAsc("demo", 10);
    }

    @Test
    void liveSequenceAlreadyReplayedIsFiltered() {
        assertFalse(BallReplayConfig.shouldDeliverLiveBall(12, 12));
        assertFalse(BallReplayConfig.shouldDeliverLiveBall(11, 12));
        assertTrue(BallReplayConfig.shouldDeliverLiveBall(13, 12));
    }

    private Ball ball(int seq) {
        Ball ball = new Ball();
        ball.setMatchId("demo");
        ball.setSeq(seq);
        return ball;
    }
}