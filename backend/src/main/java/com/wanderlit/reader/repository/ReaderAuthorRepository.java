package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderAuthor;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReaderAuthorRepository extends JpaRepository<ReaderAuthor, Long> {
}
