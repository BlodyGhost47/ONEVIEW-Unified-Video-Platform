import React, { useState } from "react";
import { FaUserCircle, FaBuilding, FaGraduationCap } from "react-icons/fa";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { showCustomAlert } from "../component/CustomAlert";
import axios from "axios";
import { serverUrl } from "../App";
import { ClipLoader } from "react-spinners";
import { setUserData } from "../redux/userSlice";

const CreateChannelFlow = () => {
  const [step, setStep] = useState(1);
  const [channelName, setChannelName] = useState("");
  const [handle, setHandle] = useState("");
  const [description, setDescription] = useState("");
  
  // Category State
  const [category, setCategory] = useState("CREATOR");

  const { userData } = useSelector(state => state.user);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const nextStep = () => setStep((prev) => prev + 1);
  const prevStep = () => setStep((prev) => prev - 1);

  const handleCreateChannel = async () => {
    if (!userData) return alert("Please login first");
    
    try {
      setLoading(true);
      const payload = {
         userId: userData.id,
         name: channelName,
         handle: handle,
         description: description,
         category: category 
      };

      const res = await axios.post(`${serverUrl}/api/channel/create`, payload);
      
      // Check if channel data exists
      if (res.data.channel) {
          const updatedUser = { ...userData, channel: res.data.channel };
          dispatch(setUserData(updatedUser)); 
          localStorage.setItem("user", JSON.stringify(updatedUser)); 
      }
      
      showCustomAlert("Channel Created Successfully!");
      
      setTimeout(() => {
          navigate("/");
          window.location.reload();
      }, 1000);

    } catch (err) {
      console.error(err);
      showCustomAlert(err.response?.data?.message || "Failed to create channel");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex flex-col items-center pt-20 px-4">
      <div className="w-full max-w-2xl bg-[#1e1e1e] p-8 rounded-xl border border-gray-800 shadow-2xl">
        
        {/* Progress Bar */}
        <div className="flex justify-between mb-8 relative">
            {[1, 2, 3, 4].map((i) => (
                <div key={i} className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold z-10 
                    ${step >= i ? "bg-blue-600 text-white" : "bg-gray-700 text-gray-400"}`}>
                    {i}
                </div>
            ))}
            <div className="absolute top-4 left-0 w-full h-1 bg-gray-700 -z-0">
                <div className="h-full bg-blue-600 transition-all duration-300" style={{ width: `${((step-1)/3)*100}%` }}></div>
            </div>
        </div>

        {/* STEP 1: Name & Handle */}
        {step === 1 && (
            <div className="animate-fade-in">
                <h2 className="text-2xl font-bold mb-6">Let's name your channel</h2>
                <div className="space-y-4">
                    <div>
                        <label className="text-gray-400 text-sm">Channel Name</label>
                        <input type="text" value={channelName} onChange={e => setChannelName(e.target.value)} 
                            className="w-full bg-black border border-gray-700 p-3 rounded-lg mt-1 outline-none focus:border-blue-500" placeholder="e.g. Rahul's Vlogs" />
                    </div>
                    <div>
                        <label className="text-gray-400 text-sm">Handle (Unique ID)</label>
                        {/* ✅ FIX: Smart Input that blocks spaces and '@' symbols */}
                        <div className="flex items-center bg-black border border-gray-700 rounded-lg overflow-hidden mt-1 focus-within:border-blue-500">
                            <span className="pl-3 text-gray-500">@</span>
                            <input type="text" value={handle} onChange={e => setHandle(e.target.value.replace(/[^a-zA-Z0-9_.]/g, "").toLowerCase())} 
                                className="w-full bg-transparent p-3 outline-none" placeholder="rahulvlogs" />
                        </div>
                    </div>
                </div>
                <div className="flex justify-end mt-8">
                    <button onClick={nextStep} disabled={!channelName} className="bg-blue-600 px-6 py-2 rounded-lg font-bold disabled:opacity-50">Next</button>
                </div>
            </div>
        )}

        {/* STEP 2: Category Selection */}
        {step === 2 && (
            <div className="animate-fade-in">
                <h2 className="text-2xl font-bold mb-6">What type of channel is this?</h2>
                <div className="grid gap-4">
                    <div onClick={() => setCategory("CREATOR")} className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-4 transition ${category === "CREATOR" ? "border-blue-500 bg-blue-500/10" : "border-gray-700 hover:bg-gray-800"}`}>
                        <div className="bg-purple-600 p-3 rounded-full"><FaUserCircle size={24}/></div>
                        <div>
                            <h3 className="font-bold text-lg">Content Creator</h3>
                            <p className="text-gray-400 text-sm">Best for Vlogs, Gaming, Tech Reviews, and general videos.</p>
                        </div>
                    </div>
                    <div onClick={() => setCategory("STUDIO")} className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-4 transition ${category === "STUDIO" ? "border-blue-500 bg-blue-500/10" : "border-gray-700 hover:bg-gray-800"}`}>
                        <div className="bg-orange-600 p-3 rounded-full"><FaBuilding size={24}/></div>
                        <div>
                            <h3 className="font-bold text-lg">Production Studio</h3>
                            <p className="text-gray-400 text-sm">For uploading Movies, TV Shows, and Web Series.</p>
                        </div>
                    </div>
                    <div onClick={() => setCategory("INSTITUTE")} className={`p-4 rounded-xl border-2 cursor-pointer flex items-center gap-4 transition ${category === "INSTITUTE" ? "border-blue-500 bg-blue-500/10" : "border-gray-700 hover:bg-gray-800"}`}>
                        <div className="bg-green-600 p-3 rounded-full"><FaGraduationCap size={24}/></div>
                        <div>
                            <h3 className="font-bold text-lg">Educational Institute</h3>
                            <p className="text-gray-400 text-sm">Structured learning, Courses, Modules, and Lessons.</p>
                        </div>
                    </div>
                </div>
                <div className="flex justify-between mt-8">
                    <button onClick={prevStep} className="text-gray-400 hover:text-white">Back</button>
                    <button onClick={nextStep} className="bg-blue-600 px-6 py-2 rounded-lg font-bold">Next</button>
                </div>
            </div>
        )}

        {/* STEP 3: Description */}
        {step === 3 && (
            <div className="animate-fade-in">
                <h2 className="text-2xl font-bold mb-6">Tell viewers about your channel</h2>
                <textarea value={description} onChange={e => setDescription(e.target.value)} 
                    className="w-full h-40 bg-black border border-gray-700 p-3 rounded-lg outline-none focus:border-blue-500 resize-none" placeholder="Describe your content..." />
                <div className="flex justify-between mt-8">
                    <button onClick={prevStep} className="text-gray-400 hover:text-white">Back</button>
                    <button onClick={nextStep} className="bg-blue-600 px-6 py-2 rounded-lg font-bold">Next</button>
                </div>
            </div>
        )}

        {/* STEP 4: Review */}
        {step === 4 && (
            <div className="animate-fade-in">
                <h2 className="text-2xl font-bold mb-6">Review & Create</h2>
                <div className="bg-black p-6 rounded-xl border border-gray-800 text-center">
                    <div className="w-20 h-20 bg-blue-600 rounded-full mx-auto flex items-center justify-center text-3xl font-bold mb-4">
                        {channelName.charAt(0)}
                    </div>
                    <h3 className="text-xl font-bold">{channelName}</h3>
                    <p className="text-gray-400">@{handle || channelName.toLowerCase().replace(/\s/g,'')}</p>
                    <span className="inline-block mt-2 bg-gray-800 px-3 py-1 rounded text-xs font-bold text-blue-400">{category}</span>
                </div>
                <div className="flex justify-between mt-8">
                    <button onClick={prevStep} className="text-gray-400 hover:text-white">Back</button>
                    <button onClick={handleCreateChannel} disabled={loading} className="bg-green-600 px-8 py-2 rounded-lg font-bold">
                        {loading ? <ClipLoader size={20} color="white"/> : "Create Channel"}
                    </button>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};

export default CreateChannelFlow;