package com.oneview.model;

import jakarta.persistence.*;
import lombok.Data;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;
import java.util.List;
import java.util.ArrayList; 
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "courses")
@Data
public class CourseModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    private String thumbnail; 
    
    private String instructor_name;
    private Double price;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime created_at;

    @ManyToOne
    @JoinColumn(name = "user_id")
    // ✅ FIX: Allow "channel" to pass through so the UI gets the profile photo!
    @JsonIgnoreProperties({"password", "likedVideos", "savedVideos", "courses", "series", "videos"}) 
    private UsersModel creator;

    // ✅ FIX: Added the missing relationship so Courses actually load their Modules!
    @OneToMany(mappedBy = "course", cascade = CascadeType.ALL)
    private List<Module> modules;

    @ElementCollection
    private List<Long> likes = new ArrayList<>();
}