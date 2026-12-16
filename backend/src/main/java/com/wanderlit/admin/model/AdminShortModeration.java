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
@Table(name = "admin_short_moderations")
@Getter
@Setter
@NoArgsConstructor
public class AdminShortModeration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String caption;

    @Column(name = "uploaded_by", nullable = false, length = 150)
    private String uploadedBy;

    @Column(name = "uploader_role", nullable = false, length = 32)
    private String uploaderRole;

    @Column(name = "linked_book_title", nullable = false, length = 200)
    private String linkedBookTitle;

    @Column(nullable = false, length = 64)
    private String mood;

    @Column(name = "duration_label", nullable = false, length = 32)
    private String durationLabel;

    @Column(nullable = false, length = 48)
    private String status;

    @Column(name = "flag_reason", length = 200)
    private String flagReason;

    @Column(name = "video_url", length = 500)
    private String videoUrl;

    @Column(name = "reader_short_id")
    private Long readerShortId;

    @Column(name = "promotion_id")
    private Long promotionId;

    @Column(name = "submitted_at", nullable = false)
    private Instant submittedAt = Instant.now();
}
