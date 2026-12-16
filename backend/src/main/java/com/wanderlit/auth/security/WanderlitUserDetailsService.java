package com.wanderlit.auth.security;

import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Locale;

@Service
public class WanderlitUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public WanderlitUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    @Transactional(readOnly = true)
    public UserDetails loadUserByUsername(String rawEmail) throws UsernameNotFoundException {
        String normalizedEmail = rawEmail == null ? "" : rawEmail.trim().toLowerCase(Locale.ROOT);
        User user = userRepository.findByEmailIgnoreCase(normalizedEmail)
            .orElseThrow(() -> new UsernameNotFoundException("Invalid email or password."));

        if (user.getPasswordHash() == null || user.getPasswordHash().isBlank()) {
            // Social-only account: reject password authentication generically
            throw new UsernameNotFoundException("Invalid email or password.");
        }

        return WanderlitUserPrincipal.fromUser(user);
    }
}
