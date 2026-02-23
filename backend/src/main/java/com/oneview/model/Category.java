package com.oneview.model;

import jakarta.persistence.*;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "category") // ✅ FIXED: Changed "categories" to "category" to match SQL
public class Category {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;
    
    // It's okay to keep this, but it will be null for now since we didn't insert thumbnails
    private String thumbnail; 

    // Link back to videos
    @OneToMany(mappedBy = "category")
    @JsonIgnore // Important: Prevents infinite loops when converting to JSON
    private List<VideosModel> videos;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getThumbnail() { return thumbnail; }
    public void setThumbnail(String thumbnail) { this.thumbnail = thumbnail; }

    public List<VideosModel> getVideos() { return videos; }
    public void setVideos(List<VideosModel> videos) { this.videos = videos; }
}