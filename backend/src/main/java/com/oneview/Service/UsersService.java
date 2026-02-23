package com.oneview.Service;

import com.oneview.Dto.UsersDto;
import com.oneview.Repo.UsersRepo;
import com.oneview.Repo.VideoRepo;
import com.oneview.Repo.ChannelRepo; 
import com.oneview.config.OneviewException;
import com.oneview.model.UsersModel;
import com.oneview.model.VideosModel;
import com.oneview.model.LikeModel;
import com.oneview.Repo.LikeRepo; // Make sure you have this Repo created previously
import com.oneview.model.ChannelModel; 
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class UsersService {

    @Autowired UsersRepo usersRepo;
    @Autowired VideoRepo videoRepo;
    @Autowired ChannelRepo channelRepo;
    @Autowired LikeRepo likeRepo;
    @Autowired PasswordEncoder passwordEncoder;

    // --- LOGIN ---
    public UsersDto login(UsersDto usersDto) throws OneviewException {
        UsersModel usersModel = usersRepo.findByEmail(usersDto.getEmail())
                .orElseThrow(() -> new OneviewException("User not found with this email."));
        
        if (!passwordEncoder.matches(usersDto.getPassword(), usersModel.getPassword())) {
            throw new OneviewException("Invalid password.");
        }

        UsersDto usersDtoRes = new UsersDto();
        usersDtoRes.setId(usersModel.getId());
        usersDtoRes.setName(usersModel.getUsername()); 
        usersDtoRes.setEmail(usersModel.getEmail());
        usersDtoRes.setRole(usersModel.getRole());
        usersDtoRes.setAvatar(usersModel.getPhotoUrl()); 
        return usersDtoRes;
    }

    // --- REGISTER ---
    public UsersDto register(UsersDto usersDto) throws OneviewException {
        if (usersRepo.existsByEmail(usersDto.getEmail())) {
            throw new OneviewException("Email already exists.");
        }
        if (usersRepo.existsByUsername(usersDto.getName())) {
            throw new OneviewException("Username already taken.");
        }

        UsersModel user = new UsersModel();
        user.setUsername(usersDto.getName());
        user.setEmail(usersDto.getEmail());
        user.setPassword(passwordEncoder.encode(usersDto.getPassword()));
        user.setRole("USER");
        user.setCreated_at(new Date());

        usersRepo.save(user);
        usersDto.setId(user.getId());
        usersDto.setPassword(null); 
        return usersDto;
    }

    // --- CHECK STATUS ---
    public Map<String, Boolean> checkUserStatus(Long userId, Long videoId, Long channelId) {
        if (userId == null) return Map.of("isLiked", false, "isSaved", false, "isSubscribed", false);

        UsersModel user = usersRepo.findById(userId).orElse(null);
        if (user == null) return Map.of("isLiked", false, "isSaved", false, "isSubscribed", false);

        boolean isLiked = likeRepo.existsByUserIdAndVideoId(userId, videoId);
        
        boolean isSaved = user.getSavedVideos().stream()
                .anyMatch(v -> v.getId().equals(videoId));

        boolean isSubscribed = false;
        if (channelId != null) {
            isSubscribed = user.getSubscribedChannels().stream()
                    .anyMatch(c -> c.getId().equals(channelId));
        }

        return Map.of("isLiked", isLiked, "isSaved", isSaved, "isSubscribed", isSubscribed);
    }

    // --- TOGGLE ACTIONS (The Fix) ---

    @Transactional
    public boolean toggleLike(Long userId, Long videoId) {
        UsersModel user = usersRepo.findById(userId).orElseThrow();
        VideosModel video = videoRepo.findById(videoId).orElseThrow();
        
        if (likeRepo.existsByUserIdAndVideoId(userId, videoId)) {
            // Unlike
            LikeModel like = likeRepo.findByUserIdAndVideoId(userId, videoId);
            likeRepo.delete(like);
            return false;
        } else {
            // Like
            LikeModel like = new LikeModel(user, video);
            likeRepo.save(like);
            return true;
        }
    }

    @Transactional
    public boolean toggleSave(Long userId, Long videoId) {
        UsersModel user = usersRepo.findById(userId).orElseThrow();
        VideosModel video = videoRepo.findById(videoId).orElseThrow();

        if (user.getSavedVideos().contains(video)) {
            user.getSavedVideos().remove(video); // Unsave
            usersRepo.save(user);
            return false;
        } else {
            user.getSavedVideos().add(video); // Save
            usersRepo.save(user);
            return true;
        }
    }

    @Transactional
    public boolean toggleSubscribe(Long userId, Long channelId) {
        UsersModel user = usersRepo.findById(userId).orElseThrow();
        ChannelModel channel = channelRepo.findById(channelId).orElseThrow();

        if (user.getSubscribedChannels().contains(channel)) {
            user.getSubscribedChannels().remove(channel);
            channel.setSubscribersCount(Math.max(0, channel.getSubscribersCount() - 1));
            usersRepo.save(user);
            return false;
        } else {
            user.getSubscribedChannels().add(channel);
            channel.setSubscribersCount(channel.getSubscribersCount() + 1);
            usersRepo.save(user);
            return true;
        }
    }

    public List<VideosModel> getLikedVideos(Long userId) throws OneviewException {
        UsersModel user = usersRepo.findById(userId).orElseThrow(() -> new OneviewException("User not found"));
        // We need to fetch from LikeRepo to get actual liked videos, or use the mapping
        // Simpler approach for now:
        return videoRepo.findAll().stream()
                .filter(v -> likeRepo.existsByUserIdAndVideoId(userId, v.getId()))
                .toList();
    }

    public List<VideosModel> getSavedVideos(Long userId) throws OneviewException {
        UsersModel user = usersRepo.findById(userId).orElseThrow(() -> new OneviewException("User not found"));
        return user.getSavedVideos();
    }
}