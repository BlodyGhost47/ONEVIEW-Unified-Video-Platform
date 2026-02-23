package com.oneview.Service;

import com.oneview.Repo.*;
import com.oneview.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminService {

    @Autowired private UsersRepo usersRepo;
    @Autowired private VideoRepo videoRepo;
    @Autowired private ChannelRepo channelRepo;
    @Autowired private CategoryRepo categoryRepo;
    
    @Autowired private SeriesRepo seriesRepo;
    @Autowired private CourseRepository courseRepository;

    // ✅ FIX: Inject VideosService so Admin can use the "Bulldozer Delete"
    @Autowired private VideosService videosService;

    // 1. Dashboard Stats (Updated)
    public Map<String, Object> getDashboardStats() {
        Map<String, Object> stats = new HashMap<>();
        
        List<VideosModel> allContent = videoRepo.findAll();
        
        long totalVideos = allContent.stream().filter(v -> !"short".equals(v.getType())).count();
        long totalShorts = allContent.stream().filter(v -> "short".equals(v.getType())).count();
        
        long totalUsers = usersRepo.count();
        long totalChannels = channelRepo.count();
        
        long totalSeries = seriesRepo.count();
        long totalCourses = courseRepository.count();

        long totalViews = allContent.stream().mapToLong(VideosModel::getViews).sum();

        stats.put("totalUsers", totalUsers);
        stats.put("totalVideos", totalVideos);
        stats.put("totalShorts", totalShorts);
        stats.put("totalChannels", totalChannels);
        stats.put("totalSeries", totalSeries);
        stats.put("totalCourses", totalCourses);
        stats.put("totalViews", totalViews);

        return stats;
    }

    // --- USERS ---
    public List<UsersModel> getAllUsers() { return usersRepo.findAll(); }
    public void deleteUser(Long id) { usersRepo.deleteById(id); }

    // --- VIDEOS ---
    public List<VideosModel> getLongVideos() {
        return videoRepo.findAll().stream()
                .filter(v -> !"short".equals(v.getType()))
                .collect(Collectors.toList());
    }
    
    // ✅ FIX: Route the Admin deletion through the robust VideosService
    public void deleteVideo(Long id) { 
        videosService.deleteVideo(id); 
    }

    // --- SHORTS ---
    public List<VideosModel> getShorts() {
        return videoRepo.findAll().stream()
                .filter(v -> "short".equals(v.getType()))
                .collect(Collectors.toList());
    }

    // --- CHANNELS ---
    public List<ChannelModel> getAllChannels() { return channelRepo.findAll(); }
    public void deleteChannel(Long id) { channelRepo.deleteById(id); }

    public void verifyChannel(Long id) {
        ChannelModel channel = channelRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Channel not found"));
        channel.setVerified(!channel.isVerified());
        channelRepo.save(channel);
    }

    // --- CATEGORIES ---
    public List<Category> getAllCategories() { return categoryRepo.findAll(); }
    public void addCategory(String name) {
        Category cat = new Category();
        cat.setName(name);
        cat.setThumbnail("https://via.placeholder.com/150"); 
        categoryRepo.save(cat);
    }
    public void deleteCategory(Long id) { categoryRepo.deleteById(id); }

    // --- SERIES MANAGEMENT ---
    public List<SeriesModel> getAllSeries() { return seriesRepo.findAll(); }
    public void deleteSeries(Long id) { seriesRepo.deleteById(id); }

    // --- COURSE MANAGEMENT ---
    public List<CourseModel> getAllCourses() { return courseRepository.findAll(); }
    public void deleteCourse(Long id) { courseRepository.deleteById(id); }
}