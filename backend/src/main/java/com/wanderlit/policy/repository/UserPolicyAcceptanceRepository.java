package com.wanderlit.policy.repository;

import com.wanderlit.policy.model.UserPolicyAcceptance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface UserPolicyAcceptanceRepository extends JpaRepository<UserPolicyAcceptance, Long> {
    List<UserPolicyAcceptance> findByUserIdOrderByAcceptedAtDesc(Long userId);
    List<UserPolicyAcceptance> findByPolicyDocumentIdOrderByAcceptedAtDesc(Long policyDocumentId);
}
