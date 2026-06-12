package com.chatxecure.model;

public class KeyResponse {
    private String chatKey;

    public KeyResponse(String chatKey) {
        this.chatKey = chatKey;
    }

    // Getters and Setters are required for Jackson to serialize this object into JSON
    public String getChatKey() { return chatKey; }
    public void setChatKey(String chatKey) { this.chatKey = chatKey; }
}