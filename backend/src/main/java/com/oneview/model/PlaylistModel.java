package com.oneview.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.Date;
import java.util.List;
import java.util.ArrayList;

@Entity
@Table(name = "playlists")
public class PlaylistModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;
    
    private String privacy = "PUBLIC"; 

    @Temporal(TemporalType.TIMESTAMP)
    private Date createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    // ✅ CRITICAL FIX: The "hibernateLazyInitializer" prevents the crash
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password", "email", "role", "verified", "mobile", "channel", "likedVideos", "savedVideos", "subscribedChannels", "created_at"}) 
    private UsersModel user;

    @ManyToMany
    @JoinTable(
        name = "playlist_videos",
        joinColumns = @JoinColumn(name = "playlist_id"),
        inverseJoinColumns = @JoinColumn(name = "video_id")
    )
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "user", "channel", "category"}) 
    private List<VideosModel> videos = new ArrayList<>();

    // --- Getters & Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getPrivacy() { return privacy; }
    public void setPrivacy(String privacy) { this.privacy = privacy; }
    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
    public UsersModel getUser() { return user; }
    public void setUser(UsersModel user) { this.user = user; }
    public List<VideosModel> getVideos() { return videos; }
    public void setVideos(List<VideosModel> videos) { this.videos = videos; }
}