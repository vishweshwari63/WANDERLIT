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

@Entity
@Table(name = "reader_books")
@Getter
@Setter
@NoArgsConstructor
public class ReaderBook {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String title;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "author_id", nullable = false)
    private ReaderAuthor author;

    @Column(nullable = false, length = 80)
    private String genre;

    @Column(name = "total_chapters", nullable = false)
    private int totalChapters;

    @Column(name = "reading_minutes", nullable = false)
    private int readingMinutes;

    @Column(name = "cover_gradient", nullable = false, length = 255)
    private String coverGradient;

    @Column(name = "cover_accent", nullable = false, length = 32)
    private String coverAccent;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String blurb;

    @Column(name = "sample_passage", nullable = false, columnDefinition = "TEXT")
    private String samplePassage;
}
