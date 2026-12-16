package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminBookSubmission;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminBookSubmissionRepository extends JpaRepository<AdminBookSubmission, Long> {
    List<AdminBookSubmission> findAllByOrderBySubmittedAtDesc();
}
