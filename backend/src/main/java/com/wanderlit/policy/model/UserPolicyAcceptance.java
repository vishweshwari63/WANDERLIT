package com.wanderlit.policy.model;

import com.wanderlit.auth.model.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "user_policy_acceptances")
@Getter
@Setter
@NoArgsConstructor
public class UserPolicyAcceptance {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "policy_document_id", nullable = false)
    private PolicyDocument policyDocument;

    @Enumerated(EnumType.STRING)
    @Column(name = "policy_type", nullable = false, length = 32)
    private PolicyType policyType;

    @Column(name = "policy_version", nullable = false, length = 32)
    private String policyVersion;

    @Enumerated(EnumType.STRING)
    @Column(name = "acceptance_action", nullable = false, length = 32)
    private PolicyAcceptanceAction acceptanceAction;

    @Enumerated(EnumType.STRING)
    @Column(name = "auth_method", nullable = false, length = 32)
    private PolicyAuthMethod authMethod;

    @Column(name = "ip_address", length = 64)
    private String ipAddress;

    @Column(name = "user_agent", length = 500)
    private String userAgent;

    @Column(name = "accepted_at", nullable = false, updatable = false)
    private Instant acceptedAt;

    @PrePersist
    void onCreate() {
        if (this.acceptedAt == null) {
            this.acceptedAt = Instant.now();
        }
    }
}
