package com.oneview.controller;

import com.oneview.Service.AdminService;
import com.oneview.model.UsersModel;
import com.oneview.Repo.UsersRepo;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.HashMap;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class AdminController {

    @Autowired private AdminService adminService;
    @Autowired private UsersRepo usersRepo;
    @Autowired private PasswordEncoder passwordEncoder;

    // 1. ADMIN LOGIN
    @PostMapping("/login")
    public ResponseEntity<?> adminLogin(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        String password = payload.get("password");

        UsersModel user = usersRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Admin not found"));

        if (!passwordEncoder.matches(password, user.getPassword())) {
            return ResponseEntity.status(401).body(Map.of("message", "Invalid Credentials"));
        }

        if (!"ADMIN".equals(user.getRole()) && !"MANAGER".equals(user.getRole())) {
            return ResponseEntity.status(403).body(Map.of("message", "Access Denied: You are not an Admin"));
        }

        Map<String, Object> response = new HashMap<>();
        response.put("message", "Welcome Admin");
        response.put("role", user.getRole());
        response.put("email", user.getEmail());
        
        String safeName = (user.getName() != null) ? user.getName() : user.getUsername();
        response.put("name", safeName);

        return ResponseEntity.ok(response);
    }

    // 2. CREATE STAFF
    @PostMapping("/create-staff")
    public ResponseEntity<?> createStaff(@RequestBody Map<String, String> payload) {
        String email = payload.get("email");
        if (usersRepo.findByEmail(email).isPresent()) {
            return ResponseEntity.badRequest().body(Map.of("message", "User already exists"));
        }

        UsersModel newAdmin = new UsersModel();
        newAdmin.setName(payload.get("name"));
        newAdmin.setEmail(email);
        newAdmin.setPassword(passwordEncoder.encode(payload.get("password")));
        newAdmin.setRole(payload.get("role"));
        newAdmin.setUsername(email); 
        
        usersRepo.save(newAdmin);
        return ResponseEntity.ok(Map.of("message", "Staff created successfully!"));
    }

    // --- DASHBOARD ENDPOINTS ---
    
    @GetMapping("/stats")
    public ResponseEntity<?> getStats() { return ResponseEntity.ok(adminService.getDashboardStats()); }

    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() { return ResponseEntity.ok(adminService.getAllUsers()); }
    
    @DeleteMapping("/user/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        adminService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }

    @GetMapping("/videos")
    public ResponseEntity<?> getVideos() { return ResponseEntity.ok(adminService.getLongVideos()); }
    
    @DeleteMapping("/video/{id}")
    public ResponseEntity<?> deleteVideo(@PathVariable Long id) {
        adminService.deleteVideo(id);
        return ResponseEntity.ok(Map.of("message", "Deleted"));
    }

    @GetMapping("/shorts")
    public ResponseEntity<?> getShorts() { return ResponseEntity.ok(adminService.getShorts()); }

    // --- CHANNELS ---
    @GetMapping("/channels")
    public ResponseEntity<?> getChannels() { return ResponseEntity.ok(adminService.getAllChannels()); }
    
    @DeleteMapping("/channel/{id}")
    public ResponseEntity<?> deleteChannel(@PathVariable Long id) {
        adminService.deleteChannel(id);
        return ResponseEntity.ok(Map.of("message", "Channel deleted"));
    }

    @PutMapping("/channel/verify/{id}")
    public ResponseEntity<?> verifyChannel(@PathVariable Long id) {
        adminService.verifyChannel(id);
        return ResponseEntity.ok(Map.of("message", "Channel verification updated"));
    }

    // --- CATEGORIES ---
    @GetMapping("/categories")
    public ResponseEntity<?> getCategories() { return ResponseEntity.ok(adminService.getAllCategories()); }

    @PostMapping("/category/add")
    public ResponseEntity<?> addCategory(@RequestBody Map<String, String> payload) {
        adminService.addCategory(payload.get("name"));
        return ResponseEntity.ok(Map.of("message", "Category added"));
    }

    @DeleteMapping("/category/{id}")
    public ResponseEntity<?> deleteCategory(@PathVariable Long id) {
        adminService.deleteCategory(id);
        return ResponseEntity.ok(Map.of("message", "Category deleted"));
    }
    
    // ✅ NEW: SERIES ENDPOINTS
    @GetMapping("/series")
    public ResponseEntity<?> getSeries() { return ResponseEntity.ok(adminService.getAllSeries()); }
    
    @DeleteMapping("/series/{id}")
    public ResponseEntity<?> deleteSeries(@PathVariable Long id) {
        adminService.deleteSeries(id);
        return ResponseEntity.ok(Map.of("message", "Series deleted"));
    }

    // ✅ NEW: COURSES ENDPOINTS
    @GetMapping("/courses")
    public ResponseEntity<?> getCourses() { return ResponseEntity.ok(adminService.getAllCourses()); }
    
    @DeleteMapping("/course/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        adminService.deleteCourse(id);
        return ResponseEntity.ok(Map.of("message", "Course deleted"));
    }
}