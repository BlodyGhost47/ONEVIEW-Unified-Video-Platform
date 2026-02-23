package com.oneview.Repo;

import com.oneview.model.VideoViews;
import com.oneview.model.VideosModel; // ✅ Import VideosModel
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VideoViewsRepo extends JpaRepository<VideoViews, Long> {
    
    // 1. Check if view exists (for view counting)
    boolean existsByUserIdAndVideoId(Long userId, Long videoId);

    // 2. Delete views when video is deleted (Maintenance)
    void deleteByVideoId(Long videoId);

    // ✅ 3. THE FIX: Fetch actual Video Objects for History
    // This SQL selects the "VideosModel" where the ID is found in the "VideoViews" list for this user
    @Query("SELECT v FROM VideosModel v WHERE v.id IN (SELECT vv.videoId FROM VideoViews vv WHERE vv.userId = :userId)")
    List<VideosModel> findWatchedVideosByUserId(@Param("userId") Long userId);
}