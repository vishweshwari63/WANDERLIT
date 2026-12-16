package com.wanderlit.reader.model;

import com.wanderlit.auth.model.User;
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
@Table(name = "reader_book_bookmarks")
@Getter
@Setter
@NoArgsConstructor
public class ReaderBookBookmark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private ReaderBook book;

    @Column(name = "page_number", nullable = false)
    private int pageNumber = 1;

    @Column(name = "preset_id", nullable = false, length = 64)
    private String presetId = "burgundy-silk";

    @Column(nullable = false, length = 32)
    private String shape = "ribbon";

    @Column(nullable = false, length = 120)
    private String label = "Burgundy Silk Tassel";

    @Column(name = "custom_image_data", columnDefinition = "TEXT")
    private String customImageData;

    @Column(name = "is_closed", nullable = false)
    private boolean closed = false;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}
