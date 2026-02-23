import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux"; 
import axios from "axios";
import { 
  FaThumbsUp, FaRegThumbsUp, FaShare, FaBookmark, FaRegBookmark 
} from "react-icons/fa";
import { MdPlaylistAdd } from "react-icons/md"; 
import { serverUrl } from "../App";
import PlaylistModal from "../component/PlaylistModal";
import Comments from "../component/Comments"; 

const WatchVideoPage = () => {
  const { videoId } = useParams();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  // Data State
  const [video, setVideo] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Button States
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [isSaved, setIsSaved] = useState(false); // For "Saved Videos"
  
  const [showPlaylistModal, setShowPlaylistModal] = useState(false);
  const videoRef = useRef(null);

  const getFullUrl = (url) => (url?.startsWith("http") ? url : `${serverUrl}/uploads/${url}`);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const vidRes = await axios.get(`${serverUrl}/api/video/${videoId}`);
        setVideo(vidRes.data);

        // Check Status (Like/Sub/Save)
        if (userData && vidRes.data.channel) {
             const statusRes = await axios.post(`${serverUrl}/api/user/check-status`, {
                 userId: userData.id,
                 videoId: vidRes.data.id,
                 channelId: vidRes.data.channel.id
             });
             setIsLiked(statusRes.data.isLiked);
             setIsSaved(statusRes.data.isSaved);
             setIsSubscribed(statusRes.data.isSubscribed);
        }

        // Recommendations
        const recRes = await axios.get(`${serverUrl}/api/video/all`);
        if (Array.isArray(recRes.data)) {
            setRecommendations(recRes.data.filter(v => v.id !== Number(videoId)));
        }

        // Increment View
        await axios.put(`${serverUrl}/api/video/view/${videoId}`, { userId: userData?.id });

      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };
    if (videoId) fetchData();
  }, [videoId, userData]);

  // --- ACTIONS ---

  const handleLike = async () => {
    if (!userData) return alert("Login to like");
    try {
        const res = await axios.post(`${serverUrl}/api/user/like`, { userId: userData.id, videoId: video.id });
        setIsLiked(res.data.status);
    } catch (e) { console.error(e); }
  };

  const handleSubscribe = async () => {
    if (!userData) return alert("Login to subscribe");
    try {
        const res = await axios.post(`${serverUrl}/api/user/subscribe`, { userId: userData.id, channelId: video.channel.id });
        setIsSubscribed(res.data.status);
    } catch (e) { console.error(e); }
  };

  const handleSave = async () => {
    if (!userData) return alert("Login to save");
    try {
        const res = await axios.post(`${serverUrl}/api/user/save`, { userId: userData.id, videoId: video.id });
        setIsSaved(res.data.status);
    } catch (e) { console.error(e); }
  };

  if (loading) return <div className="text-white text-center mt-20">Loading...</div>;
  if (!video) return <div className="text-white text-center mt-20">Video not found.</div>;

  return (
    <div className="w-full min-h-screen bg-[#0f0f0f] text-white p-4 md:p-6 lg:p-10 flex flex-col lg:flex-row gap-6">
      
      {/* Left: Player */}
      <div className="w-full lg:w-[70%]">
         <div className="relative w-full aspect-video bg-black rounded-xl overflow-hidden shadow-lg border border-gray-800">
            <video ref={videoRef} src={getFullUrl(video.videoUrl)} className="w-full h-full object-contain" controls autoPlay />
         </div>

         <h1 className="text-xl font-bold mt-4">{video.title}</h1>
         
         {/* Action Bar */}
         <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 pb-4 border-b border-gray-800 gap-4">
            
            {/* Channel Info */}
            <div className="flex items-center gap-4">
                <img src={getFullUrl(video.channel?.thumbnailUrl)} className="w-10 h-10 rounded-full bg-gray-700 object-cover" />
                <div>
                    <h3 className="font-bold cursor-pointer hover:text-blue-400" onClick={() => navigate(`/channelpage/${video.channel?.id}`)}>
                        {video.channel?.name}
                    </h3>
                    <p className="text-xs text-gray-400">{video.channel?.subscribersCount || 0} subscribers</p>
                </div>
                <button 
                    onClick={handleSubscribe}
                    className={`px-4 py-2 rounded-full font-bold ml-4 transition ${isSubscribed ? 'bg-gray-700 text-white' : 'bg-white text-black'}`}>
                    {isSubscribed ? "Subscribed" : "Subscribe"}
                </button>
            </div>

            {/* Buttons */}
            <div className="flex items-center gap-2">
                <button onClick={handleLike} className="flex items-center gap-2 bg-[#222] hover:bg-[#333] px-4 py-2 rounded-full transition">
                    {isLiked ? <FaThumbsUp className="text-blue-400"/> : <FaRegThumbsUp />} 
                    <span className="font-semibold">{isLiked ? "Liked" : "Like"}</span>
                </button>
                
                {/* Save to 'Saved Videos' */}
                <button onClick={handleSave} className="flex items-center gap-2 bg-[#222] hover:bg-[#333] px-4 py-2 rounded-full transition">
                    {isSaved ? <FaBookmark className="text-green-400"/> : <FaRegBookmark />} {isSaved ? "Saved" : "Save"}
                </button>

                {/* Save to Custom Playlist */}
                <button onClick={() => setShowPlaylistModal(true)} className="bg-[#222] hover:bg-[#333] p-3 rounded-full transition">
                    <MdPlaylistAdd size={20} />
                </button>
            </div>
         </div>

         <div className="bg-[#222] p-3 rounded-xl mt-4 text-sm whitespace-pre-line">
            <p className="font-bold mb-1">{video.views} views • {new Date(video.uploadDate).toLocaleDateString()}</p>
            {video.description}
         </div>

         <div className="mt-6">
            <Comments videoId={videoId} />
         </div>
      </div>

      {/* Right: Recommendations */}
      <div className="w-full lg:w-[30%]">
        <h3 className="font-bold mb-4">Up Next</h3>
        <div className="flex flex-col gap-3">
            {recommendations.map(vid => (
                <div key={vid.id} onClick={() => navigate(`/watch-video/${vid.id}`)} className="flex gap-2 cursor-pointer group hover:bg-[#1f1f1f] p-2 rounded transition">
                    <div className="relative w-40 h-24 bg-gray-800 rounded-lg overflow-hidden">
                        <img src={getFullUrl(vid.thumbnailUrl)} className="w-full h-full object-cover" />
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-bold line-clamp-2">{vid.title}</h4>
                        <p className="text-xs text-gray-400 mt-1">{vid.channel?.name}</p>
                    </div>
                </div>
            ))}
        </div>
      </div>

      {showPlaylistModal && (
        <PlaylistModal userId={userData.id} videoId={videoId} onClose={() => setShowPlaylistModal(false)} />
      )}
    </div>
  );
};

export default WatchVideoPage;