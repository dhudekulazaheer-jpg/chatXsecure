package com.chatxecure.controller;

import java.security.SecureRandom;
import java.util.Base64;
import java.util.Map;
import java.util.Optional;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.chatxecure.model.User;
import com.chatxecure.repository.UserRepository;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final UserRepository userRepository;

    public AuthController(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    // 1. ACCOUNT REGISTRATION ENDPOINT
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password"); // Production note: hash this using BCrypt!
        String displayName = request.get("displayName");

        if (userRepository.findByUsername(username).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Username is already registered!"));
        }

        // Assign a generic geometric avatar default based on name
        String defaultAvatar = "https://api.dicebear.com/7.x/bottts/svg?seed=" + username;
        User newUser = new User(username, password, displayName, defaultAvatar);
        userRepository.save(newUser);

        return ResponseEntity.ok(Map.of("message", "User account established successfully!"));
    }

    // 2. STATEFUL LOGIN & CRYPTO KEY HANDSHAKE
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        String password = request.get("password");

        Optional<User> userOpt = userRepository.findByUsername(username);
        if (userOpt.isEmpty() || !userOpt.get().getPassword().equals(password)) {
            return ResponseEntity.status(401).body(Map.of("error", "Invalid security credentials!"));
        }

        User user = userOpt.get();

        // Generate an ephemeral cryptographic handshake session key
        SecureRandom random = new SecureRandom();
        byte[] keyBytes = new byte[32];
        random.nextBytes(keyBytes);
        String sessionChatKey = "trts2E-" + Base64.getUrlEncoder().withoutPadding().encodeToString(keyBytes);

        // Return unified profile and session token details back to the UI state
        return ResponseEntity.ok(Map.of(
            "chatKey", sessionChatKey,
            "username", user.getUsername(),
            "displayName", user.getDisplayName(),
            "avatarUrl", user.getAvatarUrl(),
            "statusMessage", user.getStatusMessage()
        ));
    }

    // 3. PROFILE UPDATE ENGINE
    @PutMapping("/profile/update")
    public ResponseEntity<?> updateProfile(@RequestBody Map<String, String> request) {
        String username = request.get("username");
        Optional<User> userOpt = userRepository.findByUsername(username);

        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "User session context missing."));
        }

        User user = userOpt.get();
        if (request.containsKey("displayName")) user.setDisplayName(request.get("displayName"));
        if (request.containsKey("statusMessage")) user.setStatusMessage(request.get("statusMessage"));
        if (request.containsKey("avatarUrl")) user.setAvatarUrl(request.get("avatarUrl"));
        
        userRepository.save(user);
        return ResponseEntity.ok(user);
    }
}