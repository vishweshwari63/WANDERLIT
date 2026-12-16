package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderShortLike;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReaderShortLikeRepository extends JpaRepository<ReaderShortLike, Long> {
    List<ReaderShortLike> findByUserId(Long userId);
    Optional<ReaderShortLike> findByUserIdAndShortReelId(Long userId, Long shortId);
    long countByShortReelId(Long shortId);
}
