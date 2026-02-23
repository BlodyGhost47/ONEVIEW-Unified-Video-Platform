import React, { useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { showCustomAlert } from "../component/CustomAlert";
import { ClipLoader } from "react-spinners";
import { FaList } from "react-icons/fa";

const CreatePlaylist = () => {
  const { userData } = useSelector((state) => state.user);
  
  const [name, setName] = useState("");
  const [privacy, setPrivacy] = useState("PUBLIC");
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!name) return alert("Please enter a playlist name");

    try {
      setLoading(true);
      const payload = {
        userId: userData.id,
        name: name,
        privacy: privacy
      };
      
      await axios.post(`${serverUrl}/api/playlist/create`, payload);
      showCustomAlert("Playlist Created Successfully!");
      setName("");
      setLoading(false);
    } catch (err) {
      console.error(err);
      alert("Failed to create playlist");
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-[#1e1e1e] p-6 rounded-xl border border-gray-800">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <FaList className="text-blue-500"/> Create New Playlist
      </h2>
      
      <form onSubmit={handleCreate} className="flex flex-col gap-4">
        <div>
            <label className="text-sm text-gray-400 font-bold ml-1">Name</label>
            <input 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                className="w-full bg-black border border-gray-700 p-3 rounded-lg mt-1 outline-none focus:border-blue-500" 
                placeholder="My Awesome Playlist"
            />
        </div>

        <div>
            <label className="text-sm text-gray-400 font-bold ml-1">Privacy</label>
            <select 
                value={privacy} 
                onChange={(e) => setPrivacy(e.target.value)}
                className="w-full bg-black border border-gray-700 p-3 rounded-lg mt-1 outline-none focus:border-blue-500"
            >
                <option value="PUBLIC">Public</option>
                <option value="PRIVATE">Private</option>
            </select>
        </div>

        <button 
            type="submit" 
            disabled={loading} 
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg mt-2 transition disabled:opacity-50"
        >
            {loading ? <ClipLoader size={20} color="white"/> : "Create Playlist"}
        </button>
      </form>
    </div>
  );
};

export default CreatePlaylist;