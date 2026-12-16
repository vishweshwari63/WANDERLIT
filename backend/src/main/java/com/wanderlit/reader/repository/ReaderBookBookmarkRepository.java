package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderBookBookmark;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReaderBookBookmarkRepository extends JpaRepository<ReaderBookBookmark, Long> {
    Optional<ReaderBookBookmark> findByUserIdAndBookId(Long userId, Long bookId);
}
