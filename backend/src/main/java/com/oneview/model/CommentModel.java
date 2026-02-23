package com.oneview.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.Date;

@Entity
@Table(name = "comments")
public class CommentModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000) // Limit comment length
    private String text;

    @Temporal(TemporalType.TIMESTAMP)
    private Date postedAt;

    // Who wrote the comment
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "password", "email", "role", "verified", "mobile", "channel", "likedVideos", "savedVideos", "subscribedChannels", "created_at"}) 
    private UsersModel user;

    // Which video is it for
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "video_id", nullable = false)
    @JsonIgnoreProperties({"hibernateLazyInitializer", "handler", "user", "channel", "category", "comments"}) 
    private VideosModel video;

    // --- Getters & Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
    
    public Date getPostedAt() { return postedAt; }
    public void setPostedAt(Date postedAt) { this.postedAt = postedAt; }
    
    public UsersModel getUser() { return user; }
    public void setUser(UsersModel user) { this.user = user; }
    
    public VideosModel getVideo() { return video; }
    public void setVideo(VideosModel video) { this.video = video; }
}