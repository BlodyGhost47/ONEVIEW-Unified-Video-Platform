import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaVideo, FaBuilding, FaGraduationCap, FaList } from "react-icons/fa";
import CreateVideo from "./CreateVideo";    
import CreatePlaylist from "./CreatePlaylist";

function CreatePage() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();
  
  // Default to 'video' tool
  const [activeTool, setActiveTool] = useState("video"); 

  if (!userData?.channel) {
      return (
        <div className="text-white text-center mt-20 flex flex-col gap-4 items-center">
            <h2 className="text-2xl font-bold">You need a channel first!</h2>
            <button onClick={() => navigate("/createchannel")} className="bg-blue-600 px-6 py-2 rounded-full">
                Create Channel
            </button>
        </div>
      );
  }

  const category = userData.channel.category || "CREATOR";

  return (
    <div className="p-6 text-white min-h-screen max-w-7xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Create Content</h1>

      {/* --- MENU BAR --- */}
      <div className="flex flex-wrap gap-4 mb-8 border-b border-gray-800 pb-6">
        
        {/* 1. Upload Video (Available to Everyone) */}
        <button onClick={() => setActiveTool("video")} 
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition ${activeTool==="video" ? "bg-white text-black" : "bg-[#272727] hover:bg-[#3f3f3f]"}`}>
            <FaVideo/> Upload Video
        </button>

        {/* 2. Create Playlist (Available to Everyone) */}
        <button onClick={() => setActiveTool("playlist")} 
            className={`flex items-center gap-2 px-6 py-3 rounded-full font-bold transition ${activeTool==="playlist" ? "bg-white text-black" : "bg-[#272727] hover:bg-[#3f3f3f]"}`}>
            <FaList/> New Playlist
        </button>

        {/* 3. Studio Upload (Only for Studios) */}
        {category === "STUDIO" && (
             <button onClick={() => navigate("/studio-upload")} 
                className="flex items-center gap-2 px-6 py-3 rounded-full font-bold bg-orange-600 hover:bg-orange-500 transition shadow-lg shadow-orange-900/20">
                <FaBuilding/> Studio Upload
            </button>
        )}

        {/* 4. Institute Upload (Only for Institutes) */}
        {category === "INSTITUTE" && (
             <button onClick={() => navigate("/institute-upload")} 
                className="flex items-center gap-2 px-6 py-3 rounded-full font-bold bg-green-600 hover:bg-green-500 transition shadow-lg shadow-green-900/20">
                <FaGraduationCap/> Institute Upload
            </button>
        )}
      </div>

      {/* --- RENDER CONTENT --- */}
      <div className="animate-fade-in">
          {activeTool === "video" && <CreateVideo />}
          {activeTool === "playlist" && <CreatePlaylist />}
      </div>
    </div>
  );
}

export default CreatePage;