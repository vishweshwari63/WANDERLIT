package com.wanderlit.reader.repository;

import com.wanderlit.reader.model.ReaderBook;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReaderBookRepository extends JpaRepository<ReaderBook, Long> {
}
