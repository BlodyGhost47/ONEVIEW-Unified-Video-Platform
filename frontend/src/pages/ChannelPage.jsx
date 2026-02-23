import React, { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { ClipLoader } from "react-spinners";
import VideoCard from "../component/VideoCard";
import { FaPen, FaCheckCircle, FaTrash, FaBuilding, FaGraduationCap, FaPlay, FaBook } from "react-icons/fa";
import { MdPlaylistPlay, MdForum } from "react-icons/md";

export default function ChannelPage() {
  const { channelId } = useParams(); 
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  
  const [channel, setChannel] = useState(null);
  const [allContent, setAllContent] = useState([]); 
  const [playlists, setPlaylists] = useState([]);
  

  const [seriesList, setSeriesList] = useState([]);
  const [courseList, setCourseList] = useState([]);
  
  const [loading, setLoading] = useState(true);
  
  // Tabs State
  const [activeTab, setActiveTab] = useState("Videos");

  // Edit Mode State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editName, setEditName] = useState("");
  const [editHandle, setEditHandle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [avatarFile, setAvatarFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);
  const [updating, setUpdating] = useState(false);

  const getFullUrl = (url) => {
    if (!url) return "";
    return url.startsWith("http") ? url : `${serverUrl}/uploads/${url}`;
  };

  useEffect(() => {
    fetchChannelData();
  }, [channelId]);

  const fetchChannelData = async () => {
    try {
      setLoading(true);
      // 1. Get Channel Info
      const res = await axios.get(`${serverUrl}/api/channel/get/${channelId}`);
      setChannel(res.data);
      
      setEditName(res.data.name || "");
      setEditHandle(res.data.handle ? res.data.handle.replace("@", "") : ""); 
      setEditDesc(res.data.description || "");

      // 2. Get Videos
      const vidRes = await axios.get(`${serverUrl}/api/video/channel/${channelId}`);
      setAllContent(vidRes.data);

      if (res.data.user?.id) {
          const userId = res.data.user.id;

          // 3. Get Playlists
          try {
            const plRes = await axios.get(`${serverUrl}/api/playlist/user/${userId}`);
            setPlaylists(plRes.data);
          } catch(e) { console.log("No playlists found"); }

          // 4. Get SERIES (If Studio)
          if (res.data.category === "STUDIO") {
              try {
                  const seriesRes = await axios.get(`${serverUrl}/api/series/user/${userId}`);
                  setSeriesList(seriesRes.data);
              } catch (e) { console.log("No series found"); }
          }

          // 5. Get COURSES (If Institute)
          if (res.data.category === "INSTITUTE") {
              try {
                  const courseRes = await axios.get(`${serverUrl}/api/courses/user/${userId}`);
                  setCourseList(courseRes.data);
              } catch (e) { console.log("No courses found"); }
          }
      }
      
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // --- ACTIONS ---

  const handleUpdateChannel = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
        const formData = new FormData();
        formData.append("name", editName);
        formData.append("description", editDesc);
        if (avatarFile) formData.append("avatar", avatarFile);
        if (bannerFile) formData.append("banner", bannerFile);

        const res = await axios.put(`${serverUrl}/api/channel/${channelId}`, formData, {
            headers: { "Content-Type": "multipart/form-data" }
        });

        setChannel(res.data.channel); 
        setShowEditModal(false);
        setUpdating(false);
    } catch (error) {
        alert("Failed to update channel");
        setUpdating(false);
    }
  };

  const handleDeleteVideo = async (videoId) => {
    if(!window.confirm("Delete this video?")) return;
    try {
        await axios.delete(`${serverUrl}/api/video/${videoId}`);
        setAllContent(allContent.filter(v => v.id !== videoId));
    } catch (err) { alert("Failed to delete video"); }
  };

  const handleDeleteSeries = async (id) => {
    if(!window.confirm("Delete this Series and all its episodes?")) return;
    try {
        await axios.delete(`${serverUrl}/api/series/delete/${id}`);
        setSeriesList(seriesList.filter(s => s.id !== id));
    } catch (err) { alert("Failed to delete series"); }
  };

  const handleDeleteCourse = async (id) => {
    if(!window.confirm("Delete this Course and all its content?")) return;
    try {
        await axios.delete(`${serverUrl}/api/courses/delete/${id}`);
        setCourseList(courseList.filter(c => c.id !== id));
    } catch (err) { alert("Failed to delete course"); }
  };

  const videosOnly = allContent.filter(item => item.type === "video" || !item.type);
  const shortsOnly = allContent.filter(item => item.type === "short");

  if (loading) return <div className="text-white text-center mt-20 text-lg">Loading Channel...</div>;
  if (!channel) return <div className="text-white text-center mt-20 text-lg">Channel Not Found</div>;

  const isOwner = userData && userData.channel?.id === channel.id;
  const safeInitial = (name) => (name && name.length > 0) ? name[0].toUpperCase() : "C";

  // Dynamic Tabs
  let tabs = ["Videos", "OneClips", "Playlists", "Community"];
  if (channel.category === "STUDIO") tabs.splice(1, 0, "Series");
  if (channel.category === "INSTITUTE") tabs.splice(1, 0, "Courses");

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white w-full overflow-x-hidden font-sans">
      
      {/* BANNER */}
      <div className="w-full h-32 md:h-52 bg-gradient-to-r from-gray-800 to-gray-900 relative">
        {channel.bannerUrl && (
            <img src={getFullUrl(channel.bannerUrl)} className="w-full h-full object-cover" onError={(e) => e.target.style.display = 'none'} />
        )}
        {isOwner && (
             <button onClick={() => setShowEditModal(true)} className="absolute top-4 right-4 bg-black/60 p-2 rounded-full hover:bg-black/80 transition text-white">
                <FaPen size={14}/>
             </button>
        )}
      </div>

      {/* HEADER */}
      <div className="px-6 md:px-16 pb-4">
         <div className="flex flex-col md:flex-row items-center md:items-start gap-6 -mt-10 mb-6">
            {/* Avatar */}
            <div className="relative group">
                <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-[#0f0f0f] overflow-hidden bg-black z-10 shadow-lg flex items-center justify-center">
                    {channel.thumbnailUrl ? (
                        <img src={getFullUrl(channel.thumbnailUrl)} className="w-full h-full object-cover" 
                             onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex'; }} />
                    ) : null}
                    <div className={`${channel.thumbnailUrl ? 'hidden' : 'flex'} w-full h-full bg-purple-600 absolute inset-0 items-center justify-center text-5xl font-bold`}>
                        {safeInitial(channel.name)}
                    </div>
                </div>
            </div>

            {/* Info */}
            <div className="flex-1 text-center md:text-left mt-12 md:mt-12">
                <h1 className="text-3xl font-bold flex items-center justify-center md:justify-start gap-2">
                    {channel.name}
                    {channel.verified && <FaCheckCircle className="text-gray-400 text-lg" title="Verified"/>}
                    {channel.category === "STUDIO" && <span className="bg-orange-600 text-[10px] px-2 py-0.5 rounded flex items-center gap-1"><FaBuilding/> Studio</span>}
                    {channel.category === "INSTITUTE" && <span className="bg-green-600 text-[10px] px-2 py-0.5 rounded flex items-center gap-1"><FaGraduationCap/> Institute</span>}
                </h1>
                
                <div className="text-gray-400 text-sm mt-1 flex flex-wrap justify-center md:justify-start gap-2">
                    <span className="font-bold text-gray-200">{channel.handle}</span>
                    <span>•</span><span>{channel.subscribersCount} subscribers</span>
                    <span>•</span><span>{channel.videosCount} videos</span>
                </div>

                <p className="text-gray-400 mt-2 text-sm max-w-3xl line-clamp-2 cursor-pointer hover:text-gray-300 transition" onClick={() => setShowEditModal(true)}>
                    {channel.description || "More about this channel..."}
                </p>

                <div className="mt-4 flex gap-3 justify-center md:justify-start">
                    {isOwner ? (
                        <button onClick={() => setShowEditModal(true)} className="bg-[#272727] hover:bg-[#3f3f3f] px-4 py-2 rounded-full text-sm font-bold transition">Customize channel</button>
                    ) : (
                        <button className="bg-white text-black hover:bg-gray-200 px-6 py-2 rounded-full text-sm font-bold transition">Subscribe</button>
                    )}
                </div>
            </div>
         </div>

         {/* TABS */}
         <div className="border-b border-gray-700 flex gap-6 md:gap-10 text-sm font-medium overflow-x-auto scrollbar-hide">
            {tabs.map((tab) => (
                <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`pb-3 border-b-2 transition uppercase tracking-wide flex-shrink-0
                        ${activeTab === tab ? "border-white text-white" : "border-transparent text-gray-400 hover:text-gray-200"}`}
                >
                    {tab}
                </button>
            ))}
         </div>

         {/* CONTENT GRID */}
         <div className="py-8 min-h-[400px]">
            {activeTab === "Videos" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {videosOnly.length > 0 ? videosOnly.map(video => (
                        <div key={video.id} className="relative group">
                            <VideoCard id={video.id} title={video.title} thumbnail={getFullUrl(video.thumbnailUrl)} channelName={channel.name} channelLogo={getFullUrl(channel.thumbnailUrl)} views={video.views + " views"} type="video"/>
                            {isOwner && (
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteVideo(video.id); }} className="absolute top-2 right-2 bg-black/80 text-red-500 p-2 rounded opacity-0 group-hover:opacity-100 transition z-20"><FaTrash/></button>
                            )}
                        </div>
                    )) : <div className="col-span-full text-center text-gray-500 mt-10">This channel has no videos.</div>}
                </div>
            )}

            {/* ✅ SERIES TAB - FIXED ASPECT RATIO */}
            {activeTab === "Series" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {seriesList.length > 0 ? seriesList.map(s => (
                        <div key={s.id} onClick={() => navigate(`/series/${s.id}`)} className="cursor-pointer group relative">
                             {/* ✅ CHANGED to aspect-video (16:9) */}
                             <div className="aspect-video rounded-xl overflow-hidden bg-gray-800 relative">
                                <img src={getFullUrl(s.thumbnailUrl)} className="w-full h-full object-cover group-hover:scale-105 transition" />
                                <div className="absolute bottom-2 right-2 bg-black/80 text-xs px-2 py-1 rounded flex items-center gap-1"><FaPlay size={10}/> SERIES</div>
                             </div>
                             <h3 className="font-bold mt-2 truncate">{s.title}</h3>
                             <p className="text-xs text-gray-400">View Full Series</p>
                             {isOwner && (
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteSeries(s.id); }} className="absolute top-2 right-2 bg-black/80 text-red-500 p-2 rounded opacity-0 group-hover:opacity-100 transition z-20"><FaTrash/></button>
                             )}
                        </div>
                    )) : <div className="col-span-full text-center text-gray-500 mt-10">No Series found.</div>}
                </div>
            )}

            {/* COURSES TAB */}
            {activeTab === "Courses" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {courseList.length > 0 ? courseList.map(c => (
                        <div key={c.id} onClick={() => navigate(`/watch-course/${c.id}`)} className="cursor-pointer group relative">
                             <div className="aspect-video rounded-xl overflow-hidden bg-gray-800 relative">
                                <img src={getFullUrl(c.thumbnail || c.thumbnail_url)} className="w-full h-full object-cover group-hover:scale-105 transition" />
                                <div className="absolute bottom-2 right-2 bg-green-600/90 text-white text-xs px-2 py-1 rounded flex items-center gap-1"><FaBook size={10}/> COURSE</div>
                             </div>
                             <h3 className="font-bold mt-2 truncate">{c.title}</h3>
                             <p className="text-xs text-gray-400">View Full Course</p>
                             {isOwner && (
                                <button onClick={(e) => { e.stopPropagation(); handleDeleteCourse(c.id); }} className="absolute top-2 right-2 bg-black/80 text-red-500 p-2 rounded opacity-0 group-hover:opacity-100 transition z-20"><FaTrash/></button>
                             )}
                        </div>
                    )) : <div className="col-span-full text-center text-gray-500 mt-10">No Courses found.</div>}
                </div>
            )}

            {activeTab === "OneClips" && (
                 <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                    {shortsOnly.length > 0 ? shortsOnly.map(short => (
                        <div key={short.id} onClick={() => navigate(`/watch-short/${short.id}`)} className="cursor-pointer relative group">
                             <div className="aspect-[9/16] rounded-xl overflow-hidden bg-gray-800">
                                <img src={getFullUrl(short.thumbnailUrl || short.thumbnail)} className="w-full h-full object-cover hover:scale-105 transition" onError={(e) => e.target.src = "https://cdn-icons-png.flaticon.com/512/149/149071.png"}/>
                             </div>
                             <h4 className="font-bold text-sm mt-2 line-clamp-2 leading-tight">{short.title}</h4>
                             <p className="text-xs text-gray-400">{short.views || 0} views</p>
                        </div>
                    )) : <div className="col-span-full text-center text-gray-500 mt-10">No OneClips available.</div>}
                 </div>
            )}

            {activeTab === "Playlists" && (
                 <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                     {playlists.length > 0 ? playlists.map(pl => (
                         <div key={pl.id} className="cursor-pointer group">
                             <div className="aspect-video bg-gray-800 rounded-xl relative flex items-center justify-center overflow-hidden mb-2">
                                <MdPlaylistPlay size={50} className="text-gray-600"/>
                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center opacity-0 group-hover:opacity-100 transition">
                                    <span className="font-bold">PLAY ALL</span>
                                </div>
                             </div>
                             <h3 className="font-bold">{pl.name}</h3>
                         </div>
                     )) : <div className="col-span-full text-center text-gray-500 mt-10">No Playlists created yet.</div>}
                 </div>
            )}

            {activeTab === "Community" && (
                <div className="flex flex-col items-center justify-center text-gray-500 mt-20">
                    <MdForum size={60} className="mb-4 text-gray-700"/>
                    <h2 className="text-xl font-bold">Community Tab is empty</h2>
                    <p>Post updates coming soon.</p>
                </div>
            )}
         </div>
      </div>

      {/* EDIT MODAL */}
      {showEditModal && (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div className="bg-[#1e1e1e] w-full max-w-lg rounded-xl p-6 border border-gray-800 shadow-2xl relative">
                <button onClick={() => setShowEditModal(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white">✕</button>
                <h2 className="text-xl font-bold mb-6">Customize Channel</h2>
                <form onSubmit={handleUpdateChannel} className="flex flex-col gap-4">
                    <div>
                        <label className="text-xs text-gray-400 font-bold ml-1">Name</label>
                        <input type="text" value={editName} onChange={e => setEditName(e.target.value)} className="w-full bg-black border border-gray-700 p-3 rounded-lg outline-none focus:border-blue-500 text-white" />
                    </div>
                    <div>
                        <label className="text-xs text-gray-400 font-bold ml-1">Handle</label>
                        <div className="flex items-center bg-black border border-gray-700 rounded-lg overflow-hidden">
                            <span className="pl-3 text-gray-500">@</span>
                            <input type="text" value={editHandle} onChange={e => setEditHandle(e.target.value.replace(/[^a-zA-Z0-9_.]/g, ""))} className="w-full bg-transparent p-3 outline-none text-gray-500 cursor-not-allowed" disabled />
                        </div>
                    </div>
                    <div>
                        <label className="text-xs text-gray-400 font-bold ml-1">Description</label>
                        <textarea value={editDesc} onChange={e => setEditDesc(e.target.value)} className="w-full h-24 bg-black border border-gray-700 p-3 rounded-lg outline-none focus:border-blue-500 text-white resize-none" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-gray-400 font-bold mb-2 block">Profile Picture</label>
                            <label className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-gray-800 transition">
                                <span className="text-xs text-gray-400">{avatarFile ? avatarFile.name : "Select Image"}</span>
                                <input type="file" accept="image/*" onChange={e => setAvatarFile(e.target.files[0])} className="hidden" />
                            </label>
                        </div>
                        <div>
                            <label className="text-xs text-gray-400 font-bold mb-2 block">Banner Image</label>
                            <label className="flex flex-col items-center justify-center h-24 border-2 border-dashed border-gray-700 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-gray-800 transition">
                                <span className="text-xs text-gray-400">{bannerFile ? bannerFile.name : "Select Image"}</span>
                                <input type="file" accept="image/*" onChange={e => setBannerFile(e.target.files[0])} className="hidden" />
                            </label>
                        </div>
                    </div>
                    <button disabled={updating} className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg mt-2 transition disabled:opacity-50">
                        {updating ? <ClipLoader size={20} color="white"/> : "Save Changes"}
                    </button>
                </form>
            </div>
        </div>
      )}
    </div>
  );
}