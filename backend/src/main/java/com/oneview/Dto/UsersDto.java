package com.oneview.Dto;

import lombok.Data;

@Data
public class UsersDto {
    private Long id;
    
    // We keep "name" here for the Frontend, but map it to "username" in the backend
    private String name; 
    
    private String email;
    private String mobile;
    private String password;
    private String updateType; // for "password", "name", etc.

    // ✅ ADDED THESE NEW FIELDS
    private String role;
    private String avatar;
}