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
@Table(name = "reader_book_progress")
@Getter
@Setter
@NoArgsConstructor
public class ReaderBookProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.EAGER, optional = false)
    @JoinColumn(name = "book_id", nullable = false)
    private ReaderBook book;

    @Column(name = "current_chapter", nullable = false)
    private int currentChapter = 1;

    @Column(name = "progress_percent", nullable = false)
    private int progressPercent = 0;

    @Column(name = "hours_spent", nullable = false)
    private double hoursSpent = 0.0;

    @Column(nullable = false)
    private boolean completed = false;

    @Column(name = "last_read_at", nullable = false)
    private Instant lastReadAt = Instant.now();
}
