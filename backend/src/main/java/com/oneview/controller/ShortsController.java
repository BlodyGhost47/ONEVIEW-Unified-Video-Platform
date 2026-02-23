package com.oneview.controller;

import com.oneview.Repo.ShortRepository; 
import com.oneview.model.Short;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/shorts") // ✅ FIXED: Added /api
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ShortsController {

    @Autowired
    private ShortRepository shortRepository;

    @GetMapping("/all")
    public ResponseEntity<List<Short>> getAllShorts() {
        return ResponseEntity.ok(shortRepository.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Short> getShortById(@PathVariable Long id) {
        return shortRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
}