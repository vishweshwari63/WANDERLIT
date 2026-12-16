package com.wanderlit.reader.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "reader_authors")
@Getter
@Setter
@NoArgsConstructor
public class ReaderAuthor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "realm_specialty", nullable = false, length = 150)
    private String realmSpecialty;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String bio;

    @Column(name = "avatar_initials", nullable = false, length = 8)
    private String avatarInitials;

    @Column(name = "accent_color", nullable = false, length = 32)
    private String accentColor;

    @Column(name = "base_followers", nullable = false)
    private int baseFollowers = 120;
}
