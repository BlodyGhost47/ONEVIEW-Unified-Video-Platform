import React from 'react';
import { Link } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

const VideoCard = ({ id, type, thumbnail, title, channelLogo, channelName, views, duration }) => {
  
  // 1. Determine the Link based on type
  let linkPath = "#";
  if (type === "video") linkPath = `/watch-video/${id}`;
  else if (type === "short") linkPath = `/watch-short/${id}`;
  else if (type === "series") linkPath = `/series/${id}`; 
  else if (type === "course") linkPath = `/watch-course/${id}`;

  // 2. Smart Badge Logic
  const getBadge = () => {
    if (type === "short") return <span className="absolute top-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded-md font-bold">Shorts</span>;
    if (type === "series") return <span className="absolute top-2 right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-md font-bold">Series</span>;
    if (type === "course") return <span className="absolute top-2 right-2 bg-green-600 text-white text-xs px-2 py-1 rounded-md font-bold">Course</span>;
    return null;
  };

  return (
    <Link to={linkPath} className="group flex flex-col gap-2 w-full cursor-pointer">
      {/* Thumbnail Container */}
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-gray-800">
        <img 
            src={thumbnail || "https://cdn-icons-png.flaticon.com/512/149/149071.png"} 
            alt={title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            
            onError={(e) => {
                e.target.onerror = null; 
                e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png";
            }}
        />
        {/* The Badge (Shorts/Series/Course) */}
        {getBadge()}
        
        {/* Duration / CTA */}
        <span className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded">
            {duration || "Watch"}
        </span>
      </div>

      {/* Info Section */}
      <div className="flex gap-3 items-start">
        <img 
            src={channelLogo || "https://cdn-icons-png.flaticon.com/512/1946/1946429.png"} 
            alt="logo" 
            className="w-9 h-9 rounded-full object-cover mt-1" 
            onError={(e) => {
                e.target.onerror = null; 
                e.target.src = "https://cdn-icons-png.flaticon.com/512/1946/1946429.png";
            }}
        />
        <div className="flex flex-col">
          <h3 className="text-white font-semibold text-sm sm:text-base line-clamp-2 leading-tight group-hover:text-blue-400">
            {title}
          </h3>
          <div className="flex items-center gap-1 text-gray-400 text-xs sm:text-sm mt-1">
            <span>{channelName || "Unknown Channel"}</span>
            <FaCheckCircle className="text-[10px]" />
          </div>
          <p className="text-gray-400 text-xs sm:text-sm">
             {views}
          </p>
        </div>
      </div>
    </Link>
  );
};

export default VideoCard;