package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminPromotion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminPromotionRepository extends JpaRepository<AdminPromotion, Long> {
    List<AdminPromotion> findAllByOrderByCreatedAtDesc();
}
