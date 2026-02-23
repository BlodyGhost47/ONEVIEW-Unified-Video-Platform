package com.oneview.Repo;

import com.oneview.model.CommentModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommentRepo extends JpaRepository<CommentModel, Long> {
    // Get all comments for a specific video, sorted by newest first
    List<CommentModel> findByVideoIdOrderByPostedAtDesc(Long videoId);
}