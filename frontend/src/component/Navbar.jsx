import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { FaBars, FaSearch, FaUserCircle } from "react-icons/fa"; 
import { IoIosAddCircle } from "react-icons/io";
import logo from "../assets/playtube1.png"; 
import Profile from "./Profile";

const SEARCH_CATEGORIES = [
  "All",
  "General",
  "Gaming",
  "Technology",
  "Music",
  "Education",
  "Movies",
  "TV Shows",
  "News",
  "Trending",
  "Travel",
  "Fashion",
  "Cooking",
  "Sports",
  "Pets",
  "Art",
  "Comedy",
  "Vlogs"
];

const Navbar = ({ toggleSidebar }) => {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [searchCategory, setSearchCategory] = useState("All");
  const [openProfile, setOpenProfile] = useState(false);

  const handleSearch = () => {
    if (searchQuery.trim().length > 0) {
      // Navigate to search page, passing the category in the 'state'
      navigate(`/search/${searchQuery}`, { state: { category: searchCategory } });
    }
  };

  return (
    <div className="flex justify-between items-center px-4 h-14 bg-[#0f0f0f] sticky top-0 z-50 border-b border-[#303030]">
      {/* --- LEFT: Logo & Toggle --- */}
      <div className="flex items-center gap-4">
        <button 
            onClick={toggleSidebar} 
            className="p-2 hover:bg-[#272727] rounded-full transition cursor-pointer"
        >
          <FaBars className="text-white text-xl" />
        </button>
        
        <div className="flex items-center gap-1 cursor-pointer" onClick={() => navigate("/")}>
           <img src={logo} alt="Logo" className="h-6 object-contain" onError={(e) => e.target.style.display='none'} />
           <span className="text-white font-bold text-xl tracking-tighter">OneView</span>
        </div>
      </div>

      {/* --- CENTER: Search Bar with Category Dropdown --- */}
      <div className="hidden md:flex items-center flex-1 max-w-[700px] ml-10">
        <div className="flex w-full h-10">
            
            {/* Category Dropdown */}
            <select
                value={searchCategory}
                onChange={(e) => setSearchCategory(e.target.value)}
                className="bg-[#121212] text-gray-300 border border-[#303030] border-r-0 rounded-l-full px-3 text-sm outline-none cursor-pointer hover:text-white focus:bg-[#1a1a1a] transition"
                style={{ maxWidth: "130px" }}
            >
                {SEARCH_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                ))}
            </select>

            {/* Input Field */}
            <input 
                type="text" 
                placeholder="Search" 
                className="w-full bg-[#121212] border border-[#303030] text-white px-4 outline-none focus:border-blue-500 placeholder-gray-500"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            />
            
            {/* Search Button */}
            <button 
                onClick={handleSearch}
                className="bg-[#222222] border border-l-0 border-[#303030] px-5 rounded-r-full hover:bg-[#303030] cursor-pointer flex items-center justify-center"
            >
                <FaSearch className="text-gray-400" />
            </button>
        </div>
      </div>

      {/* --- RIGHT: Create & Profile --- */}
      <div className="flex items-center gap-3 sm:gap-5">
        
        {/* Create Button */}
        <button 
            onClick={() => navigate("/create")} 
            className="hidden sm:flex items-center gap-2 bg-[#222222] hover:bg-[#303030] px-3 py-1.5 rounded-full transition cursor-pointer"
        >
             <IoIosAddCircle className="text-2xl text-white"/>
             <span className="text-sm font-medium">Create</span>
        </button>
        
        {userData ? (
            <div className="relative">
                <div 
                    onClick={() => setOpenProfile(!openProfile)} 
                    className="cursor-pointer w-8 h-8 rounded-full overflow-hidden border border-gray-700"
                >
                    {userData.avatar ? (
                        <img src={userData.avatar} className="w-full h-full object-cover" alt="user" />
                    ) : (
                        <div className="w-full h-full bg-purple-600 flex items-center justify-center font-bold text-sm">
                            {userData.username ? userData.username[0].toUpperCase() : "U"}
                        </div>
                    )}
                </div>
                {openProfile && <Profile setOpen={setOpenProfile} />}
            </div>
        ) : (
            <button 
                onClick={() => navigate("/signin")} 
                className="flex items-center gap-2 border border-[#303030] px-3 py-1.5 rounded-full text-blue-400 font-medium hover:bg-blue-400/10 transition"
            >
                <FaUserCircle /> Sign in
            </button>
        )}
      </div>
    </div>
  );
};

export default Navbar;