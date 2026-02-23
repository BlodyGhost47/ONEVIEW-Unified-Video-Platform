package com.oneview.Repo;

import com.oneview.model.CourseModel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List; // ✅ Import List

@Repository
public interface CourseRepository extends JpaRepository<CourseModel, Long> {
    
    // ✅ FIXED: Added this method to fix the error in CourseController
    // Note: This works because CourseModel has a field named 'creator'
    List<CourseModel> findByCreatorId(Long creatorId);
}