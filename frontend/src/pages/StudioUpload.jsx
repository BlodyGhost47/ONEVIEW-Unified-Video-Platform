import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useSelector } from "react-redux";
import { showCustomAlert } from "../component/CustomAlert";
import { ClipLoader } from "react-spinners";
import { FaFilm } from "react-icons/fa";

const StudioUpload = () => {
    const { userData } = useSelector(state => state.user);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("NEW_SERIES"); 

    const [seriesTitle, setSeriesTitle] = useState("");
    const [seriesDesc, setSeriesDesc] = useState("");
    const [seriesThumb, setSeriesThumb] = useState(null);

    const [allSeries, setAllSeries] = useState([]);
    const [selectedSeriesId, setSelectedSeriesId] = useState("");
    
    const [seasons, setSeasons] = useState([]);
    const [selectedSeasonId, setSelectedSeasonId] = useState("");
    
    const [episodeTitle, setEpisodeTitle] = useState("");
    const [episodeVideo, setEpisodeVideo] = useState(null);

    useEffect(() => {
        fetchSeries();
    }, []);

    const fetchSeries = async () => {
        try {
            const res = await axios.get(`${serverUrl}/api/series/all`);
            setAllSeries(res.data);
        } catch (error) {
            console.error("Error fetching series", error);
        }
    };

    // Robust Fetch for Seasons
    const fetchSeasonsList = useCallback(async () => {
        if (!selectedSeriesId) return;
        try {
            const res = await axios.get(`${serverUrl}/api/series/${selectedSeriesId}/seasons`);
            setSeasons(res.data);
            
            // ✅ AUTO-SELECT Season 1 if available
            if (res.data.length > 0) {
                setSelectedSeasonId(res.data[0].id);
            }
        } catch (error) { 
            console.error("Error fetching seasons", error); 
        }
    }, [selectedSeriesId]);

    // Trigger Fetch when Series is selected
    useEffect(() => {
        fetchSeasonsList();
    }, [fetchSeasonsList]);

    const handleCreateSeries = async (e) => {
        e.preventDefault();
        if (!seriesTitle || !seriesThumb) return alert("Title and Thumbnail are required");
        if (!userData?.id) return alert("User not found. Please login.");

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("userId", userData.id);
            formData.append("title", seriesTitle);
            formData.append("description", seriesDesc);
            formData.append("thumbnail", seriesThumb);

            await axios.post(`${serverUrl}/api/series/create`, formData, { withCredentials: true });
            
            showCustomAlert("Series Created Successfully!");
            setSeriesTitle(""); setSeriesDesc(""); setSeriesThumb(null);
            fetchSeries(); 
            setLoading(false);
        } catch (error) {
            alert("Failed to create series");
            setLoading(false);
        }
    };

    const handleUploadEpisode = async (e) => {
        e.preventDefault();
        if (!selectedSeasonId || !episodeVideo) return alert("Select Series and Video File");
        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("seasonId", selectedSeasonId);
            formData.append("title", episodeTitle);
            formData.append("video", episodeVideo);

            await axios.post(`${serverUrl}/api/series/addEpisode`, formData, { withCredentials: true });
            
            showCustomAlert("Episode Uploaded Successfully!");
            setEpisodeTitle(""); setEpisodeVideo(null);
            setLoading(false);
        } catch (error) {
            console.error(error);
            alert("Upload Failed");
            setLoading(false);
        }
    };

    return (
        <div className="p-6 md:p-12 text-white min-h-screen max-w-5xl mx-auto">
            <h1 className="text-3xl font-bold mb-8 flex items-center gap-3">
                <FaFilm className="text-orange-500"/> Studio Dashboard
            </h1>

            <div className="flex gap-4 mb-8 border-b border-gray-700 pb-4">
                <button 
                    onClick={() => setActiveTab("NEW_SERIES")}
                    className={`px-4 py-2 rounded-lg font-bold transition ${activeTab==="NEW_SERIES" ? "bg-orange-600 text-white" : "bg-gray-800 text-gray-400"}`}
                >
                    Create New Series
                </button>
                <button 
                    onClick={() => setActiveTab("MANAGE")}
                    className={`px-4 py-2 rounded-lg font-bold transition ${activeTab==="MANAGE" ? "bg-orange-600 text-white" : "bg-gray-800 text-gray-400"}`}
                >
                    Upload Episodes
                </button>
            </div>

            {activeTab === "NEW_SERIES" && (
                <div className="bg-[#1e1e1e] p-6 rounded-xl border border-gray-800 animate-fade-in">
                    <h2 className="text-xl font-bold mb-4">Step 1: Create Series Container</h2>
                    <form onSubmit={handleCreateSeries} className="flex flex-col gap-4">
                        <input className="bg-black p-3 rounded border border-gray-700 text-white" placeholder="Series Title" value={seriesTitle} onChange={e => setSeriesTitle(e.target.value)} />
                        <textarea className="bg-black p-3 rounded border border-gray-700 text-white h-24" placeholder="Description..." value={seriesDesc} onChange={e => setSeriesDesc(e.target.value)} />
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Thumbnail</label>
                            <input type="file" accept="image/*" onChange={e => setSeriesThumb(e.target.files[0])} className="text-gray-400"/>
                        </div>
                        <button disabled={loading} className="bg-orange-600 p-3 rounded font-bold hover:bg-orange-500 transition">
                            {loading ? <ClipLoader size={20} color="white"/> : "Create Series"}
                        </button>
                    </form>
                </div>
            )}

            {/* TAB 2: Clean Upload UI (Removed Add Season Button) */}
            {activeTab === "MANAGE" && (
                <div className="bg-[#1e1e1e] p-6 rounded-xl border border-gray-800 animate-fade-in">
                    <h2 className="text-xl font-bold mb-4">Step 2: Upload Episodes</h2>
                    <div className="mb-6">
                        <label className="text-gray-400 text-sm">Select Series</label>
                        <select 
                            className="w-full bg-black p-3 rounded border border-gray-700 text-white mt-1"
                            value={selectedSeriesId}
                            onChange={(e) => setSelectedSeriesId(e.target.value)}
                        >
                            <option value="">-- Choose Series --</option>
                            {allSeries.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
                        </select>
                    </div>

                    {selectedSeriesId && (
                        <div className="max-w-2xl">
                            <div className="bg-black/40 p-4 rounded-lg border border-gray-700">
                                <h3 className="font-bold text-lg mb-3">Upload New Episode</h3>
                                <form onSubmit={handleUploadEpisode} className="flex flex-col gap-3">
                                    <label className="text-xs text-gray-400">Season</label>
                                    <select 
                                        className="bg-black p-2 rounded border border-gray-600"
                                        value={selectedSeasonId}
                                        onChange={e => setSelectedSeasonId(e.target.value)}
                                    >
                                        {/* Dropdown will auto-populate with "Season 1" */}
                                        {seasons.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                    
                                    <input className="bg-black p-2 rounded border border-gray-600" placeholder="Episode Title" value={episodeTitle} onChange={e => setEpisodeTitle(e.target.value)} />
                                    
                                    <div>
                                        <label className="text-xs text-gray-400">Video File</label>
                                        <input type="file" accept="video/*" onChange={e => setEpisodeVideo(e.target.files[0])} className="w-full text-sm text-gray-400"/>
                                    </div>
                                    <button disabled={loading} className="bg-green-600 hover:bg-green-500 p-2 rounded font-bold mt-2">
                                        {loading ? "Uploading..." : "Upload Episode"}
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default StudioUpload;