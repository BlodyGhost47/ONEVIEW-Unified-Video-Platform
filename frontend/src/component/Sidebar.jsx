import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useSelector } from "react-redux";

// --- ICONS ---
import { 
    FaHome, FaHistory, FaList, FaThumbsUp, FaBuilding, FaGraduationCap, 
    FaFire, FaMusic, FaGamepad, FaNewspaper, FaTrophy, FaFilm, FaTv, 
    FaMicrochip, FaPlane, FaTshirt, FaUtensils, FaPaw, FaPalette, FaLaughBeam, 
    FaVideo, FaGlobe, FaBookmark 
} from "react-icons/fa";
import { SiYoutubeshorts } from "react-icons/si";
import { MdOutlineSubscriptions, MdVideoLibrary } from "react-icons/md";

const Sidebar = ({ open }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useSelector((state) => state.user);
  
  const channelCategory = userData?.channel?.category;

  // --- REUSABLE ITEM COMPONENT ---
  const SidebarItem = ({ icon, text, path, onClick }) => {
    // Check active state
    const isSelected = path && location.pathname === path;
    
    return (
        <div 
            onClick={onClick || (() => navigate(path))}
            className={`flex items-center gap-5 px-3 py-2 rounded-lg cursor-pointer mb-1 transition-all group
                ${isSelected ? "bg-[#272727] font-medium text-white" : "text-gray-300 hover:bg-[#272727] hover:text-white"}
                ${open ? "" : "justify-center"}
            `}
            title={text}
        >
            <span className="text-xl group-hover:scale-110 transition-transform">{icon}</span>
            {open && <span className="text-sm truncate">{text}</span>}
        </div>
    );
  };

  // --- FILTER NAVIGATION ---
  const handleFilter = (category) => {
      navigate(`/filter/${category}`);
  };

  return (
    <div className="h-full w-full overflow-y-auto pb-4 px-2 custom-scrollbar bg-[#0f0f0f]">
        
        {/* 1. MAIN NAVIGATION */}
        <div className="mt-2 pb-3 border-b border-[#303030]">
            <SidebarItem icon={<FaHome/>} text="Home" path="/" />
            {/* ✅ CHANGED: "Shorts" -> "OneClips" */}
            <SidebarItem icon={<SiYoutubeshorts/>} text="OneClips" path="/shorts" />
            <SidebarItem icon={<MdOutlineSubscriptions/>} text="Subscriptions" path="/subscribepage" />
        </div>

        {/* 2. LIBRARY (Only if logged in) */}
        {userData && (
            <div className="mt-2 pb-3 border-b border-[#303030]">
                {open && <h3 className="px-3 py-2 text-md font-bold flex items-center gap-2">You <span className="text-xs text-gray-400">›</span></h3>}
                <SidebarItem icon={<FaHistory/>} text="History" path="/history" />
                <SidebarItem icon={<MdVideoLibrary/>} text="Your Channel" path={userData.channel ? `/channelpage/${userData.channel.id}` : "/createchannel"} />
                
                {/* ✅ CHANGED: "Watch Later" -> "Saved Videos" with Bookmark Icon */}
                <SidebarItem icon={<FaBookmark/>} text="Saved Videos" path="/savedcontent" />
                
                <SidebarItem icon={<FaList/>} text="Saved Playlists" path="/savedplaylist" />
                <SidebarItem icon={<FaThumbsUp/>} text="Liked Videos" path="/liked" />
            </div>
        )}

        {/* 3. DASHBOARD (Dynamic) */}
        {userData && channelCategory && (
            <div className="mt-2 pb-3 border-b border-[#303030]">
                {open && <h3 className="px-3 py-2 text-md font-bold">Dashboard</h3>}
                {channelCategory === "STUDIO" && (
                    <SidebarItem icon={<FaBuilding className="text-orange-500"/>} text="Studio Upload" path="/studio-upload" />
                )}
                {channelCategory === "INSTITUTE" && (
                    <SidebarItem icon={<FaGraduationCap className="text-green-500"/>} text="Institute Upload" path="/institute-upload" />
                )}
            </div>
        )}

        {/* 4. EXPLORE / FILTERS */}
        <div className="mt-2">
            {open && <h3 className="px-3 py-2 text-md font-bold">Explore</h3>}
            
            {/* ✅ CHANGED: "All" Icon -> Globe */}
            <SidebarItem icon={<FaGlobe/>} text="All" onClick={() => handleFilter('All')} />
            
            <SidebarItem icon={<FaList/>} text="General" onClick={() => handleFilter('General')} />
            <SidebarItem icon={<FaGamepad/>} text="Gaming" onClick={() => handleFilter('Gaming')} />
            <SidebarItem icon={<FaMicrochip/>} text="Technology" onClick={() => handleFilter('Technology')} />
            <SidebarItem icon={<FaMusic/>} text="Music" onClick={() => handleFilter('Music')} />
            <SidebarItem icon={<FaGraduationCap/>} text="Education" onClick={() => handleFilter('Education')} />
            <SidebarItem icon={<FaFilm/>} text="Movies" onClick={() => handleFilter('Movies')} />
            <SidebarItem icon={<FaTv/>} text="TV Shows" onClick={() => handleFilter('TV Shows')} />
            <SidebarItem icon={<FaNewspaper/>} text="News" onClick={() => handleFilter('News')} />
            <SidebarItem icon={<FaFire/>} text="Trending" onClick={() => handleFilter('Trending')} />
            <SidebarItem icon={<FaPlane/>} text="Travel" onClick={() => handleFilter('Travel')} />
            <SidebarItem icon={<FaTshirt/>} text="Fashion" onClick={() => handleFilter('Fashion')} />
            <SidebarItem icon={<FaUtensils/>} text="Cooking" onClick={() => handleFilter('Cooking')} />
            <SidebarItem icon={<FaTrophy/>} text="Sports" onClick={() => handleFilter('Sports')} />
            <SidebarItem icon={<FaPaw/>} text="Pets" onClick={() => handleFilter('Pets')} />
            <SidebarItem icon={<FaPalette/>} text="Art" onClick={() => handleFilter('Art')} />
            <SidebarItem icon={<FaLaughBeam/>} text="Comedy" onClick={() => handleFilter('Comedy')} />
            <SidebarItem icon={<FaVideo/>} text="Vlogs" onClick={() => handleFilter('Vlogs')} />
        </div>
    </div>
  );
};

export default Sidebar;