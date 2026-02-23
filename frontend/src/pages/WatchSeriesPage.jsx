import React, { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux"; 
import {
  FaPlay, FaList, FaThumbsUp, FaRegThumbsUp, FaShare, FaCheck
} from "react-icons/fa";
import { serverUrl } from "../App"; 
import axios from "axios";

const WatchSeriesPage = () => {
  const { videoId } = useParams(); 
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const [currentSeries, setCurrentSeries] = useState(null);
  const [seasons, setSeasons] = useState([]);
  const [episodes, setEpisodes] = useState([]);
  
  const [activeSeasonId, setActiveSeasonId] = useState(null);
  const [activeEpisode, setActiveEpisode] = useState(null);
  const [loading, setLoading] = useState(true);

  // Interaction State
  const [likes, setLikes] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [copied, setCopied] = useState(false); 

  const videoRef = useRef(null);

  useEffect(() => {
    const fetchSeriesData = async () => {
      try {
        setLoading(true);
        const seriesRes = await axios.get(`${serverUrl}/api/series/all`); 
        const mySeries = seriesRes.data.find(s => s.id == videoId);
        setCurrentSeries(mySeries);

        if (mySeries) {
            setLikes(mySeries.likes || []);
            if (userData && mySeries.likes?.includes(userData.id)) setIsLiked(true);

            if (userData && mySeries.user) {
                checkSubscription(mySeries.user.id);
            }

            const seasonsRes = await axios.get(`${serverUrl}/api/series/${mySeries.id}/seasons`);
            setSeasons(seasonsRes.data);

            if (seasonsRes.data.length > 0) {
                const firstSeason = seasonsRes.data[0];
                handleSeasonClick(firstSeason.id); 
            }
        }
        setLoading(false);
      } catch (err) { console.error(err); setLoading(false); }
    };
    fetchSeriesData();
  }, [videoId, userData]);

  const handleSeasonClick = async (seasonId) => {
    try {
        const epRes = await axios.get(`${serverUrl}/api/series/season/${seasonId}/episodes`);
        setEpisodes(epRes.data);
        setActiveSeasonId(seasonId);
        if (epRes.data.length > 0 && !activeEpisode) setActiveEpisode(epRes.data[0]);
    } catch (err) { console.error(err); }
  };

  const checkSubscription = async (channelId) => {
      try {
        const res = await axios.post(`${serverUrl}/api/user/check-status`, {
            userId: userData.id,
            channelId: channelId
        });
        setIsSubscribed(res.data.isSubscribed);
      } catch (e) { }
  };

  const handleLike = async () => {
      if (!userData) return alert("Please login to like");
      try {
          if (isLiked) {
              setLikes(likes.filter(id => id !== userData.id));
              setIsLiked(false);
          } else {
              setLikes([...likes, userData.id]);
              setIsLiked(true);
          }
          await axios.post(`${serverUrl}/api/series/like/${currentSeries.id}?userId=${userData.id}`);
      } catch (e) { alert("Error liking series"); }
  };

  const handleSubscribe = async () => {
      if (!userData) return alert("Please login to subscribe");
      try {
          setIsSubscribed(!isSubscribed);
          await axios.post(`${serverUrl}/api/user/subscribe`, {
              userId: userData.id,
              channelId: currentSeries.user.id
          });
      } catch (e) { alert("Error subscribing"); }
  };

 
  const handleShare = () => {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
  };

  const getFullUrl = (path) => {
    if (!path) return "";
    return path.startsWith("http") ? path : `${serverUrl}/uploads/${path}`; 
  };

  // ✅ Helper to find correct Avatar
  const getAvatar = () => {
      if (!currentSeries?.user) return "";
      // Prioritize Channel Thumbnail, fall back to User Thumbnail
      return getFullUrl(currentSeries.user.channel?.thumbnailUrl || currentSeries.user.thumbnailUrl);
  };

  return (
    <div className="bg-[#0f0f0f] min-h-full text-white font-roboto flex flex-col w-full">
      <div className="flex-1 p-4 lg:p-6 flex flex-col lg:flex-row gap-6 max-w-[1600px] mx-auto w-full">
         {loading ? <div className="w-full text-center mt-20">Loading...</div> : !currentSeries ? <div className="w-full text-center mt-20">Series Not Found</div> : (
            <>
                <div className="flex-1">
                    <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-2xl border border-gray-800 relative">
                    {activeEpisode ? (
                        <video ref={videoRef} src={getFullUrl(activeEpisode.videoUrl || activeEpisode.video_file_url)} className="w-full h-full object-contain" controls autoPlay />
                    ) : <div className="flex items-center justify-center h-full text-gray-500">Select an Episode</div>}
                    </div>

                    <h1 className="text-2xl font-bold text-white mt-4">{currentSeries.title}</h1>
                    
                    <div className="flex flex-col md:flex-row items-center justify-between mt-3 gap-4 border-b border-gray-800 pb-4">
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            {/* ✅ FIXED AVATAR */}
                            <img 
                                src={getAvatar()} 
                                className="w-10 h-10 rounded-full cursor-pointer object-cover bg-gray-700" 
                                onClick={() => navigate(`/channelpage/${currentSeries.user?.channel?.id || currentSeries.user?.id}`)}
                                onError={(e) => e.target.src="https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                            />
                            <div>
                                <h3 className="font-bold cursor-pointer hover:text-gray-300" 
                                    onClick={() => navigate(`/channelpage/${currentSeries.user?.channel?.id || currentSeries.user?.id}`)}>
                                    {currentSeries.user?.channel?.name || currentSeries.user?.name || "Creator"}
                                </h3>
                                <p className="text-xs text-gray-400">{currentSeries.user?.channel?.subscribersCount || 0} subscribers</p>
                            </div>
                            <button 
                                onClick={handleSubscribe}
                                className={`ml-4 px-4 py-2 rounded-full text-sm font-bold transition ${isSubscribed ? "bg-[#272727] text-gray-300" : "bg-white text-black hover:bg-gray-200"}`}
                            >
                                {isSubscribed ? "Subscribed" : "Subscribe"}
                            </button>
                        </div>

                        <div className="flex items-center gap-2">
                            <button onClick={handleLike} className="flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] px-4 py-2 rounded-full transition">
                                {isLiked ? <FaThumbsUp className="text-white"/> : <FaRegThumbsUp/>}
                                <span className="text-sm font-bold">{likes.length}</span>
                            </button>
                            {/* ✅ FIXED SHARE BUTTON */}
                            <button onClick={handleShare} className="flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] px-4 py-2 rounded-full transition">
                                {copied ? <FaCheck className="text-green-500"/> : <FaShare/>} 
                                <span className="text-sm font-bold">{copied ? "Copied" : "Share"}</span>
                            </button>
                        </div>
                    </div>

                    <div className="mt-4 bg-[#1a1a1a] p-4 rounded-xl border border-gray-800 cursor-pointer hover:bg-[#252525] transition">
                        <p className="text-sm font-bold mb-1">About this Series</p>
                        <p className="text-gray-300 text-sm whitespace-pre-wrap">{currentSeries.description}</p>
                    </div>
                </div>

                <div className="w-full lg:w-[400px] bg-[#1a1a1a] rounded-xl p-4 h-fit border border-gray-800 flex flex-col max-h-[85vh]">
                    <div className="flex items-center gap-2 mb-4 text-orange-500 border-b border-gray-700 pb-2">
                        <FaList /> <h2 className="font-bold text-lg">Seasons & Episodes</h2>
                    </div>
                    <div className="flex gap-2 overflow-x-auto pb-4 mb-2 scrollbar-hide">
                        {seasons.map(s => (
                            <button key={s.id} onClick={() => handleSeasonClick(s.id)} className={`px-4 py-2 rounded-full whitespace-nowrap text-xs font-bold transition ${activeSeasonId === s.id ? "bg-orange-600 text-white" : "bg-[#2a2a2a] text-gray-300"}`}>
                                {s.name || `Season ${s.season_number}`}
                            </button>
                        ))}
                    </div>
                    <div className="flex flex-col gap-2 overflow-y-auto pr-1 custom-scrollbar flex-1">
                        {episodes.map(ep => (
                            <div key={ep.id} onClick={() => setActiveEpisode(ep)} className={`flex gap-3 p-3 rounded-lg cursor-pointer transition ${activeEpisode?.id === ep.id ? "bg-[#2a2a2a] border border-orange-500/50" : "hover:bg-[#2a2a2a]"}`}>
                                <div className="flex items-center justify-center w-8 h-8 rounded-full bg-black/50 text-gray-500 font-bold text-xs shrink-0">
                                    {activeEpisode?.id === ep.id ? <FaPlay size={10} className="text-orange-500"/> : (ep.episode_number || "#")}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <h4 className={`text-sm font-medium leading-tight mb-1 truncate ${activeEpisode?.id === ep.id ? "text-orange-400" : "text-gray-200"}`}>{ep.title}</h4>
                                    <span className="text-[10px] text-gray-500 bg-black/30 px-1.5 py-0.5 rounded">Video</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </>
         )}
      </div>
    </div>
  );
};
export default WatchSeriesPage;