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
@Table(name = "reader_notes")
@Getter
@Setter
@NoArgsConstructor
public class ReaderNote {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private ReaderBook book;

    @Column(name = "chapter_title", nullable = false, length = 150)
    private String chapterTitle;

    @Column(name = "quote_text", nullable = false, columnDefinition = "TEXT")
    private String quoteText;

    @Column(name = "note_text", columnDefinition = "TEXT")
    private String noteText;

    @Column(name = "page_ref", length = 64)
    private String pageRef;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();
}
