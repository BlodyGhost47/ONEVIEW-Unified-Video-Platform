package com.oneview.controller;

import com.oneview.Service.CourseService;
import com.oneview.Service.FileService;
import com.oneview.model.CourseModel;
import com.oneview.model.Module;
import com.oneview.model.Lesson;
import com.oneview.Repo.UsersRepo;
import com.oneview.Repo.ModuleRepository;
import com.oneview.Repo.LessonRepository; 
import com.oneview.Repo.CourseRepository; 
import com.oneview.model.UsersModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class CourseController {

    @Autowired private CourseService courseService;
    @Autowired private FileService fileService;
    @Autowired private UsersRepo usersRepo;
    @Autowired private ModuleRepository moduleRepository;
    
    @Autowired private CourseRepository courseRepository;
    @Autowired private LessonRepository lessonRepository;

    // --- GET MAPPINGS ---

    @GetMapping("/all")
    public List<CourseModel> getAllCourses() {
        return courseService.getAllCourses();
    }

    @GetMapping("/user/{userId}")
    public List<CourseModel> getCoursesByUser(@PathVariable Long userId) {
        return courseRepository.findByCreatorId(userId);
    }

    @GetMapping("/{id}/modules")
    public List<Module> getModules(@PathVariable Long id) {
        return courseService.getModulesByCourseId(id);
    }
    
    @GetMapping("/module/{id}/lessons")
    public List<Lesson> getLessons(@PathVariable Long id) {
        return courseService.getLessonsByModuleId(id);
    }

    // --- DELETE MAPPINGS ---

    @DeleteMapping("/delete/{id}")
    public ResponseEntity<?> deleteCourse(@PathVariable Long id) {
        try {
            courseRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Course deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error deleting course"));
        }
    }

    @DeleteMapping("/module/delete/{id}")
    public ResponseEntity<?> deleteModule(@PathVariable Long id) {
        try {
            moduleRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Module deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error deleting module"));
        }
    }

    @DeleteMapping("/lesson/delete/{id}")
    public ResponseEntity<?> deleteLesson(@PathVariable Long id) {
        try {
            lessonRepository.deleteById(id);
            return ResponseEntity.ok(Map.of("message", "Lesson deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error deleting lesson"));
        }
    }

    // --- POST MAPPINGS ---

    // ✅ NEW: LIKE COURSE
    @PostMapping("/like/{courseId}")
    public ResponseEntity<?> likeCourse(@PathVariable Long courseId, @RequestParam Long userId) {
        try {
            CourseModel course = courseRepository.findById(courseId)
                    .orElseThrow(() -> new RuntimeException("Course not found"));
            
            List<Long> likes = course.getLikes();
            if (likes.contains(userId)) {
                likes.remove(userId); // Unlike
            } else {
                likes.add(userId); // Like
            }
            course.setLikes(likes);
            courseRepository.save(course);
            
            return ResponseEntity.ok(likes); // Return new list of likes
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/create")
    public ResponseEntity<?> createCourse(
            @RequestParam("userId") Long userId,
            @RequestParam("title") String title,
            @RequestParam("description") String description,
            @RequestParam("thumbnail") MultipartFile thumbnail
    ) {
        try {
            UsersModel user = usersRepo.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));

            CourseModel course = new CourseModel();
            course.setTitle(title);
            course.setDescription(description);
            course.setCreator(user); 
            
            String thumbName = fileService.uploadFile(thumbnail);
            
            // ✅ MATCHED: Now CourseModel has 'thumbnail' field
            course.setThumbnail("http://localhost:8080/uploads/" + thumbName);
            
            CourseModel savedCourse = courseService.createCourse(course);

            try {
                Module defaultModule = new Module();
                defaultModule.setTitle("Module 1");
                defaultModule.setModuleNumber(1); 
                defaultModule.setCourse(savedCourse);
                courseService.addModule(defaultModule);
            } catch (Exception e) {}
            
            return ResponseEntity.ok(savedCourse);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", "Error: " + e.getMessage()));
        }
    }

    @PostMapping("/addModule")
    public ResponseEntity<?> addModule(@RequestBody Map<String, Object> payload) {
        try {
            Module module = new Module();
            module.setTitle((String) payload.get("title"));
            return ResponseEntity.ok(courseService.addModule(module));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    // ✅ FIXED: Returns a Map instead of the recursive Lesson object
    @PostMapping("/addLesson")
    public ResponseEntity<?> addLesson(
            @RequestParam("moduleId") Long moduleId,
            @RequestParam("title") String title,
            @RequestParam("video") MultipartFile video
    ) {
        try {
            Module module = moduleRepository.findById(moduleId)
                    .orElseThrow(() -> new RuntimeException("Module not found with ID: " + moduleId));

            Lesson lesson = new Lesson();
            lesson.setTitle(title);
            lesson.setModule(module); 

            String vidUrl = fileService.uploadFile(video);
            lesson.setVideoUrl("http://localhost:8080/uploads/" + vidUrl);
            
            courseService.addLesson(lesson); // Save it to the database
            
            return ResponseEntity.ok(Map.of("message", "Lesson uploaded successfully")); // Return clean message
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}