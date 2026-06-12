package com.chatxecure.service;

import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.util.Base64;

@Service
public class KeyGenerationService {

    // SecureRandom uses OS-level entropy, making it unpredictable and cryptographically safe
    private final SecureRandom secureRandom = new SecureRandom();

    public String generateSecureChatKey() {
        byte[] randomBytes = new byte[32]; // 256 bits of cryptographic strength
        secureRandom.nextBytes(randomBytes);
        
        // Converts to a URL-safe Base64 string that lacks confusing symbols (+, /, =)
        return Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);
    }
}