package com.oneview.controller;

import com.oneview.Repo.UsersRepo;
import com.oneview.Repo.ChannelRepo; // ✅ Added Import
import com.oneview.model.UsersModel;
import com.oneview.model.ChannelModel; // ✅ Added Import
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AuthController {

    @Autowired
    UsersRepo usersRepo;

    @Autowired
    ChannelRepo channelRepo; // ✅ Inject ChannelRepo

    @Autowired
    PasswordEncoder passwordEncoder;

    // 1. SIGN UP API
    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody Map<String, String> payload) {
        String username = payload.get("username");
        String email = payload.get("email");
        String password = payload.get("password");

        if (usersRepo.existsByEmail(email)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Email already in use!"));
        }
        if (usersRepo.existsByUsername(username)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Username taken!"));
        }

        UsersModel user = new UsersModel();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole("ROLE_USER");
        user.setVerified(true);
        user.setCreated_at(new Date());

        usersRepo.save(user);

        return ResponseEntity.ok(Map.of("message", "User registered successfully!"));
    }

    // 2. SIGN IN API (FIXED)
    @PostMapping("/signin")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");

        // Find User
        Optional<UsersModel> userOpt = usersRepo.findByEmail(email);
        if (userOpt.isEmpty()) {
            return ResponseEntity.status(401).body(Map.of("message", "User not found"));
        }

        UsersModel user = userOpt.get();

        // Check Password
        if (!passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid password"));
        }

        // Return User Info (Success)
        Map<String, Object> response = new HashMap<>();
        response.put("id", user.getId());
        response.put("username", user.getUsername());
        response.put("email", user.getEmail());
        response.put("role", user.getRole());
        response.put("photoUrl", user.getPhotoUrl()); // Added photo if available

        // ✅ CRITICAL FIX: Find and attach the Channel!
        Optional<ChannelModel> channelOpt = channelRepo.findByUserId(user.getId());
        if (channelOpt.isPresent()) {
            response.put("channel", channelOpt.get());
        } else {
            response.put("channel", null); // Explicitly say no channel
        }
        
        return ResponseEntity.ok(response);
    }
}