package com.chatxecure.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.chatxecure.model.ChatMessage;

@Repository
public interface MessageRepository extends JpaRepository<ChatMessage, Long> {
    // Spring Data JPA will now automatically provide findAll(), save(), and delete()!
}