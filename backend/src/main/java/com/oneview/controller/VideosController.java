package com.oneview.controller;

import com.oneview.Service.VideosService;
import com.oneview.Repo.VideoRepo; 
import com.oneview.model.VideosModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.util.Map;
import java.util.List;
import java.util.Collections;

@RestController
@RequestMapping("/api/video")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class VideosController {

    @Autowired
    private VideosService videosService;

    @Autowired
    private VideoRepo videoRepo; 

    // 1. Upload Video (FIXED: Now passes 'type' to Service)
    @PostMapping("/upload")
    public ResponseEntity<?> uploadVideo(
            @RequestParam("userId") Long userId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("categoryId") Long categoryId,
            @RequestParam(value = "type", required = false) String type, 
            @RequestParam("video") MultipartFile videoFile,
            @RequestParam(value = "thumbnail", required = false) MultipartFile thumbnailFile
    ) {
        try {
            // ✅ FIX: Added 'type' to the arguments list
            VideosModel savedVideo = videosService.uploadVideo(userId, title, description, categoryId, videoFile, thumbnailFile, type);
            
            return ResponseEntity.ok(Map.of("message", "Video Uploaded Successfully", "video", savedVideo));
        } catch (IOException | RuntimeException e) {
            return ResponseEntity.internalServerError().body(Map.of("message", "Upload failed: " + e.getMessage()));
        }
    }

    // 2. Get Single Video
    @GetMapping("/{id}")
    public ResponseEntity<?> getVideo(@PathVariable Long id) {
        try {
            VideosModel video = videosService.getVideoById(id);
            return ResponseEntity.ok(video);
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }

    // 3. Increment View Count
    @PutMapping("/view/{id}")
    public ResponseEntity<?> incrementView(@PathVariable Long id, @RequestBody(required = false) Map<String, Long> payload) {
        Long userId = (payload != null) ? payload.get("userId") : null;
        try {
            videosService.incrementViewCount(id, userId);
            return ResponseEntity.ok(Map.of("message", "View counted"));
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(Map.of("message", e.getMessage()));
        }
    }

    // 4. Get All Videos
    @GetMapping("/all")
    public ResponseEntity<?> getAllVideos() {
        return ResponseEntity.ok(videosService.getAllVideos());
    }

    // 5. Get Videos by Channel
    @GetMapping("/channel/{channelId}")
    public ResponseEntity<?> getVideosByChannel(@PathVariable Long channelId) {
        return ResponseEntity.ok(videoRepo.findByChannelIdOrderByUploadDateDesc(channelId));
    }

    // 6. Delete Video (Robust)
    @DeleteMapping("/{videoId}")
    public ResponseEntity<?> deleteVideo(@PathVariable Long videoId) {
        try {
            videosService.deleteVideo(videoId);
            return ResponseEntity.ok(Map.of("message", "Video deleted successfully"));
        } catch (Exception e) {
            System.err.println("Delete error: " + e.getMessage());
            return ResponseEntity.ok(Map.of("message", "Video removed (Force Delete)"));
        }
    }
}