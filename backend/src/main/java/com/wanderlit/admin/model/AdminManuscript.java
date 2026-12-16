package com.wanderlit.admin.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "admin_manuscripts")
@Getter
@Setter
@NoArgsConstructor
public class AdminManuscript {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "owner_user_id")
    private Long ownerUserId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "author_name", nullable = false, length = 150)
    private String authorName;

    @Column(nullable = false, length = 80)
    private String genre;

    @Column(nullable = false, length = 32)
    private String stage = "DRAFT";

    @Column(name = "word_count", nullable = false)
    private int wordCount = 0;

    @Column(name = "current_chapter", nullable = false)
    private int currentChapter = 1;

    @Column(name = "total_chapters", nullable = false)
    private int totalChapters = 12;

    @Column(name = "progress_percent", nullable = false)
    private int progressPercent = 0;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String synopsis;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "highlight_badge", length = 64)
    private String highlightBadge;

    @Column(nullable = false)
    private double rating = 4.8;

    @Column(name = "monthly_views", nullable = false)
    private long monthlyViews = 0;

    @Column(name = "royalties_amount", nullable = false)
    private double royaltiesAmount = 0.0;

    @Column(name = "cover_gradient", nullable = false, length = 255)
    private String coverGradient;

    @Column(name = "editorial_notes", length = 600)
    private String editorialNotes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        Instant now = Instant.now();
        if (this.createdAt == null) this.createdAt = now;
        if (this.updatedAt == null) this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = Instant.now();
    }
}
