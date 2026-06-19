package com.chatxecure.controller;

import com.chatxecure.model.GroupChat;
import com.chatxecure.repository.GroupChatRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/groups")
@CrossOrigin(origins = "*")
public class GroupManagementController {

    @Autowired
    private GroupChatRepository groupChatRepository;

    @PostMapping("/create")
    @Transactional
    public ResponseEntity<?> createGroup(@RequestBody Map<String, String> request) {
        try {
            String name = request.get("name");
            String ownerKey = request.get("ownerKey");
            String groupKey = "GROUP_" + name.trim().toUpperCase().replaceAll("\\s+", "_");

            if (groupChatRepository.findByGroupKey(groupKey).isPresent()) {
                return ResponseEntity.badRequest().body(Map.of("error", "Group with this name already exists!"));
            }

            GroupChat group = new GroupChat(groupKey, name, ownerKey);
            groupChatRepository.save(group);

            return ResponseEntity.ok(group);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @GetMapping("/my-groups")
    public List<GroupChat> getMyGroups(@RequestParam String userKey) {
        return groupChatRepository.findAll();
    }
}
