import React from "react";
import { useNavigate } from "react-router-dom";
import { serverUrl } from "../App"; 

const ShortsCard = ({ shortUrl, title, channelName, avatar, views, id }) => {
  const navigate = useNavigate();

  // Helper to ensure full URL for images
  const getFullUrl = (url) => {
    if (!url) return "https://cdn-icons-png.flaticon.com/512/149/149071.png";
    if (url.startsWith("http")) return url;
    return `${serverUrl}/uploads/${url}`;
  };

  return (
    <div 
      className="w-45 sm:w-48 cursor-pointer relative shrink-0" 
      
      onClick={() => navigate(`/watch-short/${id}`)} 
    >
      {/* Video Thumbnail Box */}
      <div className="rounded-xl overflow-hidden bg-black w-full h-72 border border-gray-800 relative group">
        <video
          src={shortUrl} 
          className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition"
          muted
        />
        <div className="absolute inset-0 flex items-center justify-center">
            <div className="bg-black/50 p-2 rounded-full opacity-0 group-hover:opacity-100 transition">
                <svg className="w-8 h-8 text-white fill-current" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
            </div>
        </div>
      </div>

      {/* Info Section */}
      <div className="mt-2 space-y-1 w-full absolute bottom-0 p-3 bg-gradient-to-t from-black via-black/60 to-transparent rounded-b-xl">
        <h3 className="text-sm font-bold text-white line-clamp-2 drop-shadow-md">
          {title}
        </h3>
        
        <div className="flex items-center gap-2">
           <img 
            src={getFullUrl(avatar)} 
            className="w-5 h-5 rounded-full border border-white/50" 
            alt="channel" 
          />
          <p className="text-xs text-gray-200 font-medium drop-shadow-sm">
            {channelName || "Creator"}
          </p>
        </div>
      </div>
    </div>
  );
};

export default ShortsCard;