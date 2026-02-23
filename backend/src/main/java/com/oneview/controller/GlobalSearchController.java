package com.oneview.controller;

import com.oneview.Repo.CourseRepository;
import com.oneview.Repo.SeriesRepo;
import com.oneview.Repo.VideoRepo; 
import com.oneview.model.CourseModel;
import com.oneview.model.SeriesModel;
import com.oneview.model.VideosModel; 
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/search")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class GlobalSearchController {

    @Autowired private VideoRepo videoRepo;
    @Autowired private SeriesRepo seriesRepo;
    @Autowired private CourseRepository courseRepository;

    // 1. GLOBAL SEARCH (By Text Query)
    @GetMapping("/{query}")
    public Map<String, Object> searchAll(@PathVariable String query) {
        Map<String, Object> result = new HashMap<>();
        String searchTerm = query.toLowerCase();

        // A. Search Videos
        List<VideosModel> videos = videoRepo.findAll().stream()
                .filter(v -> (v.getTitle() != null && v.getTitle().toLowerCase().contains(searchTerm)) 
                          || (v.getDescription() != null && v.getDescription().toLowerCase().contains(searchTerm)))
                .collect(Collectors.toList());

        // B. Search Series
        List<SeriesModel> series = seriesRepo.findAll().stream()
                .filter(s -> (s.getTitle() != null && s.getTitle().toLowerCase().contains(searchTerm)) 
                          || (s.getDescription() != null && s.getDescription().toLowerCase().contains(searchTerm)))
                .collect(Collectors.toList());

        // C. Search Courses
        List<CourseModel> courses = courseRepository.findAll().stream()
                .filter(c -> (c.getTitle() != null && c.getTitle().toLowerCase().contains(searchTerm)) 
                          || (c.getDescription() != null && c.getDescription().toLowerCase().contains(searchTerm)))
                .collect(Collectors.toList());

        result.put("videos", videos);
        result.put("series", series);
        result.put("courses", courses);

        return result;
    }

    // 2. GLOBAL FILTER (By Category Name)
    @GetMapping("/filter/{category}")
    public Map<String, Object> filterAll(@PathVariable String category) {
        Map<String, Object> result = new HashMap<>();

        // ✅ FIX: HANDLE "ALL" CASE (Return Everything)
        if (category.equalsIgnoreCase("All")) {
             result.put("videos", videoRepo.findAllByOrderByUploadDateDesc()); // Return all videos
             result.put("series", seriesRepo.findAll()); // Return all series
             result.put("courses", courseRepository.findAll()); // Return all courses
             return result;
        }

        // --- NORMAL CATEGORY LOGIC ---

        // A. Get Videos for this category
        List<VideosModel> videos = videoRepo.findByCategory_Name(category);
        result.put("videos", videos);

        // B. If Category is "TV/Web Shows", Include Series
        if (category.equalsIgnoreCase("TV/Web Shows") || category.equalsIgnoreCase("TV Shows")) {
            List<SeriesModel> series = seriesRepo.findAll(); 
            result.put("series", series);
        } else {
            result.put("series", new ArrayList<>());
        }

        // C. If Category is "Education", Include Courses
        if (category.equalsIgnoreCase("Education")) {
            List<CourseModel> courses = courseRepository.findAll(); 
            result.put("courses", courses);
        } else {
            result.put("courses", new ArrayList<>());
        }

        return result;
    }
}