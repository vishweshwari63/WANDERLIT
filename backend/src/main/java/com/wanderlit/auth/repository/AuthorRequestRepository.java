package com.wanderlit.auth.repository;

import com.wanderlit.auth.model.AuthorRequest;
import com.wanderlit.auth.model.AuthorRequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AuthorRequestRepository extends JpaRepository<AuthorRequest, Long> {
    Optional<AuthorRequest> findTopByUserIdOrderByCreatedAtDesc(Long userId);
    List<AuthorRequest> findByStatusOrderByCreatedAtAsc(AuthorRequestStatus status);
}
