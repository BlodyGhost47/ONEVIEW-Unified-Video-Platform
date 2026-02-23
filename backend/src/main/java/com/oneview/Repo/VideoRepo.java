package com.oneview.Repo;

import com.oneview.model.VideosModel; // ✅ Use VideosModel
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Repository
public interface VideoRepo extends JpaRepository<VideosModel, Long> {
    
    // Basic Fetches
    List<VideosModel> findAllByOrderByUploadDateDesc();
    List<VideosModel> findByChannelIdOrderByUploadDateDesc(Long channelId);
    List<VideosModel> findByTitleContainingIgnoreCase(String title);
    
    // ✅ THIS FIXES THE FILTER ERROR
    // JPA automatically knows to look into the 'Category' object for the 'Name' field
    List<VideosModel> findByCategory_Name(String categoryName);

    // =================================================================
    // ☢️ THE BULLDOZER ZONE: Force Delete from ALL Tables (Native SQL)
    // =================================================================

    // 1. Delete Comments
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM comments WHERE video_id = :videoId", nativeQuery = true)
    void forceDeleteComments(@Param("videoId") Long videoId);

    // 2. Delete Likes
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM likes WHERE video_id = :videoId", nativeQuery = true)
    void forceDeleteLikes(@Param("videoId") Long videoId);

    // 3. Delete Views (History)
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM video_views WHERE video_id = :videoId", nativeQuery = true)
    void forceDeleteViews(@Param("videoId") Long videoId);

    // 4. Delete from PLAYLISTS
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM playlist_videos WHERE video_id = :videoId", nativeQuery = true)
    void forceDeleteFromPlaylists(@Param("videoId") Long videoId);

    // 5. Delete from User Lists
    @Modifying
    @Transactional
    @Query(value = "DELETE FROM user_liked_videos WHERE video_id = :videoId", nativeQuery = true)
    void forceDeleteFromUserLiked(@Param("videoId") Long videoId);

    @Modifying
    @Transactional
    @Query(value = "DELETE FROM user_saved_videos WHERE video_id = :videoId", nativeQuery = true)
    void forceDeleteFromUserSaved(@Param("videoId") Long videoId);
}