package com.oneview.controller;

import com.oneview.Repo.*;
import com.oneview.model.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Date;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/comments")
public class CommentController {

    @Autowired private CommentRepo commentRepo;
    @Autowired private UsersRepo usersRepo;
    @Autowired private VideoRepo videoRepo;

    // 1. Add a Comment
    @PostMapping("/add")
    public ResponseEntity<?> addComment(@RequestBody Map<String, Object> payload) {
        try {
            Long userId = Long.valueOf(payload.get("userId").toString());
            Long videoId = Long.valueOf(payload.get("videoId").toString());
            String text = (String) payload.get("text");

            if (text == null || text.trim().isEmpty()) {
                return ResponseEntity.badRequest().body("Comment cannot be empty");
            }

            UsersModel user = usersRepo.findById(userId)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            
            VideosModel video = videoRepo.findById(videoId)
                    .orElseThrow(() -> new RuntimeException("Video not found"));

            CommentModel comment = new CommentModel();
            comment.setText(text);
            comment.setUser(user);
            comment.setVideo(video);
            comment.setPostedAt(new Date());

            CommentModel savedComment = commentRepo.save(comment);
            return ResponseEntity.ok(savedComment);

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body("Error adding comment");
        }
    }

    // 2. Get Comments for a Video
    @GetMapping("/video/{videoId}")
    public ResponseEntity<?> getComments(@PathVariable Long videoId) {
        List<CommentModel> comments = commentRepo.findByVideoIdOrderByPostedAtDesc(videoId);
        return ResponseEntity.ok(comments);
    }

    // 3. Delete a Comment (Owner only)
    @DeleteMapping("/{commentId}")
    public ResponseEntity<?> deleteComment(@PathVariable Long commentId, @RequestParam Long userId) {
        CommentModel comment = commentRepo.findById(commentId)
                .orElseThrow(() -> new RuntimeException("Comment not found"));

        if (!comment.getUser().getId().equals(userId)) {
            return ResponseEntity.status(403).body("You can only delete your own comments");
        }

        commentRepo.delete(comment);
        return ResponseEntity.ok("Comment deleted");
    }
}