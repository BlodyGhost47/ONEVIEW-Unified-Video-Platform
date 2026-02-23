package com.oneview.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "episodes")
public class EpisodesModel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private String videoUrl;
    private int episode_number;
    private String duration; // Optional

    // ✅ FIXED: Link back to Season
    @ManyToOne
    @JoinColumn(name = "season_id")
    @JsonIgnore // Prevents infinite loops
    private SeasonsModel season;

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }
    
    public int getEpisode_number() { return episode_number; }
    public void setEpisode_number(int episode_number) { this.episode_number = episode_number; }

    public String getDuration() { return duration; }
    public void setDuration(String duration) { this.duration = duration; }

    public SeasonsModel getSeason() { return season; }
    public void setSeason(SeasonsModel season) { this.season = season; }
}