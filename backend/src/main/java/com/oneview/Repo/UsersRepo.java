package com.oneview.Repo;

import com.oneview.model.UsersModel; // ✅ Using your Model name
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface UsersRepo extends JpaRepository<UsersModel, Long> {
    
    // For Login: Find user by email
    Optional<UsersModel> findByEmail(String email);
    
    // For Signup: Check if already exists
    boolean existsByEmail(String email);
    boolean existsByUsername(String username);
}