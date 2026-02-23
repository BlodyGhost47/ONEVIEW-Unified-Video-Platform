package com.oneview.config;

import java.io.File;

public class AppConstants {
    // Automatically uses your project folder on any PC (Windows/Mac)
    public static final String UPLOAD_DIR = System.getProperty("user.dir") + File.separator + "uploads";
}