package com.chatxecure.controller;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.chatxecure.model.ChatMessage;
import com.chatxecure.service.AiService;

@Controller
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final AiService aiService;

    // Constructor Dependency Injection
    public ChatController(SimpMessagingTemplate messagingTemplate, AiService aiService) {
        this.messagingTemplate = messagingTemplate;
        this.aiService = aiService;
    }

    @MessageMapping("/chat.send")
    public void processMessage(@Payload ChatMessage message) {
        // 1. Forward original message instantly to target human peer
        String userDestination = "/queue/messages/" + message.getRecipientKey();
        messagingTemplate.convertAndSend(userDestination, message);

        // 2. Intercept and route traffic destined for the AI
        if ("BOT".equalsIgnoreCase(message.getRecipientKey())) {
            // Get live text generation directly from our Gemini Service layer
            String aiAnswer = aiService.getAIResponse(message.getContent());

            // Wrap the response in our signature chat message schema
            ChatMessage botResponse = new ChatMessage(
                "BOT",
                message.getSenderKey(),
                aiAnswer,
                LocalTime.now().format(DateTimeFormatter.ofPattern("HH:mm:ss"))
            );

            // Fire the reply right back down the user's secure channel
            String botDestination = "/queue/messages/" + message.getSenderKey();
            messagingTemplate.convertAndSend(botDestination, botResponse);
        }
    }
}