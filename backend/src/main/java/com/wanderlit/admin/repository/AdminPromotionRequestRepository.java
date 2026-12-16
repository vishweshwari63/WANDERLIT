package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminPromotionRequest;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminPromotionRequestRepository extends JpaRepository<AdminPromotionRequest, Long> {
    List<AdminPromotionRequest> findAllByOrderByCreatedAtDesc();
}
