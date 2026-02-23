import React, { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux"; 
import axios from "axios";
import { serverUrl } from "../App";
import { ClipLoader } from "react-spinners";
import { 
  FaPlay, FaThumbsUp, FaRegThumbsUp, FaComment, FaShare, FaArrowDown, FaArrowUp 
} from "react-icons/fa";

const WatchShortPage = () => {
  const { shortId } = useParams();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user); 
  
  // Data State
  const [currentShort, setCurrentShort] = useState(null);
  const [allShorts, setAllShorts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Interaction State
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [isSubscribed, setIsSubscribed] = useState(false);

  // Player State
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef(null);
  const isScrolling = useRef(false);

  const getFullUrl = (url) => {
    if (!url) return "";
    if (url.startsWith("http")) return url;
    return `${serverUrl}/uploads/${url}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const allRes = await axios.get(`${serverUrl}/api/shorts/all`);
        const shortsData = Array.isArray(allRes.data) ? allRes.data : [];
        setAllShorts(shortsData);

        let activeShort = null;
        if (shortId) {
            activeShort = shortsData.find(s => s.id === parseInt(shortId));
        } 
        
        if (!activeShort && shortsData.length > 0) {
            activeShort = shortsData[0];
            navigate(`/watch-short/${shortsData[0].id}`, { replace: true });
        }

        if (activeShort) {
            setCurrentShort(activeShort);
            setLikeCount(activeShort.likes?.length || 0);
            
            // ✅ CHECK STATUS (Like/Subscribe)
            if (userData && activeShort.channel) {
                try {
                    const statusRes = await axios.post(`${serverUrl}/api/user/check-status`, {
                        userId: userData.id,
                        videoId: activeShort.id, 
                        channelId: activeShort.channel.id
                    });
                    setIsLiked(statusRes.data.isLiked);
                    setIsSubscribed(statusRes.data.isSubscribed);
                } catch (e) { console.error("Status check failed", e); }
            }
        }

      } catch (err) {
        console.error("Error loading shorts:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [shortId, userData]); // Re-run when shortId changes

  // --- ACTIONS ---

  const handleLike = async () => {
    if (!userData) return alert("Please login to like!");
    try {
        // Optimistic UI update
        setIsLiked(!isLiked);
        setLikeCount(prev => isLiked ? prev - 1 : prev + 1);

        await axios.post(`${serverUrl}/api/user/like`, { 
            userId: userData.id, 
            videoId: currentShort.id 
        });
    } catch (e) { 
        console.error("Like error", e);
        // Revert on error
        setIsLiked(!isLiked);
        setLikeCount(prev => isLiked ? prev - 1 : prev + 1);
    }
  };

  const handleSubscribe = async () => {
    if (!userData) return alert("Please login to subscribe!");
    try {
        setIsSubscribed(!isSubscribed);
        await axios.post(`${serverUrl}/api/user/subscribe`, { 
            userId: userData.id, 
            channelId: currentShort.channel.id 
        });
    } catch (e) { console.error("Subscribe error", e); }
  };

  const handleShare = () => {
      navigator.clipboard.writeText(window.location.href);
      alert("Link copied to clipboard!");
  };

  // --- NAVIGATION ---
  const handleNext = () => {
      if (!currentShort || allShorts.length === 0) return;
      const currentIndex = allShorts.findIndex(s => s.id === currentShort.id);
      if (currentIndex < allShorts.length - 1) {
          navigate(`/watch-short/${allShorts[currentIndex + 1].id}`);
      }
  };

  const handlePrev = () => {
      if (!currentShort || allShorts.length === 0) return;
      const currentIndex = allShorts.findIndex(s => s.id === currentShort.id);
      if (currentIndex > 0) {
          navigate(`/watch-short/${allShorts[currentIndex - 1].id}`);
      }
  };

  const handleWheel = (e) => {
      if (isScrolling.current) return;
      if (e.deltaY > 0) handleNext();
      else if (e.deltaY < 0) handlePrev();
      isScrolling.current = true;
      setTimeout(() => isScrolling.current = false, 800);
  };

  const togglePlay = () => {
      if (videoRef.current) {
          if (isPlaying) videoRef.current.pause();
          else videoRef.current.play();
          setIsPlaying(!isPlaying);
      }
  };

  if (loading) return <div className="flex justify-center items-center h-screen bg-[#0f0f0f]"><ClipLoader color="red" size={50} /></div>;
  if (!currentShort) return <div className="text-white text-center mt-20">No Shorts Found</div>;

  return (
    <div className="h-full w-full flex justify-center bg-[#0f0f0f] py-4 outline-none" onWheel={handleWheel}>
       <div className="relative flex h-full max-h-[85vh] w-full max-w-4xl gap-4">
          
          {/* VIDEO */}
          <div className="relative h-full aspect-[9/16] bg-black rounded-xl overflow-hidden border border-gray-800 shadow-2xl mx-auto md:mx-0">
              <video 
                 ref={videoRef}
                 src={getFullUrl(currentShort.shortUrl || currentShort.videoUrl)}
                 className="w-full h-full object-cover"
                 autoPlay loop onClick={togglePlay}
              />
              {!isPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
                      <FaPlay className="text-white text-5xl opacity-80" />
                  </div>
              )}

              {/* OVERLAY */}
              <div className="absolute bottom-0 left-0 w-full p-4 bg-gradient-to-t from-black via-black/60 to-transparent">
                 <div className="flex items-center gap-2 mb-2">
                    <img 
                        src={getFullUrl(currentShort.channel?.thumbnailUrl)} 
                        className="w-10 h-10 rounded-full border border-white cursor-pointer"
                        onClick={() => navigate(`/channelpage/${currentShort.channel?.id}`)}
                        onError={(e) => e.target.src="https://cdn-icons-png.flaticon.com/512/149/149071.png"}
                    />
                    <span className="text-white font-bold text-sm tracking-wide cursor-pointer hover:underline"
                          onClick={() => navigate(`/channelpage/${currentShort.channel?.id}`)}>
                        @{currentShort.channel?.handle || currentShort.channel?.name}
                    </span>
                    
                    {/* ✅ WORKING SUBSCRIBE BUTTON */}
                    <button 
                        onClick={handleSubscribe}
                        className={`text-xs font-bold px-3 py-1.5 rounded-full ml-2 transition
                            ${isSubscribed ? "bg-gray-700 text-white" : "bg-white text-black hover:bg-gray-200"}`}
                    >
                        {isSubscribed ? "Subscribed" : "Subscribe"}
                    </button>
                 </div>
                 <p className="text-white text-sm line-clamp-2">{currentShort.title}</p>
              </div>
          </div>

          {/* RIGHT BUTTONS */}
          <div className="hidden md:flex flex-col justify-end gap-6 pb-20">
              <div className="flex flex-col gap-2 mb-4">
                  <button onClick={handlePrev} className="bg-[#222] p-3 rounded-full hover:bg-[#333] transition"><FaArrowUp className="text-white" /></button>
                  <button onClick={handleNext} className="bg-[#222] p-3 rounded-full hover:bg-[#333] transition"><FaArrowDown className="text-white" /></button>
              </div>

              {/* ✅ WORKING LIKE BUTTON */}
              <button onClick={handleLike} className="flex flex-col items-center gap-1 group">
                 <div className={`p-3 rounded-full transition ${isLiked ? "bg-white" : "bg-[#2a2a2a] group-hover:bg-[#3a3a3a]"}`}>
                     {isLiked ? <FaThumbsUp className="text-blue-600 text-xl"/> : <FaRegThumbsUp className="text-white text-xl" />}
                 </div>
                 <span className="text-xs font-bold text-gray-300">{likeCount}</span>
              </button>

              <button className="flex flex-col items-center gap-1 group">
                 <div className="bg-[#2a2a2a] p-3 rounded-full group-hover:bg-[#3a3a3a] transition">
                     <FaComment className="text-white text-xl" />
                 </div>
                 <span className="text-xs font-bold text-gray-300">Reply</span>
              </button>

              {/* ✅ WORKING SHARE BUTTON */}
              <button onClick={handleShare} className="flex flex-col items-center gap-1 group">
                 <div className="bg-[#2a2a2a] p-3 rounded-full group-hover:bg-[#3a3a3a] transition">
                     <FaShare className="text-white text-xl" />
                 </div>
                 <span className="text-xs font-bold text-gray-300">Share</span>
              </button>
          </div>
       </div>
    </div>
  );
};

export default WatchShortPage;