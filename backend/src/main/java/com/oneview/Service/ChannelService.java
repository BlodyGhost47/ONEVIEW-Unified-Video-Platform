package com.oneview.Service;

import com.oneview.Repo.ChannelRepo;
import com.oneview.Repo.UsersRepo;
import com.oneview.Repo.VideoRepo;
import com.oneview.model.ChannelModel;
import com.oneview.model.UsersModel;
import com.oneview.model.VideosModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.Date;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class ChannelService {

    @Autowired
    private ChannelRepo channelRepo;

    @Autowired
    private UsersRepo usersRepo;

    @Autowired
    private VideoRepo videoRepo;

    // --- CREATE CHANNEL ---
    public ChannelModel createChannel(Map<String, Object> payload) {
        Long userId = Long.valueOf(payload.get("userId").toString());
        String name = (String) payload.get("name");
        String rawHandle = (String) payload.get("handle"); 
        String description = (String) payload.get("description");
        
        String category = (String) payload.getOrDefault("category", "CREATOR");

        // ✅ FIX: The Ultimate Backend Sanitizer
        String finalHandle;
        if (rawHandle == null || rawHandle.trim().isEmpty()) {
             finalHandle = "@" + name.replaceAll("\\s+", "").toLowerCase();
        } else {
             // This removes ALL spaces and ALL '@' symbols, then prepends exactly one '@'
             finalHandle = "@" + rawHandle.replaceAll("[@\\s]", "").toLowerCase();
        }

        UsersModel user = usersRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (channelRepo.findByUserId(userId).isPresent()) {
            throw new RuntimeException("User already has a channel!");
        }

        if (channelRepo.existsByHandle(finalHandle)) {
            throw new RuntimeException("Handle " + finalHandle + " is already taken! Please choose another.");
        }

        ChannelModel channel = new ChannelModel();
        channel.setUser(user);
        channel.setName(name);
        channel.setHandle(finalHandle);
        channel.setDescription(description);
        
        channel.setCategory(category);
        
        channel.setThumbnailUrl("https://cdn-icons-png.flaticon.com/512/149/149071.png");
        channel.setCreated_at(new Date());
        channel.setSubscribersCount(0); 
        channel.setVideosCount(0);
        
        return channelRepo.save(channel);
    }

    public ChannelModel getChannelById(Long id) {
        return channelRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Channel not found"));
    }

    public Optional<ChannelModel> getChannelByUserId(Long userId) {
        return channelRepo.findByUserId(userId);
    }
    
    public ChannelModel updateChannel(ChannelModel channel) {
        return channelRepo.save(channel);
    }
}