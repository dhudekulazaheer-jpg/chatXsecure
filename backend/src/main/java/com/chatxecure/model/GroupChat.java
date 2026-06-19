package com.chatxecure.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "group_chats")
public class GroupChat {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String groupKey;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String ownerKey;

    public GroupChat() {}

    public GroupChat(String groupKey, String name, String ownerKey) {
        this.groupKey = groupKey;
        this.name = name;
        this.ownerKey = ownerKey;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getGroupKey() { return groupKey; }
    public void setGroupKey(String groupKey) { this.groupKey = groupKey; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getOwnerKey() { return ownerKey; }
    public void setOwnerKey(String ownerKey) { this.ownerKey = ownerKey; }
}
