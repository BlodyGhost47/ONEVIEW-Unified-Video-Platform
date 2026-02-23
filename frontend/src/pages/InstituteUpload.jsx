import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useSelector } from "react-redux";
import { showCustomAlert } from "../component/CustomAlert";
import { ClipLoader } from "react-spinners";
import { FaGraduationCap } from "react-icons/fa";

const InstituteUpload = () => {
    const { userData } = useSelector(state => state.user);
    const [loading, setLoading] = useState(false);
    const [activeTab, setActiveTab] = useState("NEW_COURSE"); 

    // --- STATE: CREATE COURSE ---
    const [courseTitle, setCourseTitle] = useState("");
    const [courseDesc, setCourseDesc] = useState("");
    const [courseThumb, setCourseThumb] = useState(null);

    // --- STATE: MANAGE CURRICULUM ---
    const [allCourses, setAllCourses] = useState([]);
    const [selectedCourseId, setSelectedCourseId] = useState("");
    
    const [modules, setModules] = useState([]);
    const [selectedModuleId, setSelectedModuleId] = useState("");
    
    const [lessonTitle, setLessonTitle] = useState("");
    const [lessonVideo, setLessonVideo] = useState(null);

    // Initial Fetch
    useEffect(() => { fetchCourses(); }, []);

    // 1. FETCH COURSES
    const fetchCourses = async () => {
        try {
            const res = await axios.get(`${serverUrl}/api/courses/all`);
            setAllCourses(res.data);
        } catch (error) { console.error("Error fetching courses", error); }
    };

    // 2. ROBUST FETCH MODULES (Mirrored from StudioUpload)
    const fetchModulesList = useCallback(async () => {
        if (!selectedCourseId) return;
        try {
            const res = await axios.get(`${serverUrl}/api/courses/${selectedCourseId}/modules`);
            setModules(res.data);
            
            // ✅ AUTO-SELECT "Module 1"
            if (res.data.length > 0) {
                setSelectedModuleId(res.data[0].id);
            }
        } catch (error) { 
            console.error("Error fetching modules", error); 
        }
    }, [selectedCourseId]);

    // Trigger Fetch when Course is selected
    useEffect(() => {
        fetchModulesList();
    }, [fetchModulesList]);

    // --- ACTIONS ---

    const handleCreateCourse = async (e) => {
        e.preventDefault();
        if (!courseTitle || !courseThumb) return alert("Title and Thumbnail required");
        if (!userData?.id) return alert("User not found. Please login.");

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("userId", userData.id); 
            formData.append("title", courseTitle);
            formData.append("description", courseDesc);
            formData.append("thumbnail", courseThumb);

            await axios.post(`${serverUrl}/api/courses/create`, formData, { withCredentials: true });
            
            showCustomAlert("Course Created Successfully!");
            setCourseTitle(""); setCourseDesc(""); setCourseThumb(null);
            fetchCourses();
            setLoading(false);
        } catch (error) {
            console.error(error);
            alert("Failed to create course. Check console for details.");
            setLoading(false);
        }
    };

    const handleUploadLesson = async (e) => {
        e.preventDefault();
        if (!selectedModuleId || !lessonVideo) return alert("Select Module and Video File");

        try {
            setLoading(true);
            const formData = new FormData();
            formData.append("moduleId", selectedModuleId);
            formData.append("title", lessonTitle);
            formData.append("video", lessonVideo);

            await axios.post(`${serverUrl}/api/courses/addLesson`, formData, { withCredentials: true });
            
            showCustomAlert("Lesson Uploaded Successfully!");
            setLessonTitle(""); setLessonVideo(null);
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
                <FaGraduationCap className="text-green-500"/> Institute Dashboard
            </h1>

            {/* TABS */}
            <div className="flex gap-4 mb-8 border-b border-gray-700 pb-4">
                <button 
                    onClick={() => setActiveTab("NEW_COURSE")}
                    className={`px-4 py-2 rounded-lg font-bold transition ${activeTab==="NEW_COURSE" ? "bg-green-600 text-white" : "bg-gray-800 text-gray-400"}`}
                >
                    Create New Course
                </button>
                <button 
                    onClick={() => setActiveTab("MANAGE")}
                    className={`px-4 py-2 rounded-lg font-bold transition ${activeTab==="MANAGE" ? "bg-green-600 text-white" : "bg-gray-800 text-gray-400"}`}
                >
                    Upload Content
                </button>
            </div>

            {/* TAB 1: CREATE COURSE */}
            {activeTab === "NEW_COURSE" && (
                <div className="bg-[#1e1e1e] p-6 rounded-xl border border-gray-800 animate-fade-in">
                    <h2 className="text-xl font-bold mb-4">Step 1: Course Details</h2>
                    <form onSubmit={handleCreateCourse} className="flex flex-col gap-4">
                        <input className="bg-black p-3 rounded border border-gray-700 text-white" placeholder="Course Title (e.g. React for Beginners)" value={courseTitle} onChange={e => setCourseTitle(e.target.value)} />
                        <textarea className="bg-black p-3 rounded border border-gray-700 text-white h-24" placeholder="What will students learn?" value={courseDesc} onChange={e => setCourseDesc(e.target.value)} />
                        
                        <div>
                            <label className="block text-sm text-gray-400 mb-1">Course Thumbnail</label>
                            <input type="file" accept="image/*" onChange={e => setCourseThumb(e.target.files[0])} className="text-gray-400"/>
                        </div>

                        <button disabled={loading} className="bg-green-600 p-3 rounded font-bold hover:bg-green-500 transition">
                            {loading ? <ClipLoader size={20} color="white"/> : "Create Course"}
                        </button>
                    </form>
                </div>
            )}

            {/* TAB 2: MANAGE CURRICULUM */}
            {activeTab === "MANAGE" && (
                <div className="bg-[#1e1e1e] p-6 rounded-xl border border-gray-800 animate-fade-in">
                    <h2 className="text-xl font-bold mb-4">Step 2: Upload Lessons</h2>
                    
                    {/* Select Course */}
                    <div className="mb-6">
                        <label className="text-gray-400 text-sm">Select Course</label>
                        <select 
                            className="w-full bg-black p-3 rounded border border-gray-700 text-white mt-1"
                            value={selectedCourseId}
                            onChange={(e) => setSelectedCourseId(e.target.value)}
                        >
                            <option value="">-- Choose Course --</option>
                            {allCourses.map(c => <option key={c.id} value={c.id}>{c.title}</option>)}
                        </select>
                    </div>

                    {selectedCourseId && (
                        <div className="max-w-2xl">
                            <div className="bg-black/40 p-4 rounded-lg border border-gray-700">
                                <h3 className="font-bold text-lg mb-3">Upload New Lesson</h3>
                                <form onSubmit={handleUploadLesson} className="flex flex-col gap-3">
                                    <label className="text-xs text-gray-400">Module</label>
                                    <select 
                                        className="bg-black p-2 rounded border border-gray-600"
                                        value={selectedModuleId}
                                        onChange={e => setSelectedModuleId(e.target.value)}
                                    >
                                        {/* Dropdown auto-populated with "Module 1" */}
                                        {modules.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}
                                    </select>

                                    <input 
                                        className="bg-black p-2 rounded border border-gray-600"
                                        placeholder="Lesson Title" 
                                        value={lessonTitle} 
                                        onChange={e => setLessonTitle(e.target.value)}
                                    />
                                    
                                    <div>
                                        <label className="text-xs text-gray-400">Video File</label>
                                        <input type="file" accept="video/*" onChange={e => setLessonVideo(e.target.files[0])} className="w-full text-sm text-gray-400"/>
                                    </div>

                                    <button disabled={loading} className="bg-green-600 hover:bg-green-500 p-2 rounded font-bold mt-2">
                                        {loading ? "Uploading..." : "Upload Lesson"}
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

export default InstituteUpload;