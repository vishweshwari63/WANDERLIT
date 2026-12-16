package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminCopyrightReport;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminCopyrightReportRepository extends JpaRepository<AdminCopyrightReport, Long> {
    List<AdminCopyrightReport> findAllByOrderByFiledAtDesc();
}
