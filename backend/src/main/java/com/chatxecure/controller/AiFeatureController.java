package com.chatxecure.controller;

import com.chatxecure.model.ChatMessage;
import com.chatxecure.service.AiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiFeatureController {

    @Autowired
    private AiService aiService;

    @PostMapping("/summarize")
    public ResponseEntity<?> summarizeChat(@RequestBody List<ChatMessage> messages) {
        try {
            String conversation = messages.stream()
                .map(m -> (m.getSenderKey() != null ? m.getSenderKey().substring(Math.max(0, m.getSenderKey().length() - 8)) : "Unknown") + ": " + m.getContent())
                .collect(Collectors.joining("\n"));

            String prompt = "You are a professional assistant. Summarize the following chat room conversation logs. " +
                            "Identify and output:\n- Main discussion points\n- Action items\n- Key decisions\n" +
                            "Keep it concise, clear, and structured in Markdown format.\n\nConversation:\n" + conversation;

            String summary = aiService.getAIResponse(prompt);
            return ResponseEntity.ok(Map.of("summary", summary));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
