package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderNotification;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ReaderNotificationRepository extends JpaRepository<ReaderNotification, Long> {
    List<ReaderNotification> findByUserIdOrderByCreatedAtDesc(Long userId);
    boolean existsByUserId(Long userId);
}
