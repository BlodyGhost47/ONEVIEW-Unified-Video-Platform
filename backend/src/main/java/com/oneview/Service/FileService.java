package com.oneview.Service;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.UUID;

@Service
public class FileService {

    // This folder will be created inside your project root directory
    private final String UPLOAD_DIR = "uploads/";

    public String uploadFile(MultipartFile file) throws IOException {
        if (file == null || file.isEmpty()) {
            return null; // Handle optional files (like thumbnails)
        }

        // 1. Create the 'uploads' folder if it doesn't exist
        File directory = new File(UPLOAD_DIR);
        if (!directory.exists()) {
            directory.mkdir();
        }

        // 2. Generate a Unique Filename
        // Example: "550e8400..._myvideo.mp4"
        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();

        // 3. Save the file to the folder
        Path filePath = Paths.get(UPLOAD_DIR + fileName);
        Files.write(filePath, file.getBytes());

        // 4. Return the filename so we can save it in the Database
        return fileName;
    }
}