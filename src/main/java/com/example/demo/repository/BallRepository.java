package com.example.demo.repository;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import com.example.demo.entity.Ball;

public interface BallRepository extends JpaRepository<Ball, Long> {

    List<Ball> findByMatchIdAndSeqGreaterThanOrderBySeqAsc(
        String matchId, Integer seq
    );

    List<Ball> findByMatchIdOrderBySeqAsc(String matchId);

    @Query("select coalesce(max(b.seq), 0) from Ball b where b.matchId = :matchId")
    Integer findMaxSeqByMatchId(@Param("matchId") String matchId);
}