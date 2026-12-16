package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReaderNoteRepository extends JpaRepository<ReaderNote, Long> {
    List<ReaderNote> findByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByUserId(Long userId);
}
