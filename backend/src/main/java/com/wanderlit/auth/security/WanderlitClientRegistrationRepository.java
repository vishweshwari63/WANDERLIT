package com.wanderlit.auth.security;

import com.wanderlit.auth.config.AuthProvidersProperties;
import com.wanderlit.auth.model.AuthProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.client.registration.ClientRegistrationRepository;
import org.springframework.security.oauth2.core.AuthorizationGrantType;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;
import org.springframework.security.oauth2.core.oidc.IdTokenClaimNames;
import org.springframework.stereotype.Component;

import java.util.Collections;
import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Set;
import java.util.regex.Pattern;

@Component
public class WanderlitClientRegistrationRepository implements ClientRegistrationRepository, Iterable<ClientRegistration> {

    private static final Logger log = LoggerFactory.getLogger(WanderlitClientRegistrationRepository.class);
    private static final Pattern UUID_PATTERN = Pattern.compile(
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$"
    );
    private static final Set<String> MULTI_TENANT_MODES = Set.of("common", "organizations", "consumers");

    private final AuthProvidersProperties properties;
    private final Map<String, ClientRegistration> registrations;

    public WanderlitClientRegistrationRepository(AuthProvidersProperties properties) {
        this.properties = properties;
        this.registrations = buildRegistrations(properties);
    }

    @Override
    public ClientRegistration findByRegistrationId(String registrationId) {
        if (registrationId == null) {
            return null;
        }
        return registrations.get(registrationId.toLowerCase());
    }

    @Override
    public Iterator<ClientRegistration> iterator() {
        return Collections.unmodifiableCollection(registrations.values()).iterator();
    }

    public boolean isProviderConfigured(AuthProvider provider) {
        return registrations.containsKey(provider.getRegistrationId());
    }

    private Map<String, ClientRegistration> buildRegistrations(AuthProvidersProperties props) {
        Map<String, ClientRegistration> map = new LinkedHashMap<>();
        String baseRedirectUri = "{baseUrl}/login/oauth2/code/{registrationId}";

        if (props.getGoogle().isConfigured()) {
            map.put("google", ClientRegistration.withRegistrationId("google")
                .clientId(props.getGoogle().getClientId().trim())
                .clientSecret(props.getGoogle().getClientSecret().trim())
                .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_BASIC)
                .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                .redirectUri(baseRedirectUri)
                .scope("openid", "profile", "email")
                .authorizationUri("https://accounts.google.com/o/oauth2/v2/auth")
                .tokenUri("https://oauth2.googleapis.com/token")
                .jwkSetUri("https://www.googleapis.com/oauth2/v3/certs")
                .userInfoUri("https://openidconnect.googleapis.com/v1/userinfo")
                .issuerUri("https://accounts.google.com")
                .userNameAttributeName(IdTokenClaimNames.SUB)
                .clientName("Google")
                .build());
            log.info("Registered OAuth2 provider 'google' (redirectUriTemplate={})", baseRedirectUri);
        }

        if (props.getMicrosoft().isConfigured()) {
            String tenant = props.getMicrosoft().getTenantId().trim();
            String clientSecret = props.getMicrosoft().getClientSecret().trim();
            String authorityBase = "https://login.microsoftonline.com/" + tenant;

            if (UUID_PATTERN.matcher(clientSecret).matches()) {
                log.warn(
                    "MICROSOFT_CLIENT_SECRET matches UUID format (36 chars), which usually indicates an Entra Secret ID rather than the Secret Value (AADSTS7000215)."
                );
            }
            if (!MULTI_TENANT_MODES.contains(tenant.toLowerCase())) {
                log.warn(
                    "MICROSOFT_TENANT_ID is configured as a single tenant directory; personal Microsoft accounts and external tenants require MICROSOFT_TENANT_ID=common."
                );
            }

            // Microsoft Entra v2 OIDC ID tokens include sub/email/preferred_username/name/tid;
            // omit Graph userInfoUri so personal Microsoft accounts do not fail on /oidc/userinfo without User.Read.
            map.put("microsoft", ClientRegistration.withRegistrationId("microsoft")
                .clientId(props.getMicrosoft().getClientId().trim())
                .clientSecret(clientSecret)
                .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_POST)
                .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                .redirectUri(baseRedirectUri)
                .scope("openid", "profile", "email")
                .authorizationUri(authorityBase + "/oauth2/v2.0/authorize")
                .tokenUri(authorityBase + "/oauth2/v2.0/token")
                .jwkSetUri(authorityBase + "/discovery/v2.0/keys")
                .issuerUri(authorityBase + "/v2.0")
                .userNameAttributeName(IdTokenClaimNames.SUB)
                .clientName("Microsoft")
                .build());
            log.info(
                "Registered OAuth2 provider 'microsoft' (tenantMode={}, redirectUriTemplate={})",
                MULTI_TENANT_MODES.contains(tenant.toLowerCase()) ? tenant.toLowerCase() : "single-tenant",
                baseRedirectUri
            );
        }

        if (props.getApple().isConfigured()) {
            map.put("apple", ClientRegistration.withRegistrationId("apple")
                .clientId(props.getApple().getClientId().trim())
                .clientSecret("__DYNAMIC_APPLE_CLIENT_SECRET__")
                .clientAuthenticationMethod(ClientAuthenticationMethod.CLIENT_SECRET_POST)
                .authorizationGrantType(AuthorizationGrantType.AUTHORIZATION_CODE)
                .redirectUri(baseRedirectUri)
                .scope("openid", "name", "email")
                .authorizationUri("https://appleid.apple.com/auth/authorize")
                .tokenUri("https://appleid.apple.com/auth/token")
                .jwkSetUri("https://appleid.apple.com/auth/keys")
                .issuerUri("https://appleid.apple.com")
                .userNameAttributeName(IdTokenClaimNames.SUB)
                .clientName("Apple")
                .build());
        }

        return map;
    }
}
