package com.wanderlit.admin.controller;

import com.wanderlit.admin.dto.AdminDtos.AdminConsoleResponse;
import com.wanderlit.admin.dto.AdminDtos.AdminOrderDto;
import com.wanderlit.admin.dto.AdminDtos.AdminUserDto;
import com.wanderlit.admin.dto.AdminDtos.BookReviewRequest;
import com.wanderlit.admin.dto.AdminDtos.BookSubmissionDto;
import com.wanderlit.admin.dto.AdminDtos.CopyrightReportDto;
import com.wanderlit.admin.dto.AdminDtos.ModerateShortRequest;
import com.wanderlit.admin.dto.AdminDtos.PaymentConfigDto;
import com.wanderlit.admin.dto.AdminDtos.PlatformSettingsDto;
import com.wanderlit.admin.dto.AdminDtos.ResolveReportRequest;
import com.wanderlit.admin.dto.AdminDtos.ShortModerationDto;
import com.wanderlit.admin.dto.AdminDtos.TestWebhookRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdateOrderRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdatePaymentConfigRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdatePlatformSettingsRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdateUserRoleRequest;
import com.wanderlit.admin.dto.AdminDtos.UpdateUserStatusRequest;
import com.wanderlit.admin.dto.AdminDtos.WebhookLogDto;
import com.wanderlit.admin.service.AdminConsoleService;
import com.wanderlit.auth.security.WanderlitUserPrincipal;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@PreAuthorize("hasRole('ADMIN')")
public class AdminConsoleController {

    private final AdminConsoleService adminConsoleService;

    public AdminConsoleController(AdminConsoleService adminConsoleService) {
        this.adminConsoleService = adminConsoleService;
    }

    @GetMapping("/console")
    public ResponseEntity<AdminConsoleResponse> getConsoleOverview() {
        return ResponseEntity.ok(adminConsoleService.getConsoleOverview());
    }

    @GetMapping("/users")
    public ResponseEntity<List<AdminUserDto>> listUsers() {
        return ResponseEntity.ok(adminConsoleService.listUsers());
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<AdminUserDto> updateUserStatus(
        @PathVariable Long id,
        @Valid @RequestBody UpdateUserStatusRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(
            adminConsoleService.updateUserStatus(id, request.status(), principal.getUserId())
        );
    }

    @PatchMapping("/users/{id}/role")
    public ResponseEntity<AdminUserDto> updateUserRole(
        @PathVariable Long id,
        @Valid @RequestBody UpdateUserRoleRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(
            adminConsoleService.updateUserRole(id, request.role(), principal.getUserId())
        );
    }

    @GetMapping("/books")
    public ResponseEntity<List<BookSubmissionDto>> listBooks() {
        return ResponseEntity.ok(adminConsoleService.listBooks());
    }

    @PatchMapping("/books/{id}/review")
    public ResponseEntity<BookSubmissionDto> reviewBook(
        @PathVariable Long id,
        @Valid @RequestBody BookReviewRequest request
    ) {
        return ResponseEntity.ok(adminConsoleService.reviewBook(id, request));
    }

    @GetMapping("/shorts")
    public ResponseEntity<List<ShortModerationDto>> listShorts() {
        return ResponseEntity.ok(adminConsoleService.listShorts());
    }

    @PatchMapping("/shorts/{id}/moderate")
    public ResponseEntity<ShortModerationDto> moderateShort(
        @PathVariable Long id,
        @Valid @RequestBody ModerateShortRequest request
    ) {
        return ResponseEntity.ok(adminConsoleService.moderateShort(id, request));
    }

    @GetMapping("/orders")
    public ResponseEntity<List<AdminOrderDto>> listOrders() {
        return ResponseEntity.ok(adminConsoleService.listOrders());
    }

    @PatchMapping("/orders/{id}")
    public ResponseEntity<AdminOrderDto> updateOrder(
        @PathVariable Long id,
        @Valid @RequestBody UpdateOrderRequest request
    ) {
        return ResponseEntity.ok(adminConsoleService.updateOrder(id, request));
    }

    @GetMapping("/reports")
    public ResponseEntity<List<CopyrightReportDto>> listReports() {
        return ResponseEntity.ok(adminConsoleService.listReports());
    }

    @PatchMapping("/reports/{id}")
    public ResponseEntity<CopyrightReportDto> resolveReport(
        @PathVariable Long id,
        @Valid @RequestBody ResolveReportRequest request
    ) {
        return ResponseEntity.ok(adminConsoleService.resolveReport(id, request));
    }

    @GetMapping("/settings")
    public ResponseEntity<PlatformSettingsDto> getSettings() {
        return ResponseEntity.ok(adminConsoleService.getSettings());
    }

    @PutMapping("/settings")
    public ResponseEntity<PlatformSettingsDto> updateSettings(
        @Valid @RequestBody UpdatePlatformSettingsRequest request
    ) {
        return ResponseEntity.ok(adminConsoleService.updateSettings(request));
    }

    @GetMapping("/payment-config")
    public ResponseEntity<PaymentConfigDto> getPaymentConfig() {
        return ResponseEntity.ok(adminConsoleService.getPaymentConfig());
    }

    @PutMapping("/payment-config")
    public ResponseEntity<PaymentConfigDto> updatePaymentConfig(
        @Valid @RequestBody UpdatePaymentConfigRequest request
    ) {
        return ResponseEntity.ok(adminConsoleService.updatePaymentConfig(request));
    }

    @PostMapping("/payment-config/test-webhook")
    public ResponseEntity<WebhookLogDto> triggerTestWebhook(
        @RequestBody(required = false) TestWebhookRequest request
    ) {
        String gw = request != null ? request.gateway() : "Razorpay";
        return ResponseEntity.ok(adminConsoleService.triggerTestWebhook(gw));
    }
}
