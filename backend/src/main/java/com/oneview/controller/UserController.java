package com.oneview.controller;

import com.oneview.Dto.UsersDto;
import com.oneview.Dto.ActionRequest;
import com.oneview.Service.UsersService;
import com.oneview.config.OneviewException;
import com.oneview.model.UsersModel;
import com.oneview.Repo.UsersRepo;
import com.oneview.Repo.VideoViewsRepo;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class UserController {
    
    @Autowired private UsersService usersService;
    @Autowired private VideoViewsRepo videoViewsRepo; 
    @Autowired private UsersRepo usersRepo;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody UsersDto usersDto) throws OneviewException {
        return ResponseEntity.ok(usersService.login(usersDto));
    }

    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody UsersDto usersDto) throws OneviewException {
        return ResponseEntity.ok(usersService.register(usersDto));
    }

    // --- CHECK STATUS ---
    @PostMapping("/check-status")
    public ResponseEntity<?> checkStatus(@RequestBody ActionRequest request) {
        return ResponseEntity.ok(usersService.checkUserStatus(request.getUserId(), request.getVideoId(), request.getChannelId()));
    }

    // --- ACTIONS ---

    @PostMapping("/like")
    public ResponseEntity<?> toggleLike(@RequestBody ActionRequest request) {
        boolean isLiked = usersService.toggleLike(request.getUserId(), request.getVideoId());
        return ResponseEntity.ok(Map.of("message", isLiked ? "Liked" : "Unliked", "status", isLiked));
    }

    @PostMapping("/save")
    public ResponseEntity<?> toggleSave(@RequestBody ActionRequest request) {
        boolean isSaved = usersService.toggleSave(request.getUserId(), request.getVideoId());
        return ResponseEntity.ok(Map.of("message", isSaved ? "Saved" : "Removed", "status", isSaved));
    }

    @PostMapping("/subscribe")
    public ResponseEntity<?> toggleSubscribe(@RequestBody ActionRequest request) {
        boolean isSubscribed = usersService.toggleSubscribe(request.getUserId(), request.getChannelId());
        return ResponseEntity.ok(Map.of("message", isSubscribed ? "Subscribed" : "Unsubscribed", "status", isSubscribed));
    }

    // --- LISTS ---

    @GetMapping("/{userId}/liked")
    public ResponseEntity<?> getLikedVideos(@PathVariable Long userId) throws OneviewException {
        return ResponseEntity.ok(usersService.getLikedVideos(userId));
    }

    @GetMapping("/{userId}/saved")
    public ResponseEntity<?> getSavedVideos(@PathVariable Long userId) throws OneviewException {
        return ResponseEntity.ok(usersService.getSavedVideos(userId));
    }

    @GetMapping("/{userId}/history")
    public ResponseEntity<?> getUserHistory(@PathVariable Long userId) {
        return ResponseEntity.ok(videoViewsRepo.findWatchedVideosByUserId(userId));
    }

    @GetMapping("/{userId}/subscriptions")
    public ResponseEntity<?> getUserSubscriptions(@PathVariable Long userId) {
        UsersModel user = usersRepo.findById(userId).orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(user.getSubscribedChannels());
    }
}