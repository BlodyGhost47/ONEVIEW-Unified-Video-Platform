import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { ClipLoader } from "react-spinners";
import { FaUserCircle } from "react-icons/fa";

function SubscribePage() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();
  
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);

  // Helper to get full URL for images
  const getFullUrl = (path) => {
    if (!path) return "";
    if (path.startsWith("http")) return path; 
    return `${serverUrl}/uploads/${path}`; 
  };

  useEffect(() => {
    const fetchSubscriptions = async () => {
      if (!userData) return;
      try {
        setLoading(true);
       
        const res = await axios.get(`${serverUrl}/api/user/${userData.id}/subscriptions`);
        setChannels(res.data);
      } catch (err) {
        console.error("Error fetching subscriptions:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubscriptions();
  }, [userData]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-[#0f0f0f] text-white">
        <ClipLoader color="white" size={50} />
      </div>
    );
  }

  return (
    <div className="bg-[#0f0f0f] min-h-screen text-white p-6 md:pl-[260px] pt-[80px]">
      
      <h1 className="text-2xl font-bold mb-6">All Subscriptions</h1>

      {channels.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
          {channels.map((channel) => (
            <div 
              key={channel.id} 
              onClick={() => navigate(`/channelpage/${channel.id}`)}
              className="bg-[#1f1f1f] p-6 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:bg-[#272727] transition border border-transparent hover:border-gray-700"
            >
              {/* Avatar */}
              <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-2 border-[#3f3f3f]">
                {channel.thumbnailUrl ? (
                  <img 
                    src={getFullUrl(channel.thumbnailUrl)} 
                    alt={channel.name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-purple-600 flex items-center justify-center text-4xl font-bold">
                    {channel.name?.[0]?.toUpperCase()}
                  </div>
                )}
              </div>

              {/* Info */}
              <h3 className="text-lg font-bold text-center truncate w-full">{channel.name}</h3>
              <p className="text-gray-400 text-sm mb-4">@{channel.handle || "channel"}</p>

              {/* View Button */}
              <button className="bg-[#272727] text-gray-300 px-4 py-2 rounded-full text-sm font-semibold hover:bg-[#3f3f3f] hover:text-white transition w-full">
                View Channel
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center h-[50vh] text-center">
            <FaUserCircle size={60} className="text-gray-600 mb-4"/>
            <h2 className="text-xl font-bold text-gray-300">No subscriptions yet</h2>
            <p className="text-gray-500 mt-2 max-w-md">
                Don't miss out on new videos. Subscribe to your favorite channels to see them here!
            </p>
        </div>
      )}
    </div>
  );
}

export default SubscribePage;