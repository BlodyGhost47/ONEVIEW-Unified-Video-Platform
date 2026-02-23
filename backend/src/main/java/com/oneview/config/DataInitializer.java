package com.oneview.config;

import com.oneview.Repo.CategoryRepo;
import com.oneview.model.Category;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private CategoryRepo categoryRepo;

    @Override
    public void run(String... args) throws Exception {
        // ✅ Initialize categories if they don't exist
        if (categoryRepo.count() == 0) {
            String[] categoryNames = {
                "General",
                "Gaming",
                "Technology",
                "Music",
                "Education",
                "Movies",
                "TV Shows",
                "News",
                "Trending",
                "Travel",
                "Fashion",
                "Cooking",
                "Sports",
                "Pets",
                "Art",
                "Comedy",
                "Vlogs"
            };

            for (String categoryName : categoryNames) {
                Category category = new Category();
                category.setName(categoryName);
                categoryRepo.save(category);
                System.out.println("✅ Initialized category: " + categoryName);
            }

            System.out.println("✅ All categories initialized successfully!");
        } else {
            System.out.println("✅ Categories already exist. Skipping initialization.");
        }
    }
}
