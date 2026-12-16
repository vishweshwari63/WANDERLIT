package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderAuthorFollow;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReaderAuthorFollowRepository extends JpaRepository<ReaderAuthorFollow, Long> {
    List<ReaderAuthorFollow> findByUserId(Long userId);
    Optional<ReaderAuthorFollow> findByUserIdAndAuthorId(Long userId, Long authorId);
    long countByAuthorId(Long authorId);
    boolean existsByUserId(Long userId);
}
