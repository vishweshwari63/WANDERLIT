package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminReaderReview;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminReaderReviewRepository extends JpaRepository<AdminReaderReview, Long> {
    List<AdminReaderReview> findAllByOrderByPinnedDescCreatedAtDesc();
}
