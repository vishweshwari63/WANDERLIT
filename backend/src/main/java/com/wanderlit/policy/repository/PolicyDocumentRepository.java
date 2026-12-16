package com.wanderlit.policy.repository;

import com.wanderlit.policy.model.PolicyDocument;
import com.wanderlit.policy.model.PolicyStatus;
import com.wanderlit.policy.model.PolicyType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PolicyDocumentRepository extends JpaRepository<PolicyDocument, Long> {
    Optional<PolicyDocument> findFirstByPolicyTypeAndStatusOrderByPublishedAtDesc(
        PolicyType policyType,
        PolicyStatus status
    );

    Optional<PolicyDocument> findByPolicyTypeAndVersion(PolicyType policyType, String version);

    List<PolicyDocument> findAllByOrderByPolicyTypeAscCreatedAtDesc();

    List<PolicyDocument> findByPolicyTypeAndStatus(PolicyType policyType, PolicyStatus status);
}
