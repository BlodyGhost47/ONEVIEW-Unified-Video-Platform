package com.oneview.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore; 

@Entity
@Table(name = "lessons")
public class Lesson {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String videoUrl;
    private int lessonNumber;

    @ManyToOne
    @JoinColumn(name = "module_id") 
    @JsonIgnore // ✅ FIX: Prevents infinite loops (Module -> Lesson -> Module)
    private Module module;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    
    public int getLessonNumber() { return lessonNumber; }
    public void setLessonNumber(int lessonNumber) { this.lessonNumber = lessonNumber; }

    public Module getModule() { return module; }
    public void setModule(Module module) { this.module = module; }
}