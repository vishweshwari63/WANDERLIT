package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderShortComment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReaderShortCommentRepository extends JpaRepository<ReaderShortComment, Long> {
    List<ReaderShortComment> findByShortReelIdOrderByCreatedAtDesc(Long shortId);
}
