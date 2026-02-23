package com.oneview.Repo;

import com.oneview.model.LikeModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LikeRepo extends JpaRepository<LikeModel, Long> {
    // Check if user already liked a video
    boolean existsByUserIdAndVideoId(Long userId, Long videoId);
    
    // Find specific like (to unlike)
    LikeModel findByUserIdAndVideoId(Long userId, Long videoId);
    
    // Delete all likes for a video (Manual cleanup if needed)
    void deleteByVideoId(Long videoId);
}