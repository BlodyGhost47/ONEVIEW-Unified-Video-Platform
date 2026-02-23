import React, { useEffect, useState } from "react";
import axios from "axios";
import VideoCard from "./VideoCard"; 
import { serverUrl } from "../App"; 

const AllVideosPage = () => {
  const [content, setContent] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper to fix Image URLs
  const getFullUrl = (url) => {
    if (!url) return "https://placehold.co/300x180?text=No+Image"; 
    if (url.startsWith("http")) return url; 
    return `${serverUrl}/uploads/${url}`; 
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // 1. Fetch Series
        let labeledSeries = [];
        try {
            const seriesRes = await axios.get(`${serverUrl}/api/series/all`);
            if (Array.isArray(seriesRes.data)) {
                labeledSeries = seriesRes.data.map(s => ({ 
                    ...s, 
                    contentType: "series",
                    // Safely dig into user -> channel -> name
                    channelName: s.user?.channel?.name || s.user?.username || "Unknown Channel",
                    channelLogo: s.user?.channel?.thumbnailUrl || null
                }));
            }
        } catch (e) { console.warn("Series API issue", e); }

        // 2. Fetch Courses 
        let labeledCourses = [];
        try {
            const coursesRes = await axios.get(`${serverUrl}/api/courses/all`);
            if (Array.isArray(coursesRes.data)) {
                labeledCourses = coursesRes.data.map(c => ({ 
                    ...c, 
                    contentType: "course",
                    // Safely dig into creator -> channel -> name
                    channelName: c.creator?.channel?.name || c.creator?.username || "Unknown Channel",
                    channelLogo: c.creator?.channel?.thumbnailUrl || null
                }));
            }
        } catch (err) { console.warn("Courses API issue", err); }

        // 3. Fetch Videos 
        let labeledVideos = [];
        try {
            const videosRes = await axios.get(`${serverUrl}/api/content/allvideos`); 
            const videoData = Array.isArray(videosRes.data) ? videosRes.data : [];
            labeledVideos = videoData.map(v => ({ 
                ...v, 
                contentType: "video",
                channelName: v.channel?.name || "Unknown Channel",
                channelLogo: v.channel?.thumbnailUrl || null
            }));
        } catch (err) { console.error("Videos API Error:", err); }

        // 4. Merge Content
        const allContent = [...labeledVideos, ...labeledSeries, ...labeledCourses];
        setContent(allContent);
        setLoading(false);

      } catch (error) {
        console.error("Error fetching content:", error);
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="text-white text-center p-10 animate-pulse">Loading OneView Library...</div>;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 mb-12">
      {content.length === 0 ? (
         <div className="col-span-full w-full text-center text-gray-500 mt-10">
            <h2 className="text-xl font-bold">No Content Found 😕</h2>
            <p className="text-sm">Try uploading a video to get started!</p>
         </div>
      ) : (
        content.map((item) => (
          <VideoCard
            key={`${item.contentType}-${item.id}`} 
            id={item.id}
            type={item.contentType} 
            thumbnail={getFullUrl(item.thumbnailUrl || item.thumbnail)} 
            title={item.title}
            channelLogo={item.channelLogo ? getFullUrl(item.channelLogo) : "https://cdn-icons-png.flaticon.com/512/1946/1946429.png"} 
            channelName={item.channelName || "OneView Originals"}
            views={item.views !== undefined ? `${item.views} views` : "New"} 
            duration={item.contentType === "course" ? "Start" : "Watch"} 
          />
        ))
      )}
    </div>
  );
};

export default AllVideosPage;