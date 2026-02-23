package com.oneview.Dto;

import java.util.Date;

public class VideosDto {

    private Long id;
    private String title;
    private String body;       // Description
    private String category;
    private Date created_at;

    // ✅ NEW FIELDS (Required by VideosService)
    private String videoUrl;
    private String thumbnail;

    // Legacy Field (Keeping this to prevent errors in old code)
    private String file_name;

    // --- GETTERS AND SETTERS ---

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getBody() { return body; }
    public void setBody(String body) { this.body = body; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public Date getCreated_at() { return created_at; }
    public void setCreated_at(Date created_at) { this.created_at = created_at; }

    // ✅ THE MISSING METHODS (This fixes your Red Line error)
    public String getVideoUrl() { return videoUrl; }
    public void setVideoUrl(String videoUrl) { 
        this.videoUrl = videoUrl; 
        this.file_name = videoUrl; // Sync with legacy field
    }

    public String getThumbnail() { return thumbnail; }
    public void setThumbnail(String thumbnail) { this.thumbnail = thumbnail; }

    // Legacy Support
    public String getFile_name() { return file_name; }
    public void setFile_name(String file_name) { 
        this.file_name = file_name; 
        this.videoUrl = file_name; // Sync with new field
    }
}