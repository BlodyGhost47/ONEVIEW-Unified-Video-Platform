package com.oneview.Repo;

import com.oneview.model.PlaylistModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PlaylistRepo extends JpaRepository<PlaylistModel, Long> {
    // Find all playlists owned by a specific user
    List<PlaylistModel> findByUserId(Long userId);
}