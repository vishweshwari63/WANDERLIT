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
@Table(name = "admin_promotions")
@Getter
@Setter
@NoArgsConstructor
public class AdminPromotion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "created_by_user_id")
    private Long createdByUserId;

    @Column(name = "book_title", nullable = false, length = 200)
    private String bookTitle;

    @Column(name = "media_type", nullable = false, length = 32)
    private String mediaType = "VIDEO";

    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "file_size_label", length = 48)
    private String fileSizeLabel;

    @Column(length = 500)
    private String caption;

    @Column(nullable = false, length = 32)
    private String status = "ACTIVE";

    @Column(name = "video_url", length = 500)
    private String videoUrl;

    @Column(name = "reader_short_id")
    private Long readerShortId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
