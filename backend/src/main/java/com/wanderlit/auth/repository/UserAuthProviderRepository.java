package com.wanderlit.auth.repository;

import com.wanderlit.auth.model.AuthProvider;
import com.wanderlit.auth.model.UserAuthProvider;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserAuthProviderRepository extends JpaRepository<UserAuthProvider, Long> {
    Optional<UserAuthProvider> findByProviderAndProviderUserId(AuthProvider provider, String providerUserId);
    Optional<UserAuthProvider> findByUserIdAndProvider(Long userId, AuthProvider provider);
    List<UserAuthProvider> findByUserId(Long userId);
}
