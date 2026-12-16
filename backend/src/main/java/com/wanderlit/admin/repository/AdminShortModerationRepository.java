package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminShortModeration;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AdminShortModerationRepository extends JpaRepository<AdminShortModeration, Long> {
    List<AdminShortModeration> findAllByOrderBySubmittedAtDesc();
    Optional<AdminShortModeration> findByReaderShortId(Long readerShortId);
    Optional<AdminShortModeration> findByPromotionId(Long promotionId);
}
