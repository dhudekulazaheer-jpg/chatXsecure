package com.chatxecure.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class AiService {

    private final RestClient restClient;
    
    // Configured with your live active key
    private final String GEMINI_API_KEY = "AIzaSyCOhFghsROLqj5PdADEhpSHVZ8vkflt3zo"; 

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
            return "Engine Connectivity Error: Unable to fetch live response. Details: " + e.getMessage();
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