package com.oneview.model;

import jakarta.persistence.*;
import java.util.Date;

@Entity
@Table(name = "video_views", uniqueConstraints = {
    @UniqueConstraint(columnNames = {"user_id", "video_id"}) // ✅ Ensures 1 view per user per video
})
public class VideoViews {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "video_id")
    private Long videoId;

    private Date viewedAt;

    // Constructors
    public VideoViews() {}
    public VideoViews(Long userId, Long videoId) {
        this.userId = userId;
        this.videoId = videoId;
        this.viewedAt = new Date();
    }

    // Getters
    public Long getUserId() { return userId; }
    public Long getVideoId() { return videoId; }
}