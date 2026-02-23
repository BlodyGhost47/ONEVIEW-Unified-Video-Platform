package com.oneview.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.Date;
import java.util.List;
import java.util.ArrayList;

@Entity
@Table(name = "channels")
public class ChannelModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    @Column(nullable = false, unique = true)
    private String handle;

    // ✅ NEW: Channel Category (CREATOR, STUDIO, INSTITUTE)
    private String category = "CREATOR"; 

    @Column(name = "thumbnail_url")
    private String thumbnailUrl;

    @Column(name = "banner_url")
    private String bannerUrl;

    @Column(name = "subscribers_count")
    private long subscribersCount = 0; 

    @Column(name = "videos_count")
    private long videosCount = 0;
    
    private boolean verified = false; 

    @Temporal(TemporalType.TIMESTAMP)
    private Date created_at;

    @OneToOne
    @JoinColumn(name = "user_id", referencedColumnName = "id", nullable = false)
    @JsonIgnoreProperties({"password", "channel", "hibernateLazyInitializer", "handler"}) 
    private UsersModel user;

    @OneToMany(mappedBy = "channel", cascade = CascadeType.ALL)
    @JsonIgnoreProperties("channel")
    private List<VideosModel> videos = new ArrayList<>();

    // --- Getters and Setters ---
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getHandle() { return handle; }
    public void setHandle(String handle) { this.handle = handle; }
    
    // ✅ Getter/Setter for Category
    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getThumbnailUrl() { return thumbnailUrl; }
    public void setThumbnailUrl(String thumbnailUrl) { this.thumbnailUrl = thumbnailUrl; }
    public String getBannerUrl() { return bannerUrl; }
    public void setBannerUrl(String bannerUrl) { this.bannerUrl = bannerUrl; }
    public long getSubscribersCount() { return subscribersCount; }
    public void setSubscribersCount(long subscribersCount) { this.subscribersCount = subscribersCount; }
    public long getVideosCount() { return videosCount; }
    public void setVideosCount(long videosCount) { this.videosCount = videosCount; }
    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }
    public Date getCreated_at() { return created_at; }
    public void setCreated_at(Date created_at) { this.created_at = created_at; }
    public UsersModel getUser() { return user; }
    public void setUser(UsersModel user) { this.user = user; }
    public List<VideosModel> getVideos() { return videos; }
    public void setVideos(List<VideosModel> videos) { this.videos = videos; }
}