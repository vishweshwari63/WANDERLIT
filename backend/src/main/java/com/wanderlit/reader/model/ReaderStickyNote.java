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
@Table(name = "reader_sticky_notes")
@Getter
@Setter
@NoArgsConstructor
public class ReaderStickyNote {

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

    @Column(name = "sheet_page_index", nullable = false)
    private int sheetPageIndex = 1;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String content;

    @Column(name = "page_color", nullable = false, length = 32)
    private String pageColor = "warm-ivory";

    @Column(name = "text_color", nullable = false, length = 32)
    private String textColor = "#241913";

    @Column(name = "font_style", nullable = false, length = 24)
    private String fontStyle = "serif";

    @Column(name = "font_size", nullable = false)
    private int fontSize = 15;

    @Column(name = "pos_x", nullable = false)
    private double posX = 72.0;

    @Column(name = "pos_y", nullable = false)
    private double posY = 28.0;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt = Instant.now();
}
