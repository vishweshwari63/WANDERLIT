package com.wanderlit.admin.repository;

import com.wanderlit.admin.model.AdminOrder;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AdminOrderRepository extends JpaRepository<AdminOrder, Long> {
    List<AdminOrder> findAllByOrderByOrderedAtDesc();
}
