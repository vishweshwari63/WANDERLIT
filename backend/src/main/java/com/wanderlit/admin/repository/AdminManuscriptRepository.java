package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminManuscript;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminManuscriptRepository extends JpaRepository<AdminManuscript, Long> {
    List<AdminManuscript> findAllByOrderByUpdatedAtDesc();
}
