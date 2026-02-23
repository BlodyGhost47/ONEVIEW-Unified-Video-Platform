package com.oneview.model;

import jakarta.persistence.*;
import java.util.List;
import java.util.ArrayList; 
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "series")
public class SeriesModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    
    @Column(columnDefinition = "TEXT")
    private String description;

    private String thumbnailUrl; 
    
    @ManyToOne
    @JoinColumn(name = "user_id")
    // ✅ FIX: We block the loop, but we ALLOW "channel" to pass through for the UI!
    @JsonIgnoreProperties({"password", "likedVideos", "savedVideos", "courses", "series", "videos"}) 
    private UsersModel user;

    @OneToMany(mappedBy = "series", cascade = CascadeType.ALL)
    private List<SeasonsModel> seasons;

    @ElementCollection
    private List<Long> likes = new ArrayList<>();

    // --- Getters and Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }

    public UsersModel getUser() { return user; }
    public void setUser(UsersModel user) { this.user = user; }

    public List<SeasonsModel> getSeasons() { return seasons; }
    public void setSeasons(List<SeasonsModel> seasons) { this.seasons = seasons; }

    public List<Long> getLikes() { return likes; }
    public void setLikes(List<Long> likes) { this.likes = likes; }
}