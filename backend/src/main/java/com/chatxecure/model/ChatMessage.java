package com.chatxecure.model;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.Column;

@Entity
@Table(name = "messages")
public class ChatMessage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String senderKey;
    private String recipientKey;

    @Column(length = 5000)
    private String content;

    private String timestamp;
    private String status = "SENT";
    private Long parentMessageId;
    private String parentMessageContent;
    private boolean edited;
    private boolean deleted;
    private boolean pinned;
    private Long selfDestructDuration;
    private Long expiryTime;
    private String messageType = "TEXT";

    public ChatMessage() {}

    public ChatMessage(String senderKey, String recipientKey, String content, String timestamp) {
        this.senderKey = senderKey;
        this.recipientKey = recipientKey;
        this.content = content;
        this.timestamp = timestamp;
        this.status = "SENT";
        this.messageType = "TEXT";
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    // Getters and Setters for JSON mapping
    public String getSenderKey() { return senderKey; }
    public void setSenderKey(String senderKey) { this.senderKey = senderKey; }

    public String getRecipientKey() { return recipientKey; }
    public void setRecipientKey(String recipientKey) { this.recipientKey = recipientKey; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getTimestamp() { return timestamp; }
    public void setTimestamp(String timestamp) { this.timestamp = timestamp; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getParentMessageId() { return parentMessageId; }
    public void setParentMessageId(Long parentMessageId) { this.parentMessageId = parentMessageId; }

    public String getParentMessageContent() { return parentMessageContent; }
    public void setParentMessageContent(String parentMessageContent) { this.parentMessageContent = parentMessageContent; }

    public boolean isEdited() { return edited; }
    public void setEdited(boolean edited) { this.edited = edited; }

    public boolean isDeleted() { return deleted; }
    public void setDeleted(boolean deleted) { this.deleted = deleted; }

    public boolean isPinned() { return pinned; }
    public void setPinned(boolean pinned) { this.pinned = pinned; }

    public Long getSelfDestructDuration() { return selfDestructDuration; }
    public void setSelfDestructDuration(Long selfDestructDuration) { this.selfDestructDuration = selfDestructDuration; }

    public Long getExpiryTime() { return expiryTime; }
    public void setExpiryTime(Long expiryTime) { this.expiryTime = expiryTime; }

    public String getMessageType() { return messageType; }
    public void setMessageType(String messageType) { this.messageType = messageType; }
}