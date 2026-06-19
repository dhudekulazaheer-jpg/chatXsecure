package com.chatxecure.controller;

import com.chatxecure.model.ChatMessage;
import com.chatxecure.repository.MessageRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "*")
public class MessageController {

    @Autowired
    private MessageRepository messageRepository;

    @GetMapping("/history")
    public List<ChatMessage> getChatHistory(
            @RequestParam String senderKey,
            @RequestParam String recipientKey) {
        
        // Handle public multi-user chat rooms or group channels differently than private message logs
        if ("GLOBAL_WORKSPACE".equals(recipientKey) || "BOT".equals(recipientKey) || recipientKey.startsWith("GROUP_")) {
            return messageRepository.findAll().stream()
                    .filter(msg -> recipientKey.equals(msg.getRecipientKey()))
                    .collect(Collectors.toList());
        }

        // Trace two-way communication between sender and recipient
        return messageRepository.findAll().stream()
                .filter(msg -> 
                    (senderKey.equals(msg.getSenderKey()) && recipientKey.equals(msg.getRecipientKey())) ||
                    (recipientKey.equals(msg.getSenderKey()) && senderKey.equals(msg.getRecipientKey()))
                )
                .collect(Collectors.toList());
    }
}