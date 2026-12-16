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
@Table(name = "admin_webhook_logs")
@Getter
@Setter
@NoArgsConstructor
public class AdminWebhookLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "event_code", nullable = false, length = 48)
    private String eventCode;

    @Column(name = "event_type", nullable = false, length = 80)
    private String eventType;

    @Column(name = "gateway_name", nullable = false, length = 48)
    private String gatewayName;

    @Column(name = "verification_status", nullable = false, length = 64)
    private String verificationStatus;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
