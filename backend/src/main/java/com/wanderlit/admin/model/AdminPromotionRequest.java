package com.wanderlit.admin.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "admin_promotion_requests")
@Getter
@Setter
@NoArgsConstructor
public class AdminPromotionRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "created_by_user_id")
    private Long createdByUserId;

    @Column(name = "book_title", nullable = false, length = 200)
    private String bookTitle;

    @Column(name = "payment_option", nullable = false, length = 64)
    private String paymentOption;

    @Column(name = "free_trial_applied", nullable = false)
    private boolean freeTrialApplied = true;

    @Column(length = 500)
    private String notes;

    @Column(nullable = false, length = 32)
    private String status = "REQUESTED";

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
