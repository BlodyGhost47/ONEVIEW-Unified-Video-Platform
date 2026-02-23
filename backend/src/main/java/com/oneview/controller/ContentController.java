package com.oneview.controller;

import com.oneview.Repo.VideoRepo;
import com.oneview.model.VideosModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Collections;

@RestController
@RequestMapping("/api/content")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ContentController {

    @Autowired
    private VideoRepo videoRepo;

    // ✅ FIX HOME PAGE: Ensure this returns a List, not a Map
    @GetMapping("/allvideos")
    public List<VideosModel> getAllVideos() {
        return videoRepo.findAllByOrderByUploadDateDesc();
    }

    // --- SEARCH ---
    @PostMapping("/search")
    public Map<String, Object> searchContent(@RequestBody Map<String, String> payload) {
        String query = payload.get("query");
        
        Map<String, Object> response = new HashMap<>();
        List<VideosModel> videos;

        if (query == null || query.trim().isEmpty()) {
             videos = videoRepo.findAllByOrderByUploadDateDesc();
        } else {
             // ✅ Use the Repo's search query (Case Insensitive)
             videos = videoRepo.findByTitleContainingIgnoreCase(query);
        }

        response.put("videos", videos);
        return response;
    }

    // --- FILTER (Sidebar Categories) ---
    @PostMapping("/filter")
    public Map<String, Object> filterContent(@RequestBody Map<String, String> payload) {
        String category = payload.get("input");
        Map<String, Object> response = new HashMap<>();
        List<VideosModel> filteredVideos;

        if (category == null || "All".equalsIgnoreCase(category) || "General".equalsIgnoreCase(category)) {
            filteredVideos = videoRepo.findAllByOrderByUploadDateDesc();
        } 
        else if ("Trending".equalsIgnoreCase(category)) {
            // For now, show all. Later you can sort by views.
            filteredVideos = videoRepo.findAllByOrderByUploadDateDesc(); 
        } 
        else {
            // ✅ FIX: Ask the Database for this category directly
            filteredVideos = videoRepo.findByCategory_Name(category);
        }

        response.put("videos", filteredVideos);
        // Add shorts support later if needed
        response.put("shorts", Collections.emptyList()); 

        return response;
    }
}