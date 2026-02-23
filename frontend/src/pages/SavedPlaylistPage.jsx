import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { useNavigate } from "react-router-dom";
import { FaList, FaPlay, FaTrash } from "react-icons/fa";

const SavedPlaylistPage = () => {
  const { userData } = useSelector((state) => state.user);
  const [playlists, setPlaylists] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (userData) {
      axios.get(`${serverUrl}/api/playlist/user/${userData.id}`)
        .then((res) => {
          setPlaylists(res.data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Error fetching playlists:", err);
          setLoading(false);
        });
    }
  }, [userData]);

  const handleDelete = async (e, playlistId) => {
    e.stopPropagation(); // Prevent clicking the card when deleting
    if (!window.confirm("Are you sure you want to delete this playlist?")) return;
    
    try {
        await axios.delete(`${serverUrl}/api/playlist/${playlistId}`);
        setPlaylists(playlists.filter(p => p.id !== playlistId));
    } catch (error) {
        console.error("Delete failed", error);
    }
  };

  if (loading) return <div className="text-white text-center mt-20">Loading Playlists...</div>;

  return (
    <div className="p-6 min-h-screen text-white">
      <h1 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <FaList className="text-blue-500"/> My Playlists
      </h1>

      {playlists.length === 0 ? (
        <div className="text-center text-gray-500 mt-10">
          <p>No playlists found.</p>
          <button 
            onClick={() => navigate('/createplaylist')}
            className="mt-4 bg-blue-600 px-4 py-2 rounded-lg text-white font-medium hover:bg-blue-700 transition"
          >
            Create New Playlist
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {playlists.map((playlist) => (
            <div 
              key={playlist.id}
             
              onClick={() => navigate(`/playlist/${playlist.id}`)}
              className="bg-[#1e1e1e] rounded-xl overflow-hidden cursor-pointer group hover:bg-[#2a2a2a] transition-all relative"
            >
              {/* Thumbnail Area */}
              <div className="aspect-video bg-gray-800 relative flex items-center justify-center">
                 {playlist.videos && playlist.videos.length > 0 ? (
                    <img 
                      src={playlist.videos[0].thumbnailUrl.startsWith("http") ? playlist.videos[0].thumbnailUrl : `${serverUrl}/uploads/${playlist.videos[0].thumbnailUrl}`} 
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition"
                    />
                 ) : (
                    <FaList size={40} className="text-gray-600"/>
                 )}
                 
                 {/* Overlay Text */}
                 <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                    <div className="flex items-center gap-2 font-bold uppercase tracking-wider">
                        <FaPlay size={12}/> Play All
                    </div>
                 </div>
                 
                 {/* Video Count Badge */}
                 <div className="absolute bottom-2 right-2 bg-black/80 px-2 py-1 text-xs rounded flex items-center gap-1">
                    <FaList size={10}/> {playlist.videos?.length || 0}
                 </div>
              </div>

              {/* Info Area */}
              <div className="p-4 flex justify-between items-start">
                 <div>
                    <h3 className="font-bold text-lg line-clamp-1 group-hover:text-blue-400 transition">
                        {playlist.name}
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                        {playlist.privacy} • Updated recently
                    </p>
                 </div>
                 
                 <button 
                    onClick={(e) => handleDelete(e, playlist.id)}
                    className="text-gray-500 hover:text-red-500 p-2 transition"
                    title="Delete Playlist"
                 >
                    <FaTrash size={14}/>
                 </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedPlaylistPage;