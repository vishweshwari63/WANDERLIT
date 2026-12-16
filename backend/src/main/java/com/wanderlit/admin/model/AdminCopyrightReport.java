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
@Table(name = "admin_copyright_reports")
@Getter
@Setter
@NoArgsConstructor
public class AdminCopyrightReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "case_code", nullable = false, unique = true, length = 40)
    private String caseCode;

    @Column(name = "reported_title", nullable = false, length = 200)
    private String reportedTitle;

    @Column(name = "claimant_name", nullable = false, length = 150)
    private String claimantName;

    @Column(name = "claim_type", nullable = false, length = 48)
    private String claimType;

    @Column(nullable = false, length = 24)
    private String severity;

    @Column(nullable = false, length = 40)
    private String status;

    @Column(name = "claimant_excerpt", nullable = false, columnDefinition = "TEXT")
    private String claimantExcerpt;

    @Column(name = "reported_excerpt", nullable = false, columnDefinition = "TEXT")
    private String reportedExcerpt;

    @Column(name = "resolution_note", length = 500)
    private String resolutionNote;

    @Column(name = "filed_at", nullable = false)
    private Instant filedAt = Instant.now();
}
