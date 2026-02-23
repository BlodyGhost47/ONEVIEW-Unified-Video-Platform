import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { SiYoutubeshorts } from "react-icons/si";
import VideoCard from "../component/VideoCard";
import ShortsCard from "../component/ShortsCard";
import logo from "../assets/playtube1.png";
import { serverUrl } from "../App";

const HistoryPage = () => {
  const { userData } = useSelector((state) => state.user);
  const [historyVideos, setHistoryVideos] = useState([]);
  const [historyShorts, setHistoryShorts] = useState([]);
  const [loading, setLoading] = useState(true);

  const getFullUrl = (url) => url?.startsWith("http") ? url : `${serverUrl}/uploads/${url}`;

  useEffect(() => {
    const fetchHistory = async () => {
      if (!userData) return;
      try {
        setLoading(true);
        // Fetch history from Backend (not Redux local state)
        const res = await axios.get(`${serverUrl}/api/user/${userData.id}/history`);
        
        const allContent = res.data;
        setHistoryVideos(allContent.filter(item => item.type === 'video'));
        setHistoryShorts(allContent.filter(item => item.type === 'short'));
      } catch (error) {
        console.error("Error fetching history:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [userData]);

  if (loading) return <div className="text-white text-center mt-20">Loading history...</div>;

  return (
    <div className="px-6 py-4 min-h-screen mt-[50px] lg:mt-[20px] text-white">
      <h1 className="text-3xl font-bold mb-8">Watch History</h1>

      {/* Shorts History */}
      {historyShorts.length > 0 && (
        <>
          <h2 className="text-2xl font-bold mb-6 border-b border-gray-700 pb-2 flex items-center gap-2">
            <SiYoutubeshorts className="text-red-600" /> Shorts History
          </h2>
          <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
            {historyShorts.map((short) => (
              <div key={short.id} className="flex-shrink-0">
                <ShortsCard
                  id={short.id}
                  title={short.title}
                  views={short.views}
                  shortUrl={getFullUrl(short.videoUrl)}
                  channelName={short.channel?.name}
                  avatar={getFullUrl(short.channel?.thumbnailUrl)}
                />
              </div>
            ))}
          </div>
        </>
      )}

      {/* Video History */}
      {historyVideos.length > 0 && (
        <>
          <h2 className="text-2xl font-bold mb-6 mt-8 border-b border-gray-700 pb-2 flex items-center gap-2">
            <img src={logo} className="w-7 h-7" alt="Logo" /> Video History
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {historyVideos.map((video) => (
              <VideoCard
                key={video.id}
                id={video.id}
                title={video.title}
                thumbnail={getFullUrl(video.thumbnailUrl)}
                channelName={video.channel?.name}
                channelLogo={getFullUrl(video.channel?.thumbnailUrl)}
                views={`${video.views} views`}
                time={new Date(video.uploadDate).toLocaleDateString()}
                duration="Watch"
                type="video"
              />
            ))}
          </div>
        </>
      )}

      {historyVideos.length === 0 && historyShorts.length === 0 && (
        <div className="flex flex-col items-center justify-center h-[60vh] text-gray-400">
             <p className="text-xl">No watch history found.</p>
        </div>
      )}
    </div>
  );
};

export default HistoryPage;