import React, { useState } from "react";
import { useSelector } from "react-redux";
import axios from "axios";
import { serverUrl } from "../App";
import { useNavigate } from "react-router-dom";
import { ClipLoader } from "react-spinners";
import { CATEGORIES } from "../utils/CategoryList";

function CreateVideo() {
  const { userData } = useSelector((state) => state.user);
  const navigate = useNavigate();

  // Inputs
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("General"); // Default to General
  const [videoFile, setVideoFile] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);

  // UI States
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");

  // Filter out "All" for the upload dropdown (User can't upload to "All")
  const uploadCategories = CATEGORIES.filter(c => c.name !== "All");

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!userData?.id) {
      alert("Please login first!");
      return;
    }
    if (!videoFile || !thumbnailFile) {
      alert("Please select both a Video and a Thumbnail.");
      return;
    }

    try {
      setUploading(true);
      setMessage("Uploading... Please wait (Do not close this tab)");

      // 1. Find the Category ID based on the name
      const selectedCatObj = CATEGORIES.find(c => c.name === category);
      
      // Use the explicit ID from the object, NOT the index
      const categoryId = selectedCatObj ? selectedCatObj.id : 1; 

      // 2. Prepare Form Data
      const formData = new FormData();
      formData.append("userId", userData.id);
      formData.append("title", title);
      formData.append("description", description);
      formData.append("categoryId", categoryId); // Append the actual category ID, not the name
      formData.append("video", videoFile);
      formData.append("thumbnail", thumbnailFile);

      // 3. Send to Backend
      const { data } = await axios.post(`${serverUrl}/api/video/upload`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
        withCredentials: true,
      });

      // 4. Success!
      console.log("Upload Success:", data);
      setMessage("Upload Successful! Redirecting...");
      
      setTimeout(() => {
        if (userData.channel && userData.channel.id) {
            navigate(`/channelpage/${userData.channel.id}`);
        } else {
            navigate("/");
        }
      }, 2000);

    } catch (error) {
      console.error("Upload Failed:", error);
      setMessage("Upload Failed: " + (error.response?.data?.message || "Server Error"));
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] text-white flex items-center justify-center p-4 pt-20">
      <div className="bg-[#1e1e1e] p-8 rounded-xl shadow-2xl w-full max-w-2xl border border-gray-800">
        <h2 className="text-2xl font-bold mb-6 text-center">Upload Video</h2>

        <form onSubmit={handleUpload} className="space-y-6">
          
          {/* Title */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Title</label>
            <input
              type="text"
              className="w-full bg-[#0f0f0f] border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500"
              placeholder="Video Title..."
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Description</label>
            <textarea
              className="w-full bg-[#0f0f0f] border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 h-32"
              placeholder="Tell viewers about your video..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          {/* ✅ Category Dropdown */}
          <div>
            <label className="block text-sm font-medium text-gray-400 mb-2">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-[#0f0f0f] border border-gray-700 rounded-lg p-3 text-white focus:outline-none focus:border-blue-500 cursor-pointer"
            >
               {uploadCategories.map((cat) => (
                 <option key={cat.name} value={cat.name}>{cat.name}</option>
               ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Video File Input */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Video File</label>
                <input
                type="file"
                accept="video/*"
                onChange={(e) => setVideoFile(e.target.files[0])}
                className="block w-full text-sm text-gray-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-600 file:text-white
                    hover:file:bg-blue-700 cursor-pointer"
                required
                />
                {videoFile && <p className="text-xs text-green-400 mt-1">Selected: {videoFile.name}</p>}
            </div>

            {/* Thumbnail File Input */}
            <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">Thumbnail</label>
                <input
                type="file"
                accept="image/*"
                onChange={(e) => setThumbnailFile(e.target.files[0])}
                className="block w-full text-sm text-gray-400
                    file:mr-4 file:py-2 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-gray-700 file:text-white
                    hover:file:bg-gray-600 cursor-pointer"
                required
                />
                {thumbnailFile && <p className="text-xs text-green-400 mt-1">Selected: {thumbnailFile.name}</p>}
            </div>
          </div>

          {/* Upload Button */}
          <div className="pt-4">
            <button
              type="submit"
              disabled={uploading}
              className={`w-full py-3 rounded-lg font-bold text-lg transition flex justify-center items-center gap-3 ${
                uploading
                  ? "bg-gray-600 cursor-not-allowed"
                  : "bg-blue-600 hover:bg-blue-700 text-white"
              }`}
            >
              {uploading ? <ClipLoader size={20} color="white" /> : "Upload Video"}
            </button>
            
            {message && (
                <p className={`text-center mt-4 text-sm font-medium ${message.includes("Success") ? "text-green-500" : "text-yellow-400"}`}>
                    {message}
                </p>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateVideo;