package com.wanderlit.auth.security;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.client.endpoint.OAuth2AccessTokenResponseClient;
import org.springframework.security.oauth2.client.endpoint.OAuth2AuthorizationCodeGrantRequest;
import org.springframework.security.oauth2.client.endpoint.RestClientAuthorizationCodeTokenResponseClient;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.endpoint.OAuth2AccessTokenResponse;
import org.springframework.stereotype.Component;

@Component
public class WanderlitAuthorizationCodeTokenResponseClient
    implements OAuth2AccessTokenResponseClient<OAuth2AuthorizationCodeGrantRequest> {

    private static final Logger log = LoggerFactory.getLogger(WanderlitAuthorizationCodeTokenResponseClient.class);

    private final RestClientAuthorizationCodeTokenResponseClient delegate =
        new RestClientAuthorizationCodeTokenResponseClient();
    private final AppleClientSecretService appleClientSecretService;

    public WanderlitAuthorizationCodeTokenResponseClient(AppleClientSecretService appleClientSecretService) {
        this.appleClientSecretService = appleClientSecretService;
    }

    @Override
    public OAuth2AccessTokenResponse getTokenResponse(OAuth2AuthorizationCodeGrantRequest grantRequest) {
        ClientRegistration registration = grantRequest.getClientRegistration();
        String providerId = registration.getRegistrationId();
        OAuth2AuthorizationCodeGrantRequest effectiveRequest = grantRequest;

        if ("apple".equals(providerId)) {
            String dynamicClientSecret = appleClientSecretService.generateClientSecret();
            ClientRegistration appleRegistration = ClientRegistration.withClientRegistration(registration)
                .clientSecret(dynamicClientSecret)
                .build();

            effectiveRequest = new OAuth2AuthorizationCodeGrantRequest(
                appleRegistration,
                grantRequest.getAuthorizationExchange()
            );
        }

        try {
            return delegate.getTokenResponse(effectiveRequest);
        } catch (RuntimeException ex) {
            OAuth2Error oauthError = OAuth2DiagnosticSupport.extractOAuthError(ex);
            String errorCode = oauthError != null ? oauthError.getErrorCode() : "unknown";
            Integer httpStatus = OAuth2DiagnosticSupport.extractHttpStatus(ex);
            String aadsts = OAuth2DiagnosticSupport.extractAadstsCode(ex, oauthError);
            String detail = OAuth2DiagnosticSupport.buildDiagnosticMessage(ex, oauthError);

            log.warn(
                "OAuth2 token exchange failed | provider={} | stage=TOKEN_EXCHANGE | errorCode={} | aadsts={} | httpStatus={} | exceptionClass={} | message={}",
                providerId,
                errorCode,
                aadsts != null ? aadsts : "none",
                httpStatus != null ? httpStatus : "n/a",
                ex.getClass().getSimpleName(),
                detail
            );
            throw ex;
        }
    }
}
