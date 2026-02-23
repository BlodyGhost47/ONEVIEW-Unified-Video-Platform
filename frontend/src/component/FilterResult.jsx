import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { serverUrl } from '../App';
import { ClipLoader } from 'react-spinners';
import { FaBook, FaPlay } from 'react-icons/fa';
import VideoCard from './VideoCard';

function FilterResults() {
  const { category } = useParams(); 
  const navigate = useNavigate();
  
  const [videos, setVideos] = useState([]);
  const [series, setSeries] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFilteredContent = async () => {
      try {
        setLoading(true);
        
        const res = await axios.get(`${serverUrl}/api/search/filter/${category}`);
        
        setVideos(res.data.videos || []);
        setSeries(res.data.series || []);
        setCourses(res.data.courses || []);
        
        setLoading(false);
      } catch (error) {
        console.error("Filter failed", error);
        setLoading(false);
      }
    };

    if(category) fetchFilteredContent();
  }, [category]);

  const getFullUrl = (url) => url?.startsWith("http") ? url : `${serverUrl}/uploads/${url}`;

  if (loading) return <div className="text-white text-center mt-20"><ClipLoader color="white" size={30}/></div>;

  return (
    <div className="w-full min-h-screen text-white p-6 max-w-[1600px] mx-auto">
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
          <span className="text-blue-500">#</span> {category}
      </h2>

      {/* 1. COURSES (Only shows if category matches logic in backend) */}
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

      {/* 2. SERIES (Only shows if category is TV/Web Shows) */}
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

      {/* 3. VIDEOS */}
      {videos.length === 0 && courses.length === 0 && series.length === 0 ? (
          <div className="text-center text-gray-500 mt-20">
              <h3 className="text-xl font-bold">No content found in {category}</h3>
          </div>
      ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {videos.map((video) => (
                <VideoCard key={video.id} id={video.id} title={video.title} thumbnail={getFullUrl(video.thumbnailUrl)} 
                        channelName={video.channel?.name || "User"} channelLogo={getFullUrl(video.channel?.thumbnailUrl)} 
                        views={video.views + " views"} type={video.type}/>
            ))}
          </div>
      )}
    </div>
  );
}

export default FilterResults;