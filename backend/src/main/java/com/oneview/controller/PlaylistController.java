package com.oneview.controller;

import com.oneview.Repo.*;
import com.oneview.model.*;
import com.oneview.Dto.PlaylistRequest;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.Map;

@RestController
@RequestMapping("/api/playlist")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class PlaylistController {

    @Autowired private PlaylistRepo playlistRepo;
    @Autowired private UsersRepo usersRepo;
    @Autowired private VideoRepo videoRepo;

    // 1. Create a New Playlist
    @PostMapping("/create")
    public ResponseEntity<?> createPlaylist(@RequestBody PlaylistRequest request) {
        try {
            System.out.println("--- CREATING PLAYLIST ---");
            System.out.println("User ID: " + request.getUserId());
            System.out.println("Name: " + request.getName());

            if (request.getUserId() == null) {
                return ResponseEntity.badRequest().body(Map.of("message", "User ID is missing!"));
            }

            UsersModel user = usersRepo.findById(request.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found (ID: " + request.getUserId() + ")"));

            PlaylistModel playlist = new PlaylistModel();
            playlist.setName(request.getName());
            playlist.setPrivacy(request.getPrivacy() != null ? request.getPrivacy() : "PUBLIC");
            playlist.setUser(user);
            playlist.setCreatedAt(new Date());

            PlaylistModel savedPlaylist = playlistRepo.save(playlist);
            
            return ResponseEntity.ok(Map.of("message", "Playlist Created!", "playlist", savedPlaylist));
        
        } catch (Exception e) {
            e.printStackTrace(); // Check Console if this fails!
            return ResponseEntity.status(500).body(Map.of("message", "Error: " + e.getMessage()));
        }
    }

    // 2. Get User's Playlists
    @GetMapping("/user/{userId}")
    public ResponseEntity<?> getUserPlaylists(@PathVariable Long userId) {
        return ResponseEntity.ok(playlistRepo.findByUserId(userId));
    }

    // ✅ 3. NEW: Get Single Playlist (Fixes Blank Page on Click)
    @GetMapping("/{playlistId}")
    public ResponseEntity<?> getPlaylistById(@PathVariable Long playlistId) {
        try {
            PlaylistModel playlist = playlistRepo.findById(playlistId)
                    .orElseThrow(() -> new RuntimeException("Playlist not found"));
            return ResponseEntity.ok(playlist);
        } catch (Exception e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }

    // 4. Add Video to Playlist
    @PostMapping("/add-video")
    public ResponseEntity<?> addVideoToPlaylist(@RequestBody PlaylistRequest request) {
        try {
            PlaylistModel playlist = playlistRepo.findById(request.getPlaylistId())
                    .orElseThrow(() -> new RuntimeException("Playlist not found"));
            
            VideosModel video = videoRepo.findById(request.getVideoId())
                    .orElseThrow(() -> new RuntimeException("Video not found"));

            if (playlist.getVideos().contains(video)) {
                return ResponseEntity.ok(Map.of("message", "Video is already in " + playlist.getName()));
            }

            playlist.getVideos().add(video);
            playlistRepo.save(playlist);
            
            return ResponseEntity.ok(Map.of("message", "Added to " + playlist.getName()));
        
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("message", "Error: " + e.getMessage()));
        }
    }

    // ✅ 5. NEW: Delete Playlist (Fixes Delete Button)
    @DeleteMapping("/{playlistId}")
    public ResponseEntity<?> deletePlaylist(@PathVariable Long playlistId) {
        try {
            if (!playlistRepo.existsById(playlistId)) {
                return ResponseEntity.status(404).body(Map.of("message", "Playlist not found"));
            }
            playlistRepo.deleteById(playlistId);
            return ResponseEntity.ok(Map.of("message", "Playlist deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of("message", "Error deleting playlist"));
        }
    }
}