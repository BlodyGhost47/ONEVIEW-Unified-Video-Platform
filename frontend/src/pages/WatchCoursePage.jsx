import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaPlay, FaBookOpen, FaChevronDown, FaChevronUp, FaThumbsUp, FaRegThumbsUp, FaShare, FaCheck } from "react-icons/fa";
import { serverUrl } from "../App";
import axios from "axios";

const WatchCoursePage = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [activeLesson, setActiveLesson] = useState(null);
  const [loading, setLoading] = useState(true);

  // Interaction
  const [likes, setLikes] = useState([]);
  const [isLiked, setIsLiked] = useState(false);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [copied, setCopied] = useState(false); 

  const videoRef = useRef(null);

  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        setLoading(true);
        const allCoursesRes = await axios.get(`${serverUrl}/api/courses/all`);
        const foundCourse = allCoursesRes.data.find(c => c.id == courseId);
        setCourse(foundCourse);

        if (foundCourse) {
            setLikes(foundCourse.likes || []);
            if (userData && foundCourse.likes?.includes(userData.id)) setIsLiked(true);

            if (userData && foundCourse.creator) {
                checkSubscription(foundCourse.creator.id);
            }

            const modulesRes = await axios.get(`${serverUrl}/api/courses/${courseId}/modules`);
            setModules(modulesRes.data);
            if (modulesRes.data.length > 0) handleModuleClick(modulesRes.data[0].id);
        }
        setLoading(false);
      } catch (err) { console.error(err); setLoading(false); }
    };
    if(courseId) fetchCourseData();
  }, [courseId, userData]);

  const handleModuleClick = async (moduleId) => {
      if (activeModuleId === moduleId) { setActiveModuleId(null); return; }
      setActiveModuleId(moduleId);
      const mod = modules.find(m => m.id === moduleId);
      if (mod && (!mod.lessons || mod.lessons.length === 0)) {
          try {
              const res = await axios.get(`${serverUrl}/api/courses/module/${moduleId}/lessons`);
              setModules(prev => prev.map(m => m.id === moduleId ? { ...m, lessons: res.data } : m));
              if (!activeLesson && res.data.length > 0) setActiveLesson(res.data[0]);
          } catch (e) { console.error(e); }
      }
  };

  const checkSubscription = async (channelId) => {
      try {
        const res = await axios.post(`${serverUrl}/api/user/check-status`, { userId: userData.id, channelId: channelId });
        setIsSubscribed(res.data.isSubscribed);
      } catch (e) { }
  };

  const handleLike = async () => {
      if (!userData) return alert("Please login to like");
      try {
          if (isLiked) { setLikes(likes.filter(id => id !== userData.id)); setIsLiked(false); } 
          else { setLikes([...likes, userData.id]); setIsLiked(true); }
          await axios.post(`${serverUrl}/api/courses/like/${course.id}?userId=${userData.id}`);
      } catch (e) { alert("Error liking course"); }
  };

  const handleSubscribe = async () => {
      if (!userData) return alert("Please login to subscribe");
      try {
          setIsSubscribed(!isSubscribed);
          await axios.post(`${serverUrl}/api/user/subscribe`, { userId: userData.id, channelId: course.creator.id });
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

  // Helper to find correct Avatar
  const getAvatar = () => {
      if (!course?.creator) return "";
      // Prioritize Channel Thumbnail, fall back to User Thumbnail
      return getFullUrl(course.creator.channel?.thumbnailUrl || course.creator.thumbnailUrl);
  };

  return (
    <div className="bg-[#0f0f0f] min-h-full text-white font-roboto flex flex-col w-full">
      <div className="flex-1 flex flex-col lg:flex-row p-4 lg:p-6 gap-6 max-w-[1600px] mx-auto w-full">
        {loading ? <div className="w-full text-center mt-20">Loading...</div> : !course ? <div className="w-full text-center mt-20">Course Not Found</div> : (
            <>
                <div className="flex-1">
                    <div className="w-full aspect-video bg-black rounded-xl overflow-hidden shadow-2xl border border-gray-800 relative">
                        {activeLesson ? <video ref={videoRef} src={getFullUrl(activeLesson.videoUrl)} controls className="w-full h-full" autoPlay/> 
                        : <div className="flex items-center justify-center h-full text-gray-500"><FaBookOpen size={40} className="mb-4 opacity-50"/><p>Select a lesson</p></div>}
                    </div>

                    <h1 className="text-2xl font-bold text-white mt-4">{course.title}</h1>

                    <div className="flex flex-col md:flex-row items-center justify-between mt-3 gap-4 border-b border-gray-800 pb-4">
                        <div className="flex items-center gap-3 w-full md:w-auto">
                            {/* ✅ FIXED AVATAR */}
                            <img src={getAvatar()} className="w-10 h-10 rounded-full cursor-pointer object-cover bg-gray-700" 
                                onClick={() => navigate(`/channelpage/${course.creator?.channel?.id || course.creator?.id}`)}
                                onError={(e) => e.target.src="https://cdn-icons-png.flaticon.com/512/149/149071.png"}/>
                            <div>
                                <h3 className="font-bold cursor-pointer hover:text-gray-300" onClick={() => navigate(`/channelpage/${course.creator?.channel?.id || course.creator?.id}`)}>
                                    {course.creator?.channel?.name || course.creator?.name || "Instructor"}
                                </h3>
                                <p className="text-xs text-gray-400">{course.creator?.channel?.subscribersCount || 0} subscribers</p>
                            </div>
                            <button onClick={handleSubscribe} className={`ml-4 px-4 py-2 rounded-full text-sm font-bold transition ${isSubscribed ? "bg-[#272727] text-gray-300" : "bg-white text-black hover:bg-gray-200"}`}>
                                {isSubscribed ? "Subscribed" : "Subscribe"}
                            </button>
                        </div>
                        <div className="flex items-center gap-2">
                            <button onClick={handleLike} className="flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] px-4 py-2 rounded-full transition">
                                {isLiked ? <FaThumbsUp className="text-white"/> : <FaRegThumbsUp/>} <span className="text-sm font-bold">{likes.length}</span>
                            </button>
                            {/* ✅ FIXED SHARE BUTTON */}
                            <button onClick={handleShare} className="flex items-center gap-2 bg-[#272727] hover:bg-[#3f3f3f] px-4 py-2 rounded-full transition">
                                {copied ? <FaCheck className="text-green-500"/> : <FaShare/>} 
                                <span className="text-sm font-bold">{copied ? "Copied" : "Share"}</span>
                            </button>
                        </div>
                    </div>

                    <div className="mt-6"><p className="text-gray-400 mt-4 leading-relaxed whitespace-pre-wrap">{course.description}</p></div>
                </div>

                <div className="w-full lg:w-[400px] bg-[#1a1a1a] rounded-xl overflow-hidden border border-gray-800 flex flex-col h-fit lg:max-h-[80vh] sticky lg:top-4">
                    <div className="p-4 border-b border-gray-700 bg-[#252525]"><h2 className="font-bold text-lg flex items-center gap-2">Course Content</h2></div>
                    <div className="overflow-y-auto flex-1 p-2 space-y-2 custom-scrollbar">
                        {modules.map((module) => (
                            <div key={module.id} className="border border-gray-700 rounded-lg overflow-hidden bg-[#0f0f0f]">
                                <button onClick={() => handleModuleClick(module.id)} className="w-full flex items-center justify-between p-4 hover:bg-gray-800 transition">
                                    <span className="font-semibold text-sm text-left">Module {module.moduleNumber}: {module.title}</span>
                                    {activeModuleId === module.id ? <FaChevronUp size={12}/> : <FaChevronDown size={12}/>}
                                </button>
                                {activeModuleId === module.id && (
                                    <div className="bg-[#1a1a1a] border-t border-gray-800">
                                        {module.lessons && module.lessons.length > 0 ? module.lessons.map((lesson) => (
                                            <button key={lesson.id} onClick={() => setActiveLesson(lesson)} className={`w-full flex items-start gap-3 p-3 text-sm transition hover:bg-[#252525] ${activeLesson?.id === lesson.id ? "bg-[#2a2a2a] text-orange-500 border-l-4 border-orange-500" : "text-gray-300"}`}>
                                                <div className="mt-1">{activeLesson?.id === lesson.id ? <FaPlay size={10}/> : <div className="w-2.5 h-2.5 rounded-full border border-gray-500"/>}</div>
                                                <div className="text-left"><p className="font-medium">{lesson.title}</p></div>
                                            </button>
                                        )) : <div className="p-4 text-xs text-gray-500 text-center">No lessons yet</div>}
                                    </div>
                                )}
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
export default WatchCoursePage;