package com.oneview.Service;

import com.oneview.Repo.*;
import com.oneview.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Date;
import java.util.List;

@Service
public class VideosService {

    @Autowired private VideoRepo videoRepo;
    @Autowired private ChannelRepo channelRepo;
    @Autowired private UsersRepo usersRepo;
    @Autowired private CategoryRepo categoryRepo;
    @Autowired private VideoViewsRepo videoViewsRepo;
    @Autowired private FileService fileService;

    private final String BASE_URL = "http://localhost:8080/uploads/";

    // --- UPLOAD VIDEO ---
    public VideosModel uploadVideo(Long userId, String title, String description, Long categoryId,
                                   MultipartFile videoFile, MultipartFile thumbnailFile, String type) throws IOException {
        
        UsersModel user = usersRepo.findById(userId)
                 .orElseThrow(() -> new RuntimeException("User not found"));

        ChannelModel channel = channelRepo.findByUserId(userId)
                .orElseThrow(() -> new RuntimeException("Channel not found!"));

        Long catIdToUse = (categoryId != null) ? categoryId : 1L;
        Category category = categoryRepo.findById(catIdToUse)
                .orElseThrow(() -> new RuntimeException("Category not found!"));

        String videoFileName = fileService.uploadFile(videoFile);
        String thumbnailFileName = fileService.uploadFile(thumbnailFile);

        VideosModel video = new VideosModel();
        video.setTitle(title);
        video.setDescription(description);
        video.setCategory(category);
        
        // Ensure type is set (defaults to "video" if null)
        video.setType(type != null ? type : "video");
        
        video.setVideoUrl(BASE_URL + videoFileName);       
        video.setThumbnailUrl(BASE_URL + thumbnailFileName);
        video.setUser(user);
        video.setChannel(channel);
        video.setUploadDate(new Date());
        video.setViews(0); 

        channel.setVideosCount(channel.getVideosCount() + 1);
        channelRepo.save(channel);

        return videoRepo.save(video);
    }

    public List<VideosModel> getAllVideos() {
        return videoRepo.findAllByOrderByUploadDateDesc();
    }

    public VideosModel getVideoById(Long id) {
        return videoRepo.findById(id).orElseThrow(() -> new RuntimeException("Video not found"));
    }

    public void incrementViewCount(Long videoId, Long userId) {
        VideosModel video = videoRepo.findById(videoId)
                .orElseThrow(() -> new RuntimeException("Video not found"));

        if (userId != null) {
            if (videoViewsRepo.existsByUserIdAndVideoId(userId, videoId)) {
                return; 
            }
            videoViewsRepo.save(new VideoViews(userId, videoId));
        }
        video.setViews(video.getViews() + 1);
        videoRepo.save(video);
    }

    // =================================================================
    // ✅ FIX: ROBUST DELETE (Cuts all chains before deleting)
    // =================================================================
    @Transactional
    public void deleteVideo(Long videoId) {
        if (!videoRepo.existsById(videoId)) return;
        
        VideosModel video = videoRepo.findById(videoId).get();

        // 1. Force Clean dependencies (Using Repo methods)
        // We use try-catch so one missing table doesn't stop the whole process
        try { videoRepo.forceDeleteComments(videoId); } catch (Exception e) {}
        try { videoRepo.forceDeleteLikes(videoId); } catch (Exception e) {}
        try { videoRepo.forceDeleteViews(videoId); } catch (Exception e) {}
        
        // ✅ NEW: Clean from Playlists (This fixes the "Ghost Delete")
        try { videoRepo.forceDeleteFromPlaylists(videoId); } catch (Exception e) {} 
        
        try { videoRepo.forceDeleteFromUserLiked(videoId); } catch (Exception e) {}
        try { videoRepo.forceDeleteFromUserSaved(videoId); } catch (Exception e) {}

        // 2. Decrement Channel Count
        if (video.getChannel() != null) {
            ChannelModel channel = video.getChannel();
            channel.setVideosCount(Math.max(0, channel.getVideosCount() - 1));
            channelRepo.save(channel);
        }

        // 3. Delete Video
        videoRepo.delete(video);
    }
}