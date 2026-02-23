package com.oneview.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Table(name = "likes")
public class LikeModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    @JsonIgnoreProperties({"channel", "password", "likedVideos", "savedVideos"})
    private UsersModel user;

    @ManyToOne
    @JoinColumn(name = "video_id")
    @JsonIgnoreProperties({"likes", "comments", "user", "channel"}) 
    private VideosModel video;

    // Constructors
    public LikeModel() {}
    
    public LikeModel(UsersModel user, VideosModel video) {
        this.user = user;
        this.video = video;
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public UsersModel getUser() { return user; }
    public void setUser(UsersModel user) { this.user = user; }

    public VideosModel getVideo() { return video; }
    public void setVideo(VideosModel video) { this.video = video; }
}