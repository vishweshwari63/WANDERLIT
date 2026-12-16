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
@Table(name = "admin_book_submissions")
@Getter
@Setter
@NoArgsConstructor
public class AdminBookSubmission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "author_name", nullable = false, length = 150)
    private String authorName;

    @Column(name = "author_email", nullable = false, length = 255)
    private String authorEmail;

    @Column(name = "genre_realm", nullable = false, length = 80)
    private String genreRealm;

    @Column(nullable = false, length = 64)
    private String language;

    @Column(name = "word_count", nullable = false)
    private int wordCount;

    @Column(nullable = false, length = 32)
    private String status;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt = Instant.now();

    @Column(name = "cover_gradient", nullable = false, length = 255)
    private String coverGradient;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String synopsis;

    @Column(name = "sample_excerpt", nullable = false, columnDefinition = "TEXT")
    private String sampleExcerpt;

    @Column(name = "review_reason", length = 500)
    private String reviewReason;
}
