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
@Table(name = "reader_book_highlights")
@Getter
@Setter
@NoArgsConstructor
public class ReaderBookHighlight {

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
    private int pageNumber;

    @Column(name = "selected_text", nullable = false, columnDefinition = "TEXT")
    private String selectedText;

    @Column(name = "color_key", nullable = false, length = 40)
    private String colorKey;

    @Column(name = "color_rgba", nullable = false, length = 64)
    private String colorRgba;

    @Column(name = "note_label", length = 160)
    private String noteLabel;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
