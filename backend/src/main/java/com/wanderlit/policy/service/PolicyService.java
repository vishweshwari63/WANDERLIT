package com.wanderlit.policy.service;

import com.wanderlit.auth.exception.AuthException;
import com.wanderlit.auth.model.User;
import com.wanderlit.policy.dto.PolicyDtos.CurrentPoliciesResponse;
import com.wanderlit.policy.dto.PolicyDtos.PolicyAcceptanceRecordDto;
import com.wanderlit.policy.dto.PolicyDtos.PolicyDocumentResponse;
import com.wanderlit.policy.dto.PolicyDtos.PolicySectionDto;
import com.wanderlit.policy.dto.PolicyDtos.SavePolicyDraftRequest;
import com.wanderlit.policy.model.PolicyAcceptanceAction;
import com.wanderlit.policy.model.PolicyAuthMethod;
import com.wanderlit.policy.model.PolicyDocument;
import com.wanderlit.policy.model.PolicyStatus;
import com.wanderlit.policy.model.PolicyType;
import com.wanderlit.policy.model.UserPolicyAcceptance;
import com.wanderlit.policy.repository.PolicyDocumentRepository;
import com.wanderlit.policy.repository.UserPolicyAcceptanceRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.io.InputStream;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
public class PolicyService {

    private final PolicyDocumentRepository policyDocumentRepository;
    private final UserPolicyAcceptanceRepository acceptanceRepository;
    private final ObjectMapper objectMapper;

    public PolicyService(
        PolicyDocumentRepository policyDocumentRepository,
        UserPolicyAcceptanceRepository acceptanceRepository,
        ObjectMapper objectMapper
    ) {
        this.policyDocumentRepository = policyDocumentRepository;
        this.acceptanceRepository = acceptanceRepository;
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    @Transactional
    public void seedInitialPolicies() {
        seedFromResourceIfMissing(PolicyType.TERMS_AND_CONDITIONS, "policies/terms-v1.0.0.json");
        seedFromResourceIfMissing(PolicyType.PRIVACY_POLICY, "policies/privacy-v1.0.0.json");
    }

    private void seedFromResourceIfMissing(PolicyType type, String resourcePath) {
        if (policyDocumentRepository.findFirstByPolicyTypeAndStatusOrderByPublishedAtDesc(type, PolicyStatus.PUBLISHED).isPresent()) {
            return;
        }
        try (InputStream is = new ClassPathResource(resourcePath).getInputStream()) {
            JsonNode root = objectMapper.readTree(is);
            String version = root.path("version").asString("1.0.0");
            if (policyDocumentRepository.findByPolicyTypeAndVersion(type, version).isPresent()) {
                return;
            }
            PolicyDocument doc = new PolicyDocument();
            doc.setPolicyType(type);
            doc.setVersion(version);
            doc.setTitle(root.path("title").asString());
            doc.setSubtitle(root.path("subtitle").asString());
            doc.setEffectiveDate(LocalDate.parse(root.path("effectiveDate").asString("2026-12-13")));
            doc.setLastUpdatedDate(LocalDate.parse(root.path("lastUpdatedDate").asString("2026-12-13")));
            doc.setContentJson(objectMapper.writeValueAsString(root.path("sections")));
            doc.setStatus(PolicyStatus.PUBLISHED);
            doc.setPublishedAt(Instant.now());
            policyDocumentRepository.save(doc);
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to seed initial policy resource: " + resourcePath, ex);
        }
    }

    @Transactional(readOnly = true)
    public PolicyDocumentResponse getActivePolicy(PolicyType type) {
        PolicyDocument doc = getPublishedEntity(type);
        return toResponse(doc);
    }

    @Transactional(readOnly = true)
    public CurrentPoliciesResponse getCurrentPolicies() {
        return new CurrentPoliciesResponse(
            getActivePolicy(PolicyType.TERMS_AND_CONDITIONS),
            getActivePolicy(PolicyType.PRIVACY_POLICY)
        );
    }

    @Transactional(readOnly = true)
    public ValidatedPolicyPair validatePolicyAcceptanceRequest(
        boolean accepted,
        String submittedTermsVersion,
        String submittedPrivacyVersion
    ) {
        if (!accepted) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "policy_acceptance_required",
                "You must read and agree to the Terms & Conditions and acknowledge the Privacy Policy."
            );
        }
        PolicyDocument activeTerms = getPublishedEntity(PolicyType.TERMS_AND_CONDITIONS);
        PolicyDocument activePrivacy = getPublishedEntity(PolicyType.PRIVACY_POLICY);

