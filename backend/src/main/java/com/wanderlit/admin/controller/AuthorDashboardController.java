package com.wanderlit.admin.controller;

import com.wanderlit.admin.dto.AdminDtos.AdminDashboardResponse;
import com.wanderlit.admin.dto.AdminDtos.AdminManuscriptDto;
import com.wanderlit.admin.dto.AdminDtos.AdminPromotionDto;
import com.wanderlit.admin.dto.AdminDtos.AdminPromotionRequestDto;
import com.wanderlit.admin.dto.AdminDtos.AdminReaderReviewDto;
import com.wanderlit.admin.dto.AdminDtos.CreateManuscriptRequest;
import com.wanderlit.admin.dto.AdminDtos.CreatePromotionHelpRequest;
import com.wanderlit.admin.dto.AdminDtos.CreatePromotionRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdateManuscriptRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdateManuscriptStatusRequest;
import com.wanderlit.admin.dto.AdminDtos.UploadManuscriptRequest;
import com.wanderlit.admin.service.AdminDashboardService;
import com.wanderlit.auth.security.WanderlitUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/author")
@PreAuthorize("hasAnyRole('AUTHOR', 'ADMIN')")
public class AuthorDashboardController {

    private final AdminDashboardService adminDashboardService;

    public AuthorDashboardController(AdminDashboardService adminDashboardService) {
        this.adminDashboardService = adminDashboardService;
    }

    @GetMapping("/dashboard")
    public ResponseEntity<AdminDashboardResponse> getAuthorDashboard(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(adminDashboardService.getDashboard(principal.getUserId()));
    }

    @PostMapping("/manuscripts")
    public ResponseEntity<AdminManuscriptDto> createManuscript(
        @Valid @RequestBody CreateManuscriptRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(adminDashboardService.createManuscript(principal.getUserId(), request));
    }

    @PostMapping("/manuscripts/upload")
    public ResponseEntity<AdminManuscriptDto> uploadManuscript(
        @Valid @RequestBody UploadManuscriptRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(adminDashboardService.uploadManuscript(principal.getUserId(), request));
    }

    @PatchMapping("/manuscripts/{id}")
    public ResponseEntity<AdminManuscriptDto> updateManuscript(
        @PathVariable Long id,
        @Valid @RequestBody UpdateManuscriptRequest request
    ) {
        return ResponseEntity.ok(adminDashboardService.updateManuscript(id, request));
    }

    @PatchMapping("/manuscripts/{id}/status")
    public ResponseEntity<AdminManuscriptDto> updateManuscriptStatus(
        @PathVariable Long id,
        @Valid @RequestBody UpdateManuscriptStatusRequest request
    ) {
        return ResponseEntity.ok(adminDashboardService.updateManuscriptStatus(id, request));
    }

    @PostMapping("/reviews/{id}/pin")
    public ResponseEntity<AdminReaderReviewDto> togglePinReview(@PathVariable Long id) {
        return ResponseEntity.ok(adminDashboardService.togglePinReview(id));
    }

    @PostMapping("/promotions")
    public ResponseEntity<AdminPromotionDto> createPromotion(
        @Valid @RequestBody CreatePromotionRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(adminDashboardService.createPromotion(principal.getUserId(), request));
    }

    @PostMapping("/promotion-requests")
    public ResponseEntity<AdminPromotionRequestDto> createPromotionHelpRequest(
        @Valid @RequestBody CreatePromotionHelpRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(adminDashboardService.createPromotionHelpRequest(principal.getUserId(), request));
    }
}
