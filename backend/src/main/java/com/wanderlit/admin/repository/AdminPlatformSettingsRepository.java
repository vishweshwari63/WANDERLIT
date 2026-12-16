package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminPlatformSettings;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AdminPlatformSettingsRepository extends JpaRepository<AdminPlatformSettings, Long> {
}
