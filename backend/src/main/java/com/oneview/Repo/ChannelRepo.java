package com.oneview.Repo;

import com.oneview.model.ChannelModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ChannelRepo extends JpaRepository<ChannelModel, Long> {
    
    // 1. Find Channel by User ID (Used during Login)
    Optional<ChannelModel> findByUserId(Long userId);

    // 2. Check if Handle Exists (Used during Channel Creation)
    // This prevents two people from having "@unique_name"
    boolean existsByHandle(String handle);
}