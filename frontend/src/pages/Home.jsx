import React from "react";
import { useSelector } from "react-redux";
import AllVideosPage from "../component/AllVideosPage"; //
import ShortsPage from "../component/ShortsPage"; //
import RecommendationContent from "./RecommendationContent"; //

function Home() {
  const { userData } = useSelector((state) => state.user);

  return (
    <div className="w-full min-h-screen bg-[#0f0f0f] text-white p-4 md:p-6 pb-20">
      
      {/* 1. RECOMMENDATIONS (Only show if user is logged in) */}
      {userData && (
          <div className="mb-8 animate-fade-in">
              <RecommendationContent />
          </div>
      )}

      {/* 2. MAIN VIDEO GRID */}
      <div className="min-h-[300px]">
         <AllVideosPage />
      </div>

      {/* 3. SHORTS / ONECLIPS SECTION */}
      <div className="mt-12 border-t border-gray-800 pt-8">
         <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
             <span className="text-red-500">OneClips</span>
         </h2>
         <ShortsPage />
      </div>

    </div>
  );
}

export default Home;