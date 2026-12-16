package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderShortSave;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReaderShortSaveRepository extends JpaRepository<ReaderShortSave, Long> {
    List<ReaderShortSave> findByUserId(Long userId);
    Optional<ReaderShortSave> findByUserIdAndShortReelId(Long userId, Long shortId);
}
