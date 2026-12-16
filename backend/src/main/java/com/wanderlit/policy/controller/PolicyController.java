package com.wanderlit.policy.controller;

import com.wanderlit.auth.exception.AuthException;
import com.wanderlit.auth.security.WanderlitUserPrincipal;
import com.wanderlit.policy.dto.PolicyDtos.AcceptPoliciesRequest;
import com.wanderlit.policy.dto.PolicyDtos.CurrentPoliciesResponse;
import com.wanderlit.policy.dto.PolicyDtos.PolicyAcceptanceRecordDto;
import com.wanderlit.policy.dto.PolicyDtos.PolicyDocumentResponse;
import com.wanderlit.policy.dto.PolicyDtos.SavePolicyDraftRequest;
import com.wanderlit.policy.model.PolicyAuthMethod;
import com.wanderlit.policy.model.PolicyType;
import com.wanderlit.policy.service.PolicyService;
import com.wanderlit.auth.model.User;
import com.wanderlit.auth.repository.UserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
public class PolicyController {

    private final PolicyService policyService;
    private final UserRepository userRepository;

    public PolicyController(PolicyService policyService, UserRepository userRepository) {
        this.policyService = policyService;
        this.userRepository = userRepository;
    }

    @GetMapping("/api/policies/current")
    public ResponseEntity<CurrentPoliciesResponse> currentPolicies() {
        return ResponseEntity.ok(policyService.getCurrentPolicies());
    }

    @GetMapping("/api/policies/{type}")
    public ResponseEntity<PolicyDocumentResponse> getPublishedPolicy(@PathVariable String type) {
        PolicyType policyType = PolicyType.fromParam(type)
            .orElseThrow(() -> new AuthException(
                HttpStatus.NOT_FOUND,
                "policy_not_found",
                "Unknown policy type."
            ));
        return ResponseEntity.ok(policyService.getActivePolicy(policyType));
    }

    @GetMapping("/api/policies/my-acceptances")
    public ResponseEntity<List<PolicyAcceptanceRecordDto>> myAcceptances(
        @AuthenticationPrincipal WanderlitUserPrincipal principal
    ) {
        return ResponseEntity.ok(policyService.getUserAcceptances(principal.getUserId()));
    }

    @PostMapping("/api/policies/accept")
    public ResponseEntity<Map<String, Object>> acceptCurrentPolicies(
        @Valid @RequestBody AcceptPoliciesRequest request,
        @AuthenticationPrincipal WanderlitUserPrincipal principal,
        HttpServletRequest httpRequest
    ) {
        User user = userRepository.findById(principal.getUserId())
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "user_not_found", "User not found."));

        policyService.recordPolicyAcceptance(
            user,
            PolicyAuthMethod.EMAIL,
            request.termsVersion(),
            request.privacyVersion(),
            resolveIp(httpRequest),
            httpRequest.getHeader("User-Agent")
        );

        return ResponseEntity.ok(Map.of("accepted", true));
    }

    @GetMapping("/api/admin/policies")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PolicyDocumentResponse>> listAllPolicies() {
        return ResponseEntity.ok(policyService.listAllPolicies());
    }

    @PostMapping("/api/admin/policies")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PolicyDocumentResponse> createDraft(@Valid @RequestBody SavePolicyDraftRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(policyService.createDraft(request));
    }

    @PutMapping("/api/admin/policies/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PolicyDocumentResponse> updateDraft(
        @PathVariable Long id,
        @Valid @RequestBody SavePolicyDraftRequest request
    ) {
        return ResponseEntity.ok(policyService.updateDraft(id, request));
    }

    @PostMapping("/api/admin/policies/{id}/publish")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<PolicyDocumentResponse> publish(@PathVariable Long id) {
        return ResponseEntity.ok(policyService.publishPolicy(id));
    }

    @GetMapping("/api/admin/policies/{id}/acceptances")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PolicyAcceptanceRecordDto>> policyAcceptances(@PathVariable Long id) {
        return ResponseEntity.ok(policyService.getAcceptancesForPolicy(id));
    }

    private static String resolveIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr();
    }
}
