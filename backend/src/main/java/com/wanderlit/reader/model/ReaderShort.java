package com.wanderlit.reader.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;

@Entity
@Table(name = "reader_shorts")
@Getter
@Setter
@NoArgsConstructor
public class ReaderShort {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "book_id")
    private ReaderBook book;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private ReaderAuthor author;

    @Column(name = "author_handle", nullable = false, length = 80)
    private String authorHandle;

    @Column(name = "uploader_role", nullable = false, length = 32)
    private String uploaderRole = "AUTHOR";

    @Column(name = "world_slug", nullable = false, length = 64)
    private String worldSlug;

    @Column(nullable = false, length = 180)
    private String moods;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String caption;

    @Column(nullable = false, length = 200)
    private String hashtags;

    @Column(nullable = false)
    private double rating = 4.8;

    @Column(nullable = false, length = 120)
    private String formats = "Read Online • PDF";

    @Column(name = "duration_seconds", nullable = false)
    private int durationSeconds = 60;

    @Column(name = "base_likes", nullable = false)
    private int baseLikes = 1200;

    @Column(name = "scene_theme", nullable = false, length = 48)
    private String sceneTheme = "candlelit_scroll";

    @Column(name = "audio_key", nullable = false, length = 48)
    private String audioKey = "quiet_library";

    @Column(name = "video_url", length = 500)
    private String videoUrl;

    @Column(name = "audio_url", length = 500)
    private String audioUrl;

    @Column(name = "views_count", nullable = false)
    private long viewsCount = 0L;

    @Column(name = "moderation_status", nullable = false, length = 32)
    private String moderationStatus = "APPROVED";

    @Column(name = "created_by_user_id")
    private Long createdByUserId;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
