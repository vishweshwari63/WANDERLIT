package com.wanderlit.auth;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.allOf;
import static org.hamcrest.Matchers.containsString;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class OAuth2EndpointFlowTest {

    @Autowired
    private MockMvc mockMvc;

    @Test
    void googleMicrosoftAndAppleAuthorizationEndpointsRedirectWithPkceStateAndNonce() throws Exception {
        // 1. Google authorization initiation
        MvcResult googleRes = mockMvc.perform(get("/oauth2/authorization/google"))
            .andExpect(status().is3xxRedirection())
            .andExpect(header().string("Location", allOf(
                containsString("https://accounts.google.com/o/oauth2/v2/auth"),
                containsString("client_id=test-google-client-id"),
                containsString("code_challenge="),
                containsString("code_challenge_method=S256"),
                containsString("state="),
                containsString("nonce="),
                containsString("prompt=select_account"),
                containsString("redirect_uri=http://localhost/login/oauth2/code/google")
            )))
            .andReturn();
        assertNotNull(googleRes.getRequest().getSession(false));

        // 2. Microsoft authorization initiation
        mockMvc.perform(get("/oauth2/authorization/microsoft"))
            .andExpect(status().is3xxRedirection())
            .andExpect(header().string("Location", allOf(
                containsString("https://login.microsoftonline.com/common/oauth2/v2.0/authorize"),
                containsString("client_id=test-microsoft-client-id"),
                containsString("code_challenge="),
                containsString("code_challenge_method=S256"),
                containsString("state="),
                containsString("nonce=")
            )));

        // 3. Apple authorization initiation (requires response_mode=form_post)
        mockMvc.perform(get("/oauth2/authorization/apple"))
            .andExpect(status().is3xxRedirection())
            .andExpect(header().string("Location", allOf(
                containsString("https://appleid.apple.com/auth/authorize"),
                containsString("client_id=com.wanderlit.web"),
                containsString("response_mode=form_post"),
                containsString("code_challenge="),
                containsString("state="),
                containsString("nonce=")
            )));
    }

    @Test
    void providersEndpointListsAllThreeConfiguredInTestProfile() throws Exception {
        mockMvc.perform(get("/api/auth/providers"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$[0].id").value("google"))
            .andExpect(jsonPath("$[0].configured").value(true))
            .andExpect(jsonPath("$[1].id").value("microsoft"))
            .andExpect(jsonPath("$[1].configured").value(true))
            .andExpect(jsonPath("$[2].id").value("apple"))
            .andExpect(jsonPath("$[2].configured").value(true));
    }
}
