package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderStickyNote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReaderStickyNoteRepository extends JpaRepository<ReaderStickyNote, Long> {
    List<ReaderStickyNote> findByUserIdAndBookIdOrderByCreatedAtAsc(Long userId, Long bookId);
}
