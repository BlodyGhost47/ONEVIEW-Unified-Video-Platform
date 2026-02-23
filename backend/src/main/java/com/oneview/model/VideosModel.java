package com.oneview.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.persistence.*;
import java.util.Date;
import java.util.List;

@Entity
@Table(name = "videos")
public class VideosModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    @JsonIgnoreProperties({"channel", "password", "likedVideos", "savedVideos"}) 
    private UsersModel user;

    @ManyToOne
    @JoinColumn(name = "channel_id", nullable = false)
    @JsonIgnoreProperties("videos") 
    private ChannelModel channel;

    @ManyToOne
    @JoinColumn(name = "category_id")
    @JsonIgnoreProperties("videos") 
    private Category category;

    // ✅ FIX: Use @JsonIgnore to prevent heavy loading on Home Page
    @OneToMany(mappedBy = "video", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore 
    private List<CommentModel> comments;

    // ✅ FIX: Use @JsonIgnore to prevent heavy loading on Home Page
    @OneToMany(mappedBy = "video", cascade = CascadeType.ALL, orphanRemoval = true)
    @JsonIgnore 
    private List<LikeModel> likes;

    private String title;
    
    @Column(length = 1000)
    private String description;
    
    @Column(name = "video_url")
    private String videoUrl;

    @Column(name = "thumbnail_url")
    private String thumbnailUrl; 

    private int views = 0;
    
    @Column(name = "upload_date")
    private Date uploadDate;

    private String type = "video";

    // --- Getters and Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public UsersModel getUser() { return user; }
    public void setUser(UsersModel user) { this.user = user; }

    public ChannelModel getChannel() { return channel; }
    public void setChannel(ChannelModel channel) { this.channel = channel; }

    public Category getCategory() { return category; }
    public void setCategory(Category category) { this.category = category; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { this.videoUrl = videoUrl; }

    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }

    public int getViews() { return views; }
    public void setViews(int views) { this.views = views; }

    public Date getUploadDate() { return uploadDate; }
    public void setUploadDate(Date uploadDate) { this.uploadDate = uploadDate; }

    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public List<CommentModel> getComments() { return comments; }
    public void setComments(List<CommentModel> comments) { this.comments = comments; }

    public List<LikeModel> getLikes() { return likes; }
    public void setLikes(List<LikeModel> likes) { this.likes = likes; }
}