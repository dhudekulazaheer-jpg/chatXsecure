package com.chatxecure.controller;

import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Map;
import java.util.List;
import java.util.ArrayList;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.scheduling.annotation.Scheduled;

import com.chatxecure.model.ChatMessage;
import com.chatxecure.service.AiService;
import com.chatxecure.repository.MessageRepository;
import com.fasterxml.jackson.databind.ObjectMapper;

@Controller
public class ChatController {

    private final SimpMessagingTemplate messagingTemplate;
    private final AiService aiService;
    private final MessageRepository messageRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    // Constructor Dependency Injection
    public ChatController(SimpMessagingTemplate messagingTemplate, 
                          AiService aiService, 
                          MessageRepository messageRepository) {
        this.messagingTemplate = messagingTemplate;
        this.aiService = aiService;
        this.messageRepository = messageRepository;
    }

    @MessageMapping("/chat.send")
    public void processMessage(@Payload ChatMessage message) {
        if (message.getSelfDestructDuration() != null && message.getSelfDestructDuration() > 0) {
            message.setExpiryTime(System.currentTimeMillis() + message.getSelfDestructDuration() * 1000);
        }
        // Persist user's message to H2 Database
        messageRepository.save(message);

        // 1. Forward original message instantly to target human peer
        String userDestination = "/queue/messages/" + message.getRecipientKey();
        messagingTemplate.convertAndSend(userDestination, message);

        // 2. Send back to the sender so the client UI registers the generated database ID
        String senderDestination = "/queue/messages/" + message.getSenderKey();
        messagingTemplate.convertAndSend(senderDestination, message);

        // 3. Intercept and route traffic destined for the AI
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

            // Persist AI response to database
            messageRepository.save(botResponse);

            // Fire the reply right back down the user's secure channel
            String botDestination = "/queue/messages/" + message.getSenderKey();
            messagingTemplate.convertAndSend(botDestination, botResponse);
        }
    }

    @MessageMapping("/chat.broadcast")
    public void processBroadcast(@Payload ChatMessage message) {
        if (message.getSelfDestructDuration() != null && message.getSelfDestructDuration() > 0) {
            message.setExpiryTime(System.currentTimeMillis() + message.getSelfDestructDuration() * 1000);
        }
        // Persist broadcast message to H2 Database
        messageRepository.save(message);

        // Forward broadcast message to all listening clients in the specified group/channel
        messagingTemplate.convertAndSend("/topic/group/" + message.getRecipientKey(), message);
    }

    @MessageMapping("/chat.status")
    @Transactional
    public void updateMessageStatus(@Payload Map<String, Object> payload) {
        try {
            Long messageId = Long.valueOf(payload.get("messageId").toString());
            String status = payload.get("status").toString();
            
            messageRepository.findById(messageId).ifPresent(msg -> {
                msg.setStatus(status);
                messageRepository.save(msg);
                
                // Notify sender of status update
                messagingTemplate.convertAndSend("/queue/messages/" + msg.getSenderKey(), msg);
            });
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @MessageMapping("/chat.typing")
    public void handleTyping(@Payload Map<String, Object> payload) {
        try {
            String senderKey = payload.get("senderKey").toString();
            String recipientKey = payload.get("recipientKey").toString();
            Boolean isTyping = Boolean.valueOf(payload.get("isTyping").toString());
            
            Map<String, Object> response = Map.of(
                "senderKey", senderKey,
                "isTyping", isTyping
            );
            
            messagingTemplate.convertAndSend("/queue/typing/" + recipientKey, response);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }


    @MessageMapping("/chat.edit")
    @Transactional
    public void editMessage(@Payload Map<String, Object> payload) {
        try {
            Long messageId = Long.valueOf(payload.get("messageId").toString());
            String newContent = payload.get("content").toString();
            
            messageRepository.findById(messageId).ifPresent(msg -> {
                msg.setContent(newContent);
                msg.setEdited(true);
                messageRepository.save(msg);
                
                Map<String, Object> updatePayload = Map.of(
                    "type", "MESSAGE_EDIT",
                    "messageId", messageId,
                    "content", newContent
                );
                
                if (msg.getRecipientKey().startsWith("GROUP_") || "GLOBAL_WORKSPACE".equals(msg.getRecipientKey())) {
                    messagingTemplate.convertAndSend("/topic/group/" + msg.getRecipientKey(), updatePayload);
                } else {
                    messagingTemplate.convertAndSend("/queue/messages/" + msg.getRecipientKey(), updatePayload);
                    messagingTemplate.convertAndSend("/queue/messages/" + msg.getSenderKey(), updatePayload);
                }
            });
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @MessageMapping("/chat.delete")
    @Transactional
    public void deleteMessage(@Payload Map<String, Object> payload) {
        try {
            Long messageId = Long.valueOf(payload.get("messageId").toString());
            
            messageRepository.findById(messageId).ifPresent(msg -> {
                msg.setDeleted(true);
                msg.setContent("This message was deleted");
                messageRepository.save(msg);
                
                Map<String, Object> updatePayload = Map.of(
                    "type", "MESSAGE_DELETE",
                    "messageId", messageId
                );
                
                if (msg.getRecipientKey().startsWith("GROUP_") || "GLOBAL_WORKSPACE".equals(msg.getRecipientKey())) {
                    messagingTemplate.convertAndSend("/topic/group/" + msg.getRecipientKey(), updatePayload);
                } else {
                    messagingTemplate.convertAndSend("/queue/messages/" + msg.getRecipientKey(), updatePayload);
                    messagingTemplate.convertAndSend("/queue/messages/" + msg.getSenderKey(), updatePayload);
                }
            });
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @MessageMapping("/call.signal")
    public void handleCallSignal(@Payload Map<String, Object> payload) {
        try {
            String recipientKey = payload.get("recipientKey").toString();
            messagingTemplate.convertAndSend("/queue/call.signal/" + recipientKey, payload);
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Scheduled(fixedRate = 1000)
    @Transactional
    public void cleanupSelfDestructMessages() {
        long now = System.currentTimeMillis();
        List<ChatMessage> expired = messageRepository.findAll().stream()
                .filter(msg -> msg.getExpiryTime() != null && msg.getExpiryTime() <= now && !msg.isDeleted())
                .toList();

        for (ChatMessage msg : expired) {
            msg.setDeleted(true);
            msg.setContent("This message has self-destructed");
            messageRepository.save(msg);

            Map<String, Object> updatePayload = Map.of(
                "type", "MESSAGE_DELETE",
                "messageId", msg.getId()
            );

            if (msg.getRecipientKey().startsWith("GROUP_") || "GLOBAL_WORKSPACE".equals(msg.getRecipientKey())) {
                messagingTemplate.convertAndSend("/topic/group/" + msg.getRecipientKey(), updatePayload);
            } else {
                messagingTemplate.convertAndSend("/queue/messages/" + msg.getRecipientKey(), updatePayload);
                messagingTemplate.convertAndSend("/queue/messages/" + msg.getSenderKey(), updatePayload);
            }
        }
    }
}