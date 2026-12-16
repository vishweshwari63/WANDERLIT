package com.wanderlit.auth;

import com.wanderlit.auth.config.AuthProvidersProperties;
import com.wanderlit.auth.security.OAuth2AuthenticationFailureHandler;
import com.wanderlit.auth.security.WanderlitClientRegistrationRepository;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;
import org.springframework.security.oauth2.client.registration.ClientRegistration;
import org.springframework.security.oauth2.core.ClientAuthenticationMethod;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.web.client.HttpClientErrorException;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class MicrosoftOAuthDiagnosticsTest {

    @Test
    void microsoftClientRegistrationTrimsCredentialsAndOmitsGraphUserInfoWhileKeepingGoogleIntact() {
        AuthProvidersProperties props = new AuthProvidersProperties();
        props.getGoogle().setClientId("  google-id  ");
        props.getGoogle().setClientSecret("  google-secret  ");
        props.getMicrosoft().setClientId("  ms-client-id  ");
        props.getMicrosoft().setClientSecret("  ms-secret-value  ");
        props.getMicrosoft().setTenantId(" common ");

        WanderlitClientRegistrationRepository repo = new WanderlitClientRegistrationRepository(props);

        ClientRegistration google = repo.findByRegistrationId("google");
        assertNotNull(google);
        assertEquals("google-id", google.getClientId());
        assertEquals("google-secret", google.getClientSecret());
        assertEquals(ClientAuthenticationMethod.CLIENT_SECRET_BASIC, google.getClientAuthenticationMethod());
        assertEquals(
            "https://openidconnect.googleapis.com/v1/userinfo",
            google.getProviderDetails().getUserInfoEndpoint().getUri()
        );

        ClientRegistration microsoft = repo.findByRegistrationId("microsoft");
        assertNotNull(microsoft);
        assertEquals("ms-client-id", microsoft.getClientId());
        assertEquals("ms-secret-value", microsoft.getClientSecret());
        assertEquals(ClientAuthenticationMethod.CLIENT_SECRET_POST, microsoft.getClientAuthenticationMethod());
        assertEquals(
            "https://login.microsoftonline.com/common/oauth2/v2.0/authorize",
            microsoft.getProviderDetails().getAuthorizationUri()
        );
        assertEquals(
            "https://login.microsoftonline.com/common/oauth2/v2.0/token",
            microsoft.getProviderDetails().getTokenUri()
        );
        assertNull(microsoft.getProviderDetails().getUserInfoEndpoint().getUri());
    }

    @Test
    void failureHandlerMasksInternalDetailsAndAadstsFromFrontendRedirect() throws Exception {
        AuthProvidersProperties props = new AuthProvidersProperties();
        props.setFrontendUrl("http://localhost:5173");

        OAuth2AuthenticationFailureHandler handler = new OAuth2AuthenticationFailureHandler(props);

        HttpClientErrorException restCause = HttpClientErrorException.create(
            HttpStatus.UNAUTHORIZED,
            "Unauthorized",
            HttpHeaders.EMPTY,
            "{\"error\":\"invalid_client\",\"error_description\":\"AADSTS7000215: Invalid client secret provided.\"}".getBytes(StandardCharsets.UTF_8),
            StandardCharsets.UTF_8
        );
        OAuth2AuthenticationException authException = new OAuth2AuthenticationException(
            new OAuth2Error("invalid_token_response", "Token exchange failed with client_secret=super-secret", null),
            restCause
        );

        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/login/oauth2/code/microsoft");
        MockHttpServletResponse response = new MockHttpServletResponse();

        handler.onAuthenticationFailure(request, response, authException);

        String redirectUrl = response.getRedirectedUrl();
        assertEquals("http://localhost:5173/login?authError=oauth_failed", redirectUrl);
        assertTrue(!redirectUrl.contains("AADSTS7000215"));
        assertTrue(!redirectUrl.contains("super-secret"));
    }
}
