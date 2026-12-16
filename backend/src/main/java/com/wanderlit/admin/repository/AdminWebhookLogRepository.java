package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminWebhookLog;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminWebhookLogRepository extends JpaRepository<AdminWebhookLog, Long> {
    List<AdminWebhookLog> findAllByOrderByCreatedAtDesc();
}
