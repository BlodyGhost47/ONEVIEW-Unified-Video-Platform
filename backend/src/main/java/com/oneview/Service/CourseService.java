package com.oneview.Service;

import com.oneview.model.CourseModel; // ✅ Import CourseModel
import com.oneview.model.Module;
import com.oneview.model.Lesson;
import com.oneview.Repo.CourseRepository;
import com.oneview.Repo.ModuleRepository;
import com.oneview.Repo.LessonRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class CourseService {

    @Autowired
    private CourseRepository courseRepository;
    
    @Autowired
    private ModuleRepository moduleRepository;

    @Autowired
    private LessonRepository lessonRepository;

    // --- GET METHODS ---

    // ✅ FIXED: Return List<CourseModel>
    public List<CourseModel> getAllCourses() {
        return courseRepository.findAll();
    }

    public List<Module> getModulesByCourseId(Long courseId) {
        return moduleRepository.findByCourseId(courseId);
    }

    public List<Lesson> getLessonsByModuleId(Long moduleId) {
        return lessonRepository.findByModuleId(moduleId);
    }

    // --- CREATE METHODS ---

    // ✅ FIXED: Accept and Return CourseModel
    public CourseModel createCourse(CourseModel course) {
        return courseRepository.save(course);
    }

    public Module addModule(Module module) {
        return moduleRepository.save(module);
    }

    public Lesson addLesson(Lesson lesson) {
        return lessonRepository.save(lesson);
    }
}