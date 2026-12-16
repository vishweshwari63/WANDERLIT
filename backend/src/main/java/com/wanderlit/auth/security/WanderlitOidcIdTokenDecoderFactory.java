package com.wanderlit.auth.security;

import com.wanderlit.auth.config.AuthProvidersProperties;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.client.oidc.authentication.OidcIdTokenDecoderFactory;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtDecoderFactory;
import org.springframework.security.oauth2.jwt.JwtTimestampValidator;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

@Component
public class WanderlitOidcIdTokenDecoderFactory implements JwtDecoderFactory<ClientRegistration> {

    private static final Logger log = LoggerFactory.getLogger(WanderlitOidcIdTokenDecoderFactory.class);
    private static final Set<String> MULTI_TENANT_MODES = Set.of("common", "organizations", "consumers");
    private static final String MICROSOFT_CONSUMERS_TID = "9188040d-6c67-4c5b-b112-36a304b66dad";

    private final OidcIdTokenDecoderFactory delegate;
    private final AuthProvidersProperties properties;

    public WanderlitOidcIdTokenDecoderFactory(AuthProvidersProperties properties) {
        this.properties = properties;
        this.delegate = new OidcIdTokenDecoderFactory();
        this.delegate.setJwtValidatorFactory(this::buildValidator);
    }

    @Override
    public JwtDecoder createDecoder(ClientRegistration clientRegistration) {
        return delegate.createDecoder(clientRegistration);
    }

    public OAuth2TokenValidator<Jwt> buildValidator(ClientRegistration registration) {
        OAuth2TokenValidator<Jwt> timestampValidator = new JwtTimestampValidator();
        OAuth2TokenValidator<Jwt> audienceValidator =
            jwt -> validateAudience(jwt, registration.getClientId(), registration.getRegistrationId());
        OAuth2TokenValidator<Jwt> issuerValidator = jwt -> validateIssuer(jwt, registration);

        return new DelegatingOAuth2TokenValidator<>(timestampValidator, audienceValidator, issuerValidator);
    }

    private OAuth2TokenValidatorResult validateAudience(Jwt jwt, String expectedClientId, String regId) {
        List<String> audiences = jwt.getAudience();
        if (audiences != null && audiences.contains(expectedClientId)) {
            return OAuth2TokenValidatorResult.success();
        }
        log.warn(
            "OIDC ID token audience validation failed | provider={} | stage=ID_TOKEN_VALIDATION | audCount={}",
            regId,
            audiences != null ? audiences.size() : 0
        );
        return OAuth2TokenValidatorResult.failure(
            new OAuth2Error("invalid_token", "ID token audience does not match client ID.", null)
        );
    }

    private OAuth2TokenValidatorResult validateIssuer(Jwt jwt, ClientRegistration registration) {
        String issuer = jwt.getIssuer() != null ? jwt.getIssuer().toString() : jwt.getClaimAsString("iss");
        String regId = registration.getRegistrationId();

        if ("google".equals(regId)) {
            if ("https://accounts.google.com".equals(issuer) || "accounts.google.com".equals(issuer)) {
                return OAuth2TokenValidatorResult.success();
            }
            return invalidIssuer(regId, "Google ID token issuer mismatch.");
        }

        if ("apple".equals(regId)) {
            if ("https://appleid.apple.com".equals(issuer)) {
                return OAuth2TokenValidatorResult.success();
            }
            return invalidIssuer(regId, "Apple ID token issuer mismatch.");
        }

        if ("microsoft".equals(regId)) {
            String configuredTenant = properties.getMicrosoft().getTenantId().trim().toLowerCase();
            String tokenTid = jwt.getClaimAsString("tid");
            if (tokenTid == null || tokenTid.isBlank()) {
                return invalidIssuer(regId, "Microsoft ID token missing tenant identifier (tid).");
            }

            if ("consumers".equals(configuredTenant) && !MICROSOFT_CONSUMERS_TID.equalsIgnoreCase(tokenTid)) {
                return invalidIssuer(regId, "Microsoft ID token is not from a personal consumer account.");
            }
            if ("organizations".equals(configuredTenant) && MICROSOFT_CONSUMERS_TID.equalsIgnoreCase(tokenTid)) {
                return invalidIssuer(regId, "Microsoft ID token is not from an organizational tenant.");
            }
            if (!MULTI_TENANT_MODES.contains(configuredTenant) && !configuredTenant.equalsIgnoreCase(tokenTid)) {
                return invalidIssuer(regId, "Microsoft ID token tenant does not match configured tenant.");
            }

            String expectedIssuer = "https://login.microsoftonline.com/" + tokenTid + "/v2.0";
            if (expectedIssuer.equalsIgnoreCase(issuer)) {
                return OAuth2TokenValidatorResult.success();
            }
            return invalidIssuer(regId, "Microsoft ID token issuer does not match tenant claim.");
        }

        return OAuth2TokenValidatorResult.success();
    }

    private OAuth2TokenValidatorResult invalidIssuer(String regId, String description) {
        log.warn(
            "OIDC ID token issuer validation failed | provider={} | stage=ID_TOKEN_VALIDATION | message={}",
            regId,
            description
        );
        return OAuth2TokenValidatorResult.failure(new OAuth2Error("invalid_token", description, null));
    }
}
