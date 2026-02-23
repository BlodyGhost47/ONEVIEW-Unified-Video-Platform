package com.oneview.controller;

import com.oneview.Service.FileService;
import com.oneview.Service.SeriesService;
import com.oneview.model.EpisodesModel;
import com.oneview.model.SeasonsModel;
import com.oneview.model.SeriesModel;
import com.oneview.Repo.UsersRepo;
import com.oneview.Repo.SeasonsRepo;
import com.oneview.Repo.EpisodeRepo; 
import com.oneview.Repo.SeriesRepo;   
import com.oneview.model.UsersModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/series")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class SeriesController {

    @Autowired private SeriesService seriesService;
    @Autowired private FileService fileService;
    @Autowired private UsersRepo usersRepo;
    @Autowired private SeasonsRepo seasonsRepo;
    
    @Autowired private SeriesRepo seriesRepo;
    @Autowired private EpisodeRepo episodesRepo;

    // --- GET MAPPINGS ---

    @GetMapping("/all")
    public List<SeriesModel> getAllSeries() {
        return seriesService.getAllSeries();
    }

    @GetMapping("/user/{userId}")
    public List<SeriesModel> getSeriesByUser(@PathVariable Long userId) {
        return seriesRepo.findByUserId(userId);
    }

    @GetMapping("/{id}/seasons")
    public List<SeasonsModel> getSeasons(@PathVariable Long id) {
        return seriesService.getSeasonsBySeriesId(id);
    }
    
    @GetMapping("/season/{id}/episodes")
    public List<EpisodesModel> getEpisodes(@PathVariable Long id) {
        return seriesService.getEpisodesBySeasonId(id);
    }

    // --- DELETE MAPPINGS ---

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteSeries(@PathVariable Long id) {
        try {
            seriesRepo.deleteById(id); 
            return ResponseEntity.ok(Map.of("message", "Series deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error deleting series"));
        }
    }

    @DeleteMapping("/season/delete/{id}")
    public ResponseEntity<?> deleteSeason(@PathVariable Long id) {
        try {
            seasonsRepo.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Season deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error deleting season"));
        }
    }

    @DeleteMapping("/episode/delete/{id}")
    public ResponseEntity<?> deleteEpisode(@PathVariable Long id) {
        try {
            episodesRepo.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Episode deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error deleting episode"));
        }
    }

    // --- POST MAPPINGS ---

    // ✅ NEW: LIKE SERIES
    @PostMapping("/like/{seriesId}")
    public ResponseEntity<?> likeSeries(@PathVariable Long seriesId, @RequestParam Long userId) {
        try {
            SeriesModel series = seriesRepo.findById(seriesId)
                    .orElseThrow(() -> new RuntimeException("Series not found"));
            
            List<Long> likes = series.getLikes();
            if (likes.contains(userId)) {
                likes.remove(userId); // Unlike
            } else {
                likes.add(userId); // Like
            }
            series.setLikes(likes);
            seriesRepo.save(series);
            
            return ResponseEntity.ok(likes); // Return new list of likes
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<?> createSeries(
            @RequestParam("userId") Long userId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("thumbnail") MultipartFile thumbnail
    ) {
        try {
            UsersModel user = usersRepo.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            SeriesModel series = new SeriesModel();
            series.setTitle(title);
            series.setDescription(description);
            series.setUser(user);
            
            String thumbUrl = fileService.uploadFile(thumbnail);
            series.setThumbnailUrl("http://localhost:8080/uploads/" + thumbUrl);
            
            SeriesModel savedSeries = seriesService.createSeries(series);

            try {
                SeasonsModel defaultSeason = new SeasonsModel();
                defaultSeason.setName("Season 1");
                defaultSeason.setSeason_number(1);
                defaultSeason.setSeries(savedSeries);
                seriesService.addSeason(defaultSeason);
            } catch (Exception e) {}
            
            return ResponseEntity.ok(savedSeries);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Failed: " + e.getMessage()));
        }
    }

    @PostMapping("/addSeason")
    public ResponseEntity<?> addSeason(@RequestBody Map<String, Object> payload) {
        try {
            String name = (String) payload.get("name");
            SeasonsModel season = new SeasonsModel();
            season.setName(name);
            return ResponseEntity.ok(seriesService.addSeason(season));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/addEpisode")
    public ResponseEntity<?> addEpisode(
            @RequestParam("seasonId") Long seasonId,
            @RequestParam("title") String title,
            @RequestParam("video") MultipartFile video
    ) {
        try {
            SeasonsModel season = seasonsRepo.findById(seasonId)
                    .orElseThrow(() -> new RuntimeException("Season not found"));

            EpisodesModel episode = new EpisodesModel();
            episode.setTitle(title);
            episode.setSeason(season);

            String videoUrl = fileService.uploadFile(video);
            episode.setVideoUrl("http://localhost:8080/uploads/" + videoUrl);
            
            return ResponseEntity.ok(seriesService.addEpisode(episode));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}