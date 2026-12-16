package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderBookProgress;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReaderBookProgressRepository extends JpaRepository<ReaderBookProgress, Long> {
    List<ReaderBookProgress> findByUserIdOrderByLastReadAtDesc(Long userId);
    Optional<ReaderBookProgress> findByUserIdAndBookId(Long userId, Long bookId);
    boolean existsByUserId(Long userId);
}
