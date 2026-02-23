package com.oneview.controller;

import com.oneview.Service.ChannelService;
import com.oneview.Service.FileService;
import com.oneview.Repo.ChannelRepo;
import com.oneview.model.ChannelModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/channel")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ChannelController {

    @Autowired
    private ChannelService channelService;

    @Autowired
    private ChannelRepo channelRepo; 

    @Autowired
    private FileService fileService; 

    // 1. CREATE CHANNEL
    @PostMapping("/create")
    public ResponseEntity<?> createChannel(@RequestBody Map<String, Object> payload) {
        try {
            ChannelModel newChannel = channelService.createChannel(payload);
            return ResponseEntity.ok(Map.of(
                "message", "Channel created successfully!",
                "channel", newChannel 
            ));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // 2. GET CHANNEL (✅ FIXED: Added "/get/" to match Frontend)
    @GetMapping("/get/{id}")
    public ResponseEntity<?> getChannel(@PathVariable Long id) {
        try {
            ChannelModel channel = channelService.getChannelById(id);
            return ResponseEntity.ok(channel);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }

    // 3. UPDATE CHANNEL
    @PutMapping("/{channelId}")
    public ResponseEntity<?> updateChannel(
            @PathVariable Long channelId,
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "description", required = false) String description,
            @RequestParam(value = "avatar", required = false) MultipartFile avatar,
            @RequestParam(value = "banner", required = false) MultipartFile banner
    ) {
        try {
            ChannelModel channel = channelRepo.findById(channelId)
                    .orElseThrow(() -> new RuntimeException("Channel not found"));

            // Update Text Fields
            if (name != null && !name.isEmpty()) channel.setName(name);
            if (description != null) channel.setDescription(description);
            
            // Update Avatar (if provided)
            if (avatar != null && !avatar.isEmpty()) {
                String avatarName = fileService.uploadFile(avatar);
                channel.setThumbnailUrl("http://localhost:8080/uploads/" + avatarName);
            }
            
            // Update Banner (if provided)
            if (banner != null && !banner.isEmpty()) {
                String bannerName = fileService.uploadFile(banner);
                channel.setBannerUrl("http://localhost:8080/uploads/" + bannerName);
            }

            channelRepo.save(channel);
            return ResponseEntity.ok(Map.of("message", "Channel Updated!", "channel", channel));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("error", e.getMessage()));
        }
    }
}