package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderShort;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReaderShortRepository extends JpaRepository<ReaderShort, Long> {
    List<ReaderShort> findAllByOrderByIdAsc();
    List<ReaderShort> findByModerationStatusOrderByIdAsc(String moderationStatus);
}
