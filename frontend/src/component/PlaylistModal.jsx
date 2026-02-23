import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaTimes, FaPlus } from "react-icons/fa";
import { serverUrl } from "../App";

const PlaylistModal = ({ userId, videoId, onClose }) => {
  const [playlists, setPlaylists] = useState([]);
  const [newPlaylistName, setNewPlaylistName] = useState("");
  const [showCreateInput, setShowCreateInput] = useState(false);

  // 1. Fetch existing playlists
  useEffect(() => {
    const fetchPlaylists = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/playlist/user/${userId}`);
        setPlaylists(res.data);
      } catch (err) {
        console.error("Failed to load playlists", err);
      }
    };
    fetchPlaylists();
  }, [userId]);

  // 2. Create New Playlist
  const handleCreatePlaylist = async () => {
    if (!newPlaylistName) return;
    try {
      const res = await axios.post(`${serverUrl}/api/playlist/create`, {
        userId,
        name: newPlaylistName,
        privacy: "PUBLIC"
      });
      setPlaylists([...playlists, res.data.playlist]); // Update list immediately
      setNewPlaylistName("");
      setShowCreateInput(false);
    } catch (err) {
      alert("Failed to create playlist");
    }
  };

  // 3. Add Video to Selected Playlist
  const handleAddToPlaylist = async (playlistId) => {
    try {
      const res = await axios.post(`${serverUrl}/api/playlist/add-video`, {
        playlistId,
        videoId
      });
      alert(res.data.message);
      onClose(); // Close modal on success
    } catch (err) {
      alert("Error adding to playlist");
    }
  };

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50">
      <div className="bg-[#212121] p-6 rounded-xl w-80 text-white relative shadow-2xl border border-gray-700">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-bold">Save to...</h3>
          <button onClick={onClose} className="hover:text-gray-400"><FaTimes /></button>
        </div>

        {/* List of Playlists */}
        <div className="space-y-2 max-h-60 overflow-y-auto mb-4">
          {playlists.length === 0 && !showCreateInput && (
            <p className="text-sm text-gray-400">No playlists found.</p>
          )}
          
          {playlists.map((pl) => (
            <div 
              key={pl.id} 
              onClick={() => handleAddToPlaylist(pl.id)}
              className="flex items-center gap-3 p-2 hover:bg-[#303030] rounded cursor-pointer transition"
            >
              <input type="checkbox" className="accent-blue-500" readOnly /> 
              <span className="truncate">{pl.name}</span>
            </div>
          ))}
        </div>

        {/* Create New Playlist Section */}
        {!showCreateInput ? (
          <button 
            onClick={() => setShowCreateInput(true)}
            className="flex items-center gap-2 text-blue-400 hover:text-blue-300 font-medium w-full py-2"
          >
            <FaPlus /> Create new playlist
          </button>
        ) : (
          <div className="mt-2">
            <label className="text-xs text-gray-400 mb-1 block">Name</label>
            <input 
              type="text" 
              className="w-full bg-[#121212] border-b border-gray-500 outline-none p-1 text-sm focus:border-blue-500 mb-3"
              placeholder="Enter playlist name..."
              value={newPlaylistName}
              onChange={(e) => setNewPlaylistName(e.target.value)}
            />
            <div className="flex justify-end gap-2 text-sm font-medium">
                <button onClick={() => setShowCreateInput(false)} className="text-gray-400 hover:text-white">Cancel</button>
                <button onClick={handleCreatePlaylist} className="text-blue-400 hover:text-blue-300 disabled:opacity-50" disabled={!newPlaylistName}>Create</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PlaylistModal;