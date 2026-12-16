package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderBookHighlight;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReaderBookHighlightRepository extends JpaRepository<ReaderBookHighlight, Long> {
    List<ReaderBookHighlight> findByUserIdAndBookIdOrderByPageNumberAscCreatedAtAsc(Long userId, Long bookId);
    void deleteByUserIdAndBookId(Long userId, Long bookId);
}
