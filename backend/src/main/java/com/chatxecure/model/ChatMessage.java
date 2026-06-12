package com.chatxecure.model;

public class ChatMessage {
    private String senderKey;
    private String recipientKey;
    private String content;
    private String timestamp;

    public ChatMessage() {}

    public ChatMessage(String senderKey, String recipientKey, String content, String timestamp) {
        this.senderKey = senderKey;
        this.recipientKey = recipientKey;
        this.content = content;
        this.timestamp = timestamp;
    }

    // Getters and Setters for JSON mapping
    public String getSenderKey() { return senderKey; }
    public void setSenderKey(String senderKey) { this.senderKey = senderKey; }

    public String getRecipientKey() { return recipientKey; }
    public void setRecipientKey(String recipientKey) { this.recipientKey = recipientKey; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }
}