import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../App';
import { ClipLoader } from 'react-spinners';
import VideoCard from './VideoCard';
import { FaBook, FaPlay } from 'react-icons/fa';

function SearchResults() {
  const { query } = useParams(); 
  const navigate = useNavigate();
  
  const [videos, setVideos] = useState([]);
  const [series, setSeries] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResults = async () => {
      try {
        setLoading(true);
        
        const res = await axios.get(`${serverUrl}/api/search/${query}`);
        
        setVideos(res.data.videos || []);
        setSeries(res.data.series || []);
        setCourses(res.data.courses || []);
        
        setLoading(false);
      } catch (error) {
        console.error("Search failed", error);
        setLoading(false);
      }
    };

    if(query) fetchResults();
  }, [query]);

  const getFullUrl = (url) => url?.startsWith("http") ? url : `${serverUrl}/uploads/${url}`;

  if (loading) return <div className="text-white text-center mt-20"><ClipLoader color="white" size={30}/></div>;

  return (
    <div className="w-full flex flex-col gap-4 max-w-[1600px] mx-auto mt-4 p-4 min-h-screen text-white">
      <h2 className="text-xl font-bold mb-4">Results for "{query}"</h2>

      {/* 1. COURSES SECTION */}
      {courses.length > 0 && (
        <div className="mb-8 border-b border-gray-800 pb-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-green-500"><FaBook/> Courses</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {courses.map(c => (
                    <div key={c.id} onClick={() => navigate(`/watch-course/${c.id}`)} className="cursor-pointer group relative">
                        <div className="aspect-video rounded-xl overflow-hidden bg-gray-800 relative">
                            <img src={getFullUrl(c.thumbnail || c.thumbnail_url)} className="w-full h-full object-cover group-hover:scale-105 transition" />
                            <div className="absolute bottom-2 right-2 bg-green-600/90 text-white text-xs px-2 py-1 rounded">COURSE</div>
                        </div>
                        <h3 className="font-bold mt-2 truncate text-sm">{c.title}</h3>
                        <p className="text-xs text-gray-400">By {c.creator?.name || "Instructor"}</p>
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* 2. SERIES SECTION */}
      {series.length > 0 && (
        <div className="mb-8 border-b border-gray-800 pb-6">
            <h3 className="text-lg font-bold mb-4 flex items-center gap-2 text-orange-500"><FaPlay/> TV/Web Shows</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {series.map(s => (
                    <div key={s.id} onClick={() => navigate(`/series/${s.id}`)} className="cursor-pointer group relative">
                        <div className="aspect-video rounded-xl overflow-hidden bg-gray-800 relative">
                            <img src={getFullUrl(s.thumbnailUrl)} className="w-full h-full object-cover group-hover:scale-105 transition" />
                            <div className="absolute bottom-2 right-2 bg-orange-600/90 text-white text-xs px-2 py-1 rounded">SERIES</div>
                        </div>
                        <h3 className="font-bold mt-2 truncate text-sm">{s.title}</h3>
                        <p className="text-xs text-gray-400">By {s.user?.name || "Creator"}</p>
                    </div>
                ))}
            </div>
        </div>
      )}

      {/* 3. VIDEOS SECTION */}
      <h3 className="text-lg font-bold mb-4">Videos</h3>
      {videos.length === 0 && courses.length === 0 && series.length === 0 && (
          <div className="text-gray-500 text-center mt-10">No results found.</div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {videos.map((video) => (
             <VideoCard key={video.id} id={video.id} title={video.title} thumbnail={getFullUrl(video.thumbnailUrl)} 
                        channelName={video.channel?.name || "User"} channelLogo={getFullUrl(video.channel?.thumbnailUrl)} 
                        views={video.views + " views"} type={video.type}/>
          ))}
      </div>
    </div>
  );
}

export default SearchResults;