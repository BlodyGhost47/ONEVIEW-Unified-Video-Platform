package com.oneview.Repo;

import com.oneview.model.Short;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ShortRepository extends JpaRepository<Short, Long> {
    // Search Shorts by Title
    List<Short> findByTitleContainingIgnoreCase(String keyword);
}