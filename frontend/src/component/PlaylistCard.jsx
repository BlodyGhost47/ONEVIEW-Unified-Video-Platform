import React from "react";
import { MdPlaylistPlay } from "react-icons/md";
import { useNavigate } from "react-router-dom";

const PlaylistCard = ({ id, title, videoCount, firstVideoThumbnail }) => {
  const navigate = useNavigate();

  return (
    <div 
      onClick={() => navigate(`/playlist/${id}`)} 
      className="cursor-pointer group flex flex-col w-full"
    >
      {/* Thumbnail Container */}
      <div className="relative w-full aspect-video bg-[#1e1e1e] rounded-xl overflow-hidden mb-3 border border-gray-800">
        
        {/* If thumbnail exists, show it. Otherwise show Icon */}
        {firstVideoThumbnail ? (
          <img 
            src={firstVideoThumbnail} 
            alt={title} 
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition duration-300"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-600">
            <MdPlaylistPlay size={50} />
          </div>
        )}

        {/* Overlay: Video Count */}
        <div className="absolute inset-0 bg-black/40 group-hover:bg-transparent transition flex flex-col items-center justify-center">
            <span className="text-white font-bold text-lg drop-shadow-md">
                {videoCount || 0}
            </span>
            <span className="text-gray-200 text-xs uppercase tracking-wider drop-shadow-md">
                Videos
            </span>
        </div>

        {/* Bottom Bar overlay (YouTube Style) */}
        <div className="absolute bottom-0 w-full bg-black/80 h-1/3 flex items-center justify-center translate-y-full group-hover:translate-y-0 transition duration-300">
            <div className="flex items-center gap-2 text-white">
                <MdPlaylistPlay size={24} />
                <span className="text-sm font-bold">PLAY ALL</span>
            </div>
        </div>
      </div>

      {/* Title */}
      <h3 className="text-white font-bold text-base line-clamp-2 group-hover:text-blue-400 transition">
        {title || "Untitled Playlist"}
      </h3>
      
      <p className="text-gray-400 text-xs mt-1 font-semibold uppercase">
        View Full Playlist
      </p>
    </div>
  );
};

export default PlaylistCard;