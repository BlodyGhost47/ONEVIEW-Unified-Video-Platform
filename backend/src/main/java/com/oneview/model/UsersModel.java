package com.oneview.model;

import jakarta.persistence.*;
import com.fasterxml.jackson.annotation.JsonIgnore; // ✅ Added Import
import java.util.Date;
import java.util.List;
import java.util.ArrayList; 

@Entity
@Table(name = "users")
public class UsersModel {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String name;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    private String role = "USER";
    
    private boolean verified = false;
    private String mobile;

    @Column(name = "photo_url")
    private String photoUrl;

    @Temporal(TemporalType.TIMESTAMP)
    private Date created_at;

    @OneToOne(mappedBy = "user", cascade = CascadeType.ALL)
    private ChannelModel channel;

    // ✅ FIX: Added JsonIgnore to stop the infinite loop crash
    @JsonIgnore 
    @ManyToMany
    @JoinTable(
        name = "user_liked_videos",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "video_id")
    )
    private List<VideosModel> likedVideos = new ArrayList<>(); 

    // ✅ FIX: Added JsonIgnore to stop the infinite loop crash
    @JsonIgnore 
    @ManyToMany
    @JoinTable(
        name = "user_saved_videos",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "video_id")
    )
    private List<VideosModel> savedVideos = new ArrayList<>();

    // ✅ FIX: Added JsonIgnore to stop the infinite loop crash
    @JsonIgnore 
    @ManyToMany
    @JoinTable(
        name = "user_subscriptions",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "channel_id")
    )
    private List<ChannelModel> subscribedChannels = new ArrayList<>();

    // --- GETTERS AND SETTERS ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public String getRole() { return role; }
    public void setRole(String role) { this.role = role; }

    public boolean isVerified() { return verified; }
    public void setVerified(boolean verified) { this.verified = verified; }

    public String getMobile() { return mobile; }
    public void setMobile(String mobile) { this.mobile = mobile; }

    public String getPhotoUrl() { return photoUrl; }
    public void setPhotoUrl(String photoUrl) { this.photoUrl = photoUrl; }

    public Date getCreated_at() { return created_at; }
    public void setCreated_at(Date created_at) { this.created_at = created_at; }

    public ChannelModel getChannel() { return channel; }
    public void setChannel(ChannelModel channel) { this.channel = channel; }

    public List<VideosModel> getLikedVideos() { return likedVideos; }
    public void setLikedVideos(List<VideosModel> likedVideos) { this.likedVideos = likedVideos; }

    public List<VideosModel> getSavedVideos() { return savedVideos; }
    public void setSavedVideos(List<VideosModel> savedVideos) { this.savedVideos = savedVideos; }

    public List<ChannelModel> getSubscribedChannels() { return subscribedChannels; }
    public void setSubscribedChannels(List<ChannelModel> subscribedChannels) { this.subscribedChannels = subscribedChannels; }
}