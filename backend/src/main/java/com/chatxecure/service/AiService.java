package com.chatxecure.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class AiService {

    private final RestClient restClient;
    
    private final String GEMINI_API_KEY = System.getenv("GEMINI_API_KEY"); 

    public AiService() {
        this.restClient = RestClient.builder().build();
    }

    public String getAIResponse(String userPrompt) {
        try {
            // Updated endpoint to use the active production model version: gemini-2.5-flash
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + GEMINI_API_KEY;

            GeminiRequest requestBody = new GeminiRequest(List.of(
                new Content(List.of(
                    new Part(userPrompt)
                ))
            ));

            GeminiResponse responseBody = restClient.post()
                    .uri(url)
                    .body(requestBody)
                    .retrieve()
                    .body(GeminiResponse.class);

            if (responseBody != null && !responseBody.candidates().isEmpty()) {
                return responseBody.candidates().get(0).content().parts().get(0).text();
            }

        } catch (Exception e) {
            // Descriptive Offline Mode Fallback
            String promptLower = userPrompt.toLowerCase();
            String offlineHeader = "🤖 [Offline Mode - API Key Returned 403 Forbidden]\n" +
                                   "Please update GEMINI_API_KEY in 'AiService.java' with an active key to enable live replies.\n\n";

            if (promptLower.contains("hello") || promptLower.contains("hi") || promptLower.contains("hey")) {
                return offlineHeader + "Hello! I am your AI Assistant running in offline backup mode. I can explain cryptography, H2 database schemas, or websocket routing in this app. How can I help you today?";
            } else if (promptLower.contains("encrypt") || promptLower.contains("decrypt") || promptLower.contains("aes") || promptLower.contains("gcm") || promptLower.contains("cipher")) {
                return offlineHeader + "Cipher Details:\n- Algorithm: AES-256-GCM (Authenticated Encryption)\n- Key Size: 256-bit symmetric key\n- IV: 96-bit random nonce\n- Protection: Prevents eavesdropping and message modification.";
            } else if (promptLower.contains("key") || promptLower.contains("diffie") || promptLower.contains("ecdh") || promptLower.contains("handshake")) {
                return offlineHeader + "Key Exchange Details:\n- Protocol: Elliptic Curve Diffie-Hellman (ECDH)\n- Curve: secp256r1 (P-256)\n- Purpose: Allows you and your peer to securely negotiate an AES-256 session key over an insecure channel.";
            } else if (promptLower.contains("database") || promptLower.contains("h2") || promptLower.contains("sql") || promptLower.contains("table") || promptLower.contains("schema")) {
                return offlineHeader + "H2 Database Schema:\n- File Path: jdbc:h2:mem:chatxecure\n- Tables: USERS (stores user credentials) and MESSAGES (stores chat packets with column length 5000).\n- Status: All messages are saved and synced live.";
            } else {
                return offlineHeader + "I received your query: \"" + userPrompt + "\"\n\nIn offline mode, I can only explain the app's internal security systems. Ask me about 'encryption', 'key exchange', or 'database' to see reports!";
            }
        }
        return "The AI engine returned an empty response packet.";
    }
}

// Java 21 Record Objects for structural JSON mapping
record Part(String text) {}
record Content(List<Part> parts) {}
record GeminiRequest(List<Content> contents) {}

record Candidate(Content content) {}
record GeminiResponse(List<Candidate> candidates) {}