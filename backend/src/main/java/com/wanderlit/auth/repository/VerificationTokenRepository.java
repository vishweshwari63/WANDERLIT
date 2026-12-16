package com.wanderlit.auth.repository;

import com.wanderlit.auth.model.TokenType;
import com.wanderlit.auth.model.VerificationToken;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface VerificationTokenRepository extends JpaRepository<VerificationToken, Long> {
    Optional<VerificationToken> findByTokenHashAndTokenType(String tokenHash, TokenType tokenType);

    @Modifying
    @Query("update VerificationToken t set t.usedAt = :usedAt where t.user.id = :userId and t.tokenType = :tokenType and t.usedAt is null")
    void invalidateActiveTokens(@Param("userId") Long userId, @Param("tokenType") TokenType tokenType, @Param("usedAt") Instant usedAt);
}
