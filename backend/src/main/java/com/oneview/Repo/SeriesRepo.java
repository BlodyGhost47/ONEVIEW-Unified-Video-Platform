package com.oneview.Repo;

import com.oneview.model.SeriesModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List; // ✅ Import List

@Repository
public interface SeriesRepo extends JpaRepository<SeriesModel, Long> {
    
    // ✅ FIXED: Added this method to fix the error in SeriesController
    List<SeriesModel> findByUserId(Long userId);
}