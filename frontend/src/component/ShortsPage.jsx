import React, { useEffect, useState } from "react";
import ShortsCard from "./ShortsCard";
import { SiYoutubeshorts } from "react-icons/si";
import axios from "axios";
import { ClipLoader } from "react-spinners";
import { serverUrl } from "../App"; 

const ShortsPage = () => {
  const [latestShorts, setLatestShorts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchShorts = async () => {
      try {
        setLoading(true);
       
        const res = await axios.get(`${serverUrl}/api/shorts/all`);
        setLatestShorts(res.data.slice(0, 10));
        setLoading(false);
      } catch (err) {
        console.error("Error fetching shorts for homepage:", err);
        setLoading(false);
      }
    };
    fetchShorts();
  }, []);

  return (
    <div className="px-6 py-4">
      <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
        <SiYoutubeshorts className="w-6 h-6 text-red-600" />
        OneClips
      </h2>

      <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
        {loading ? (
           <div className="text-white text-sm">Loading OneClips...</div>
        ) : latestShorts.length > 0 ? (
          latestShorts.map((short) => (
            <ShortsCard
              key={short.id} 
              id={short.id}
              shortUrl={short.shortUrl} 
              title={short.title}
              channelName={"OneClips Creator"}
              views={1200}
              avatar={null}
            />
          ))
        ) : (
          <div className="text-gray-500 text-sm">No OneClips available.</div>
        )}
      </div>
    </div>
  );
};

export default ShortsPage;