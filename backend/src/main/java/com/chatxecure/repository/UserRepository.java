package com.chatxecure.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.chatxecure.model.User;

public interface UserRepository extends JpaRepository<User, Long> {
    // Spring Data JPA handles all save, delete, and findById methods automatically!
    // We only need to declare unique custom queries like this one:
    Optional<User> findByUsername(String username);
}