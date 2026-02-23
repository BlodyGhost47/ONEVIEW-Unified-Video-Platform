import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { FaPlay, FaTrash } from "react-icons/fa";
import { ClipLoader } from "react-spinners";

const ViewPlaylist = () => {
  const { playlistId } = useParams();
  const [playlist, setPlaylist] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const getFullUrl = (url) => {
     if (!url) return "https://placehold.co/600x400?text=No+Thumbnail";
     return url.startsWith("http") ? url : `${serverUrl}/uploads/${url}`;
  };

  useEffect(() => {
    const fetchPlaylist = async () => {
      try {
        setLoading(true);
        // This fetches the specific playlist by ID
        const res = await axios.get(`${serverUrl}/api/playlist/${playlistId}`);
        setPlaylist(res.data);
      } catch (err) {
        console.error("Error loading playlist:", err);
        setError("Playlist not found or deleted.");
      } finally {
        setLoading(false);
      }
    };
    fetchPlaylist();
  }, [playlistId]);

  if (loading) return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center">
        <ClipLoader color="white" size={50} />
    </div>
  );

  if (error) return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col items-center justify-center gap-4">
        <h2 className="text-xl text-red-500">{error}</h2>
        <button onClick={() => navigate(-1)} className="bg-gray-800 px-4 py-2 rounded">Go Back</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col md:flex-row p-6 gap-8">
       {/* LEFT: Playlist Info */}
       <div className="w-full md:w-[360px] flex-shrink-0 flex flex-col gap-4">
          <div className="w-full aspect-video bg-gray-800 rounded-xl overflow-hidden relative shadow-lg">
             {playlist.videos && playlist.videos.length > 0 ? (
                <img src={getFullUrl(playlist.videos[0].thumbnailUrl)} className="w-full h-full object-cover" />
             ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-500">Empty</div>
             )}
          </div>
          <div>
              <h1 className="text-2xl font-bold line-clamp-2">{playlist.name}</h1>
              <p className="text-gray-400 text-sm mt-2">{playlist.videos?.length || 0} videos</p>
          </div>
          <button 
             onClick={() => playlist.videos?.length > 0 && navigate(`/watch-video/${playlist.videos[0].id}`)}
             className="w-full bg-white text-black font-bold py-3 rounded-full flex items-center justify-center gap-2 hover:bg-gray-200 transition"
          >
             <FaPlay size={14} /> Play All
          </button>
       </div>

       {/* RIGHT: Video List */}
       <div className="flex-1 flex flex-col gap-2">
          {playlist.videos && playlist.videos.length > 0 ? (
              playlist.videos.map((video, index) => (
                  <div 
                    key={video.id}
                    onClick={() => navigate(`/watch-video/${video.id}`)}
                    className="flex gap-4 p-2 rounded-xl hover:bg-[#1f1f1f] cursor-pointer group transition duration-200"
                  >
                     <div className="w-6 flex items-center justify-center text-gray-500 font-medium text-sm">
                        {index + 1}
                     </div>
                     <div className="relative w-40 aspect-video bg-gray-800 rounded-lg overflow-hidden flex-shrink-0">
                        <img src={getFullUrl(video.thumbnailUrl)} className="w-full h-full object-cover" />
                     </div>
                     <div className="flex-1 flex flex-col justify-center">
                        <h3 className="font-bold text-white text-sm md:text-base line-clamp-2 mb-1">
                            {video.title}
                        </h3>
                        <p className="text-xs text-gray-400">{video.channel?.name}</p>
                     </div>
                  </div>
              ))
          ) : (
              <p className="text-gray-500 mt-10 text-center">No videos in this playlist.</p>
          )}
       </div>
    </div>
  );
};

export default ViewPlaylist;