package com.wanderlit.auth;

import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.crypto.ECDSAVerifier;
import com.nimbusds.jwt.SignedJWT;
import com.wanderlit.auth.config.AuthProvidersProperties;
import com.wanderlit.auth.security.AppleClientSecretService;
import org.junit.jupiter.api.Test;

import java.security.KeyPair;
import java.security.KeyPairGenerator;
import java.security.interfaces.ECPrivateKey;
import java.security.interfaces.ECPublicKey;
import java.security.spec.ECGenParameterSpec;
import java.time.Instant;
import java.util.Base64;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class AppleClientSecretServiceTest {

    @Test
    void generatesValidEs256ClientSecretJwtFromPkcs8Key() throws Exception {
        KeyPairGenerator kpg = KeyPairGenerator.getInstance("EC");
        kpg.initialize(new ECGenParameterSpec("secp256r1"));
        KeyPair keyPair = kpg.generateKeyPair();

        String pkcs8Pem = "-----BEGIN PRIVATE KEY-----\n"
            + Base64.getMimeEncoder(64, "\n".getBytes()).encodeToString(keyPair.getPrivate().getEncoded())
            + "\n-----END PRIVATE KEY-----";

        AppleClientSecretService service = new AppleClientSecretService(new AuthProvidersProperties());
        ECPrivateKey parsedKey = service.parseEcPrivateKeyFromPem(pkcs8Pem);

        Instant now = Instant.now();
        String jwtString = service.generateClientSecret(
            "TEAM987654",
            "com.wanderlit.service",
            "KEY1234567",
            parsedKey,
            now
        );

        SignedJWT signedJwt = SignedJWT.parse(jwtString);
        assertEquals(JWSAlgorithm.ES256, signedJwt.getHeader().getAlgorithm());
        assertEquals("KEY1234567", signedJwt.getHeader().getKeyID());
        assertTrue(signedJwt.verify(new ECDSAVerifier((ECPublicKey) keyPair.getPublic())));
        assertEquals("TEAM987654", signedJwt.getJWTClaimsSet().getIssuer());
        assertEquals("com.wanderlit.service", signedJwt.getJWTClaimsSet().getSubject());
        assertEquals(List.of("https://appleid.apple.com"), signedJwt.getJWTClaimsSet().getAudience());
    }

    @Test
    void generatesClientSecretFromInlinePrivateKeyWithEscapedNewlines() throws Exception {
        KeyPairGenerator kpg = KeyPairGenerator.getInstance("EC");
        kpg.initialize(new ECGenParameterSpec("secp256r1"));
        KeyPair keyPair = kpg.generateKeyPair();

        String singleLineEscapedPem = "-----BEGIN PRIVATE KEY-----\\n"
            + Base64.getEncoder().encodeToString(keyPair.getPrivate().getEncoded())
            + "\\n-----END PRIVATE KEY-----";

        AuthProvidersProperties props = new AuthProvidersProperties();
        props.getApple().setClientId("com.wanderlit.web");
        props.getApple().setTeamId("TEAM987654");
        props.getApple().setKeyId("KEY1234567");
        props.getApple().setPrivateKey(singleLineEscapedPem);

        AppleClientSecretService service = new AppleClientSecretService(props);
        String jwtString = service.generateClientSecret();
        SignedJWT signedJwt = SignedJWT.parse(jwtString);
        assertEquals(JWSAlgorithm.ES256, signedJwt.getHeader().getAlgorithm());
        assertTrue(signedJwt.verify(new ECDSAVerifier((ECPublicKey) keyPair.getPublic())));
        assertEquals("com.wanderlit.web", signedJwt.getJWTClaimsSet().getSubject());
    }

    @Test
    void throwsWhenAppleIsNotConfigured() {
        AppleClientSecretService service = new AppleClientSecretService(new AuthProvidersProperties());
        assertThrows(IllegalStateException.class, service::generateClientSecret);
    }
}