        if (submittedTermsVersion != null && !submittedTermsVersion.isBlank()
            && !activeTerms.getVersion().equals(submittedTermsVersion.trim())) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "policy_version_mismatch",
                "Terms & Conditions version is outdated. Please refresh and review the current policy."
            );
        }

        if (submittedPrivacyVersion != null && !submittedPrivacyVersion.isBlank()
            && !activePrivacy.getVersion().equals(submittedPrivacyVersion.trim())) {
            throw new AuthException(
                HttpStatus.BAD_REQUEST,
                "policy_version_mismatch",
                "Privacy Policy version is outdated. Please refresh and review the current policy."
            );
        }

        return new ValidatedPolicyPair(activeTerms, activePrivacy);
    }

    @Transactional
    public void recordPolicyAcceptance(
        User user,
        PolicyAuthMethod authMethod,
        String submittedTermsVersion,
        String submittedPrivacyVersion,
        String ipAddress,
        String userAgent
    ) {
        ValidatedPolicyPair validated = validatePolicyAcceptanceRequest(
            true,
            submittedTermsVersion,
            submittedPrivacyVersion
        );
        saveAcceptanceRecords(user, validated.terms(), validated.privacy(), authMethod, ipAddress, userAgent);
    }

    @Transactional
    public void saveAcceptanceRecords(
        User user,
        PolicyDocument terms,
        PolicyDocument privacy,
        PolicyAuthMethod authMethod,
        String ipAddress,
        String userAgent
    ) {
        Instant now = Instant.now();
        acceptanceRepository.save(buildAcceptance(user, terms, PolicyAcceptanceAction.AGREED, authMethod, ipAddress, userAgent, now));
        acceptanceRepository.save(buildAcceptance(user, privacy, PolicyAcceptanceAction.ACKNOWLEDGED, authMethod, ipAddress, userAgent, now));
    }

    @Transactional(readOnly = true)
    public List<PolicyAcceptanceRecordDto> getUserAcceptances(Long userId) {
        return acceptanceRepository.findByUserIdOrderByAcceptedAtDesc(userId).stream()
            .map(a -> new PolicyAcceptanceRecordDto(
                a.getId(),
                a.getPolicyType().name(),
                a.getPolicyVersion(),
                a.getAcceptanceAction().name(),
                a.getAuthMethod().name(),
                a.getAcceptedAt()
            ))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<PolicyDocumentResponse> listAllPolicies() {
        return policyDocumentRepository.findAllByOrderByPolicyTypeAscCreatedAtDesc().stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public PolicyDocumentResponse createDraft(SavePolicyDraftRequest req) {
        if (policyDocumentRepository.findByPolicyTypeAndVersion(req.policyType(), req.version().trim()).isPresent()) {
            throw new AuthException(HttpStatus.CONFLICT, "duplicate_policy_version", "That policy version already exists.");
        }
        PolicyDocument doc = new PolicyDocument();
        doc.setPolicyType(req.policyType());
        doc.setVersion(req.version().trim());
        doc.setTitle(req.title().trim());
        doc.setSubtitle(req.subtitle().trim());
        doc.setEffectiveDate(req.effectiveDate());
        doc.setLastUpdatedDate(LocalDate.now());
        doc.setStatus(PolicyStatus.DRAFT);
        doc.setContentJson(serializeSections(req.sections()));
        return toResponse(policyDocumentRepository.save(doc));
    }

    @Transactional
    public PolicyDocumentResponse updateDraft(Long id, SavePolicyDraftRequest req) {
        PolicyDocument doc = policyDocumentRepository.findById(id)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "policy_not_found", "Policy document not found."));
        if (doc.getStatus() != PolicyStatus.DRAFT) {
            throw new AuthException(HttpStatus.BAD_REQUEST, "immutable_policy", "Published or archived policy versions cannot be modified directly. Create a new version.");
        }
        doc.setTitle(req.title().trim());
        doc.setSubtitle(req.subtitle().trim());
        doc.setEffectiveDate(req.effectiveDate());
        doc.setLastUpdatedDate(LocalDate.now());
        doc.setContentJson(serializeSections(req.sections()));
        return toResponse(policyDocumentRepository.save(doc));
    }

    @Transactional
    public PolicyDocumentResponse publishPolicy(Long id) {
        PolicyDocument target = policyDocumentRepository.findById(id)
            .orElseThrow(() -> new AuthException(HttpStatus.NOT_FOUND, "policy_not_found", "Policy document not found."));
        List<PolicyDocument> currentlyPublished =
            policyDocumentRepository.findByPolicyTypeAndStatus(target.getPolicyType(), PolicyStatus.PUBLISHED);
        for (PolicyDocument active : currentlyPublished) {
            if (!active.getId().equals(target.getId())) {
                active.setStatus(PolicyStatus.ARCHIVED);
                policyDocumentRepository.save(active);
            }
        }
        target.setStatus(PolicyStatus.PUBLISHED);
        target.setPublishedAt(Instant.now());
        target.setLastUpdatedDate(LocalDate.now());
        return toResponse(policyDocumentRepository.save(target));
    }

    @Transactional(readOnly = true)
    public List<PolicyAcceptanceRecordDto> getAcceptancesForPolicy(Long policyId) {
        return acceptanceRepository.findByPolicyDocumentIdOrderByAcceptedAtDesc(policyId).stream()
            .map(a -> new PolicyAcceptanceRecordDto(
                a.getId(),
                a.getPolicyType().name(),
                a.getPolicyVersion(),
                a.getAcceptanceAction().name(),
                a.getAuthMethod().name(),
                a.getAcceptedAt()
            ))
            .toList();
    }

    public PolicyDocument getPublishedEntity(PolicyType type) {
        return policyDocumentRepository
            .findFirstByPolicyTypeAndStatusOrderByPublishedAtDesc(type, PolicyStatus.PUBLISHED)
            .orElseThrow(() -> new AuthException(
                HttpStatus.SERVICE_UNAVAILABLE,
                "policy_unavailable",
                "Active policy document is not published yet."
            ));
    }

    private UserPolicyAcceptance buildAcceptance(
        User user,
        PolicyDocument doc,
        PolicyAcceptanceAction action,
        PolicyAuthMethod authMethod,
        String ipAddress,
        String userAgent,
        Instant now
    ) {
        UserPolicyAcceptance entry = new UserPolicyAcceptance();
        entry.setUser(user);
        entry.setPolicyDocument(doc);
        entry.setPolicyType(doc.getPolicyType());
        entry.setPolicyVersion(doc.getVersion());
        entry.setAcceptanceAction(action);
        entry.setAuthMethod(authMethod);
        entry.setIpAddress(truncate(ipAddress, 64));
        entry.setUserAgent(truncate(userAgent, 500));
        entry.setAcceptedAt(now);
        return entry;
    }

    private String serializeSections(List<PolicySectionDto> sections) {
        try {
            return objectMapper.writeValueAsString(sections);
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to serialize policy sections", ex);
        }
    }

    private PolicyDocumentResponse toResponse(PolicyDocument doc) {
        List<PolicySectionDto> sections;
        try {
            sections = objectMapper.readValue(doc.getContentJson(), new TypeReference<>() {});
        } catch (Exception ex) {
            throw new IllegalStateException("Unable to parse policy content JSON", ex);
        }
        return new PolicyDocumentResponse(
            doc.getId(),
            doc.getPolicyType().name(),
            doc.getVersion(),
            doc.getTitle(),
            doc.getSubtitle(),
            doc.getStatus().name(),
            doc.getEffectiveDate(),
            doc.getLastUpdatedDate(),
            doc.getPublishedAt(),
            sections
        );
    }

    private static String truncate(String val, int maxLen) {
        if (val == null) return null;
        return val.length() <= maxLen ? val : val.substring(0, maxLen);
    }

    public record ValidatedPolicyPair(PolicyDocument terms, PolicyDocument privacy) {}
}
