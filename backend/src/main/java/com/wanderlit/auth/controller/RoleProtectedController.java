package com.wanderlit.auth.controller;

import com.wanderlit.auth.model.AuthorRequest;
import com.wanderlit.auth.model.AuthorRequestStatus;
import com.wanderlit.auth.repository.AuthorRequestRepository;
import com.wanderlit.auth.security.WanderlitUserPrincipal;
import com.wanderlit.auth.service.AuthService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class RoleProtectedController {

    private final AuthorRequestRepository authorRequestRepository;
    private final AuthService authService;

    public RoleProtectedController(
        AuthorRequestRepository authorRequestRepository,
        AuthService authService
    ) {
        this.authorRequestRepository = authorRequestRepository;
        this.authService = authService;
    }

    @GetMapping("/reader/sanctuary")
    public ResponseEntity<Map<String, Object>> readerSanctuary(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(Map.of(
            "sanctuary", "WANDERLIT Reader Sanctuary",
            "reader", principal.getFullName(),
            "roles", principal.getRoles().stream().map(Enum::name).sorted().toList()
        ));
    }

    @GetMapping("/author/studio")
    @PreAuthorize("hasAnyRole('AUTHOR', 'ADMIN')")
    public ResponseEntity<Map<String, Object>> authorStudio(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(Map.of(
            "studio", "WANDERLIT Author Desk",
            "author", principal.getFullName(),
            "ownership", "100%"
        ));
    }

    @GetMapping("/admin/author-requests")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Map<String, Object>>> listPendingAuthorRequests() {
        List<Map<String, Object>> items = authorRequestRepository
            .findByStatusOrderByCreatedAtAsc(AuthorRequestStatus.PENDING)
            .stream()
            .map(req -> Map.<String, Object>of(
                "id", req.getId(),
                "userId", req.getUser().getId(),
                "email", req.getUser().getEmail(),
                "penName", req.getPenName() != null ? req.getPenName() : "",
                "status", req.getStatus().name(),
                "createdAt", req.getCreatedAt().toString()
            ))
            .toList();
        return ResponseEntity.ok(items);
    }

    @PostMapping("/admin/author-requests/{requestId}/approve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, Object>> approveAuthorRequest(
        @PathVariable Long requestId,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        AuthorRequest approved = authService.approveAuthorRequest(requestId, principal.getUserId());
        return ResponseEntity.ok(Map.of(
            "id", approved.getId(),
            "status", approved.getStatus().name(),
            "userId", approved.getUser().getId()
        ));
    }
}
