package com.wanderlit.auth.security;

import com.nimbusds.jose.JOSEException;
import com.nimbusds.jose.JOSEObjectType;
import com.nimbusds.jose.JWSAlgorithm;
import com.nimbusds.jose.JWSHeader;
import com.nimbusds.jose.crypto.ECDSASigner;
import com.nimbusds.jwt.JWTClaimsSet;
import com.nimbusds.jwt.SignedJWT;
import com.wanderlit.auth.config.AuthProvidersProperties;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyFactory;
import java.security.NoSuchAlgorithmException;
import java.security.interfaces.ECPrivateKey;
import java.security.spec.InvalidKeySpecException;
import java.security.spec.PKCS8EncodedKeySpec;
import java.time.Instant;
import java.util.Base64;
import java.util.Date;

@Service
public class AppleClientSecretService {

    private static final String APPLE_AUDIENCE = "https://appleid.apple.com";
    private final AuthProvidersProperties properties;

    public AppleClientSecretService(AuthProvidersProperties properties) {
        this.properties = properties;
    }

    public String generateClientSecret() {
        AuthProvidersProperties.Apple apple = properties.getApple();
        if (!apple.isConfigured()) {
            throw new IllegalStateException("Sign in with Apple is not configured.");
        }

        ECPrivateKey privateKey = resolvePrivateKey(apple);
        return generateClientSecret(
            apple.getTeamId(),
            apple.getClientId(),
            apple.getKeyId(),
            privateKey,
            Instant.now()
        );
    }

    ECPrivateKey resolvePrivateKey(AuthProvidersProperties.Apple apple) {
        if (apple.getPrivateKey() != null && !apple.getPrivateKey().isBlank()) {
            return parseEcPrivateKeyFromPem(apple.getPrivateKey());
        }
        if (apple.getPrivateKeyPath() != null && !apple.getPrivateKeyPath().isBlank()) {
            return loadPrivateKey(Path.of(apple.getPrivateKeyPath()));
        }
        throw new IllegalStateException("Apple private key is not configured.");
    }

    public String generateClientSecret(
        String teamId,
        String clientId,
        String keyId,
        ECPrivateKey privateKey,
        Instant now
    ) {
        try {
            JWSHeader header = new JWSHeader.Builder(JWSAlgorithm.ES256)
                .keyID(keyId)
                .type(JOSEObjectType.JWT)
                .build();

            Instant expiresAt = now.plusSeconds(300);
            JWTClaimsSet claims = new JWTClaimsSet.Builder()
                .issuer(teamId)
                .issueTime(Date.from(now))
                .expirationTime(Date.from(expiresAt))
                .audience(APPLE_AUDIENCE)
                .subject(clientId)
                .build();

            SignedJWT signedJwt = new SignedJWT(header, claims);
            signedJwt.sign(new ECDSASigner(privateKey));
            return signedJwt.serialize();
        } catch (JOSEException ex) {
            throw new IllegalStateException("Failed to sign Apple client secret JWT", ex);
        }
    }

    ECPrivateKey loadPrivateKey(Path keyPath) {
        try {
            String pem = Files.readString(keyPath, StandardCharsets.UTF_8);
            return parseEcPrivateKeyFromPem(pem);
        } catch (IOException ex) {
            throw new IllegalStateException("Unable to read Apple private key file at " + keyPath, ex);
        }
    }

    public ECPrivateKey parseEcPrivateKeyFromPem(String pem) {
        String normalized = pem.replace("\\r\\n", "\n").replace("\\n", "\n");
        String sanitized = normalized
            .replace("-----BEGIN PRIVATE KEY-----", "")
            .replace("-----END PRIVATE KEY-----", "")
            .replaceAll("\\s+", "");

        byte[] keyBytes = Base64.getDecoder().decode(sanitized);
        try {
            KeyFactory keyFactory = KeyFactory.getInstance("EC");
            return (ECPrivateKey) keyFactory.generatePrivate(new PKCS8EncodedKeySpec(keyBytes));
        } catch (NoSuchAlgorithmException | InvalidKeySpecException ex) {
            throw new IllegalStateException("Invalid Apple ES256 PKCS#8 private key", ex);
        }
    }
}
