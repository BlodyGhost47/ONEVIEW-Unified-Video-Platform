import React from "react";
import { FiLogOut } from "react-icons/fi";
import { FaUserCircle } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { showCustomAlert } from "./CustomAlert";
import { useDispatch, useSelector } from "react-redux";
import { setUserData } from "../redux/userSlice";

const Profile = ({ setOpen }) => {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.user);
  const dispatch = useDispatch();

  const handleSignOut = () => {
    try {
      dispatch(setUserData(null));
      if (setOpen) setOpen(false);
      showCustomAlert("Signout Successfully");
      navigate("/");
      window.location.reload();
    } catch (error) {
      console.log(error);
    }
  };

  const handleNavigation = (path) => {
    if (setOpen) setOpen(false);
    navigate(path);
  };

  if (!userData) return null;

  // SAFE NAME HELPERS
  const displayName = userData.name || userData.username || "User";
  const displayEmail = userData.email || "";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div>
      {/* Dropdown Menu */}
      <div className="absolute right-5 top-14 mt-2 w-72 bg-[#212121] text-white rounded-xl shadow-lg z-50 border border-gray-700 font-roboto">
        
        {/* --- USER INFO --- */}
        <div className="flex items-center gap-3 border-b border-gray-700 p-4">
          {userData.avatar ? (
             <img src={userData.avatar} alt="avatar" className="w-10 h-10 rounded-full object-cover"/>
          ) : (
             <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center font-bold text-lg">
                {initial}
             </div>
          )}
          
          <div className="overflow-hidden">
            <h4 className="font-semibold truncate w-40">{displayName}</h4>
            <p className="text-sm text-gray-400 truncate w-40">{displayEmail}</p>
          </div>
        </div>

        {/* --- MENU OPTIONS --- */}
        <div className="flex flex-col py-2">
          
          {/* View Channel Button */}
          <button 
              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-700 text-left transition"
              onClick={() => {
                if (userData.channel) {
                   handleNavigation(`/channelpage/${userData.channel.id}`);
                } else {
                   handleNavigation("/createchannel");
                }
              }}
          >
            <FaUserCircle className="w-5 h-5 text-blue-400" /> 
            <span>{userData.channel ? "Your Channel" : "Create Channel"}</span>
          </button>

          {/* Sign Out */}
          <button 
            className="flex items-center gap-3 px-4 py-3 hover:bg-gray-700 text-left transition" 
            onClick={handleSignOut}
          >
            <FiLogOut className="text-xl text-gray-400" /> 
            <span>Sign Out</span>
          </button>

        </div>
      </div>
    </div>
  );
};

export default Profile;