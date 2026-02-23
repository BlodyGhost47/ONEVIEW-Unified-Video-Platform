import React, { useEffect, useState } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useNavigate } from "react-router-dom";
import logo from "../assets/playtube1.png"; 
import { 
    FaUser, FaVideo, FaChartBar, FaTrash, FaSignOutAlt, 
    FaBolt, FaTv, FaList, FaPlus, FaUserShield, FaCheckCircle, FaTimesCircle, FaBook, FaPlay
} from "react-icons/fa";

export default function AdminPage() {
  const navigate = useNavigate();
  
  const [adminUser, setAdminUser] = useState(null);
  const [activeTab, setActiveTab] = useState("dashboard");
  const [stats, setStats] = useState({ 
      totalUsers: 0, totalVideos: 0, totalShorts: 0, 
      totalChannels: 0, totalViews: 0, totalSeries: 0, totalCourses: 0 
  });
  const [dataList, setDataList] = useState([]);
  const [newCat, setNewCat] = useState("");
  const [loading, setLoading] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: "", email: "", password: "", role: "MANAGER" });

  useEffect(() => {
    const storedAdmin = localStorage.getItem("adminUser");
    if (!storedAdmin) {
        navigate("/admin/login"); 
    } else {
        setAdminUser(JSON.parse(storedAdmin));
    }
  }, [navigate]);

  useEffect(() => {
    if (adminUser) {
        fetchData();
    }
  }, [activeTab, adminUser]);

  const fetchData = async () => {
    // ✅ FIX 2: Prevent fetching if on the "staff" tab so we don't break the dataList array!
    if (activeTab === "staff") return;

    setLoading(true);
    try {
        let endpoint = "/api/admin/stats";
        if (activeTab === "users") endpoint = "/api/admin/users";
        if (activeTab === "videos") endpoint = "/api/admin/videos";
        if (activeTab === "shorts") endpoint = "/api/admin/shorts";
        if (activeTab === "channels") endpoint = "/api/admin/channels";
        if (activeTab === "categories") endpoint = "/api/admin/categories";
        if (activeTab === "series") endpoint = "/api/admin/series";
        if (activeTab === "courses") endpoint = "/api/admin/courses";

        const res = await axios.get(serverUrl + endpoint, { withCredentials: true });
        
        if (activeTab === "dashboard") setStats(res.data);
        else setDataList(res.data);

    } catch (err) {
        console.error("Fetch error:", err);
        if (err.response && (err.response.status === 403 || err.response.status === 401)) {
            alert("Session expired. Please login again.");
            localStorage.removeItem("adminUser");
            navigate("/admin/login");
        }
    } finally {
        setLoading(false);
    }
  };

  const handleDelete = async (id, type) => {
      if (adminUser.role === "MANAGER") return alert("🚫 ACCESS DENIED: Managers have Read-Only permission.");
      if(!window.confirm(`Permanently delete this?`)) return;
      try {
          await axios.delete(`${serverUrl}/api/admin/${type}/${id}`, { withCredentials: true });
          setDataList(dataList.filter(item => item.id !== id));
      } catch(err) { alert("Delete failed"); }
  };

  const handleVerify = async (id) => {
      if (adminUser.role === "MANAGER") return alert("🚫 ACCESS DENIED");
      try {
          await axios.put(`${serverUrl}/api/admin/channel/verify/${id}`, {}, { withCredentials: true });
          setDataList(dataList.map(item => item.id === id ? { ...item, verified: !item.verified } : item));
      } catch(err) { alert("Verification failed"); }
  };

  const handleAddCategory = async () => {
      if(!newCat) return;
      try {
          await axios.post(`${serverUrl}/api/admin/category/add`, { name: newCat }, { withCredentials: true });
          setNewCat("");
          fetchData(); 
      } catch(err) { alert("Failed"); }
  }

  const handleCreateStaff = async (e) => {
      e.preventDefault();
      try {
          await axios.post(`${serverUrl}/api/admin/create-staff`, newStaff, { withCredentials: true });
          alert("✅ Staff Account Created!");
          setNewStaff({ name: "", email: "", password: "", role: "MANAGER" });
      } catch(err) { alert("Failed: " + (err.response?.data?.message || "Unknown error")); }
  }

  const handleLogout = () => {
      localStorage.removeItem("adminUser");
      navigate("/admin/login");
  }

  if (!adminUser) return null; 
  const ROLE = adminUser.role;

  return (
    <div className="flex h-screen bg-[#121212] text-white font-roboto">
      {/* SIDEBAR */}
      <div className="w-64 bg-[#0f0f0f] border-r border-gray-800 flex flex-col p-4">
        <div className="flex items-center gap-3 mb-8 px-2">
            <img src={logo} alt="OneView" className="w-8" />
            <div>
                <h1 className="text-lg font-bold tracking-tight">OneView</h1>
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded ${ROLE === 'ADMIN' ? 'bg-red-900 text-red-200' : 'bg-blue-900 text-blue-200'}`}>
                    {ROLE} Panel
                </span>
            </div>
        </div>
        
        <nav className="flex-1 space-y-1">
          <SidebarBtn label="Dashboard" icon={<FaChartBar />} active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} />
          <SidebarBtn label="Users" icon={<FaUser />} active={activeTab === "users"} onClick={() => setActiveTab("users")} />
          <SidebarBtn label="Channels" icon={<FaTv />} active={activeTab === "channels"} onClick={() => setActiveTab("channels")} />
          <SidebarBtn label="Videos" icon={<FaVideo />} active={activeTab === "videos"} onClick={() => setActiveTab("videos")} />
          
          <SidebarBtn label="Series" icon={<FaPlay />} active={activeTab === "series"} onClick={() => setActiveTab("series")} />
          <SidebarBtn label="Courses" icon={<FaBook />} active={activeTab === "courses"} onClick={() => setActiveTab("courses")} />
          
          <SidebarBtn label="OneClips" icon={<FaBolt />} active={activeTab === "shorts"} onClick={() => setActiveTab("shorts")} />
          <SidebarBtn label="Categories" icon={<FaList />} active={activeTab === "categories"} onClick={() => setActiveTab("categories")} />
          
          {ROLE === "ADMIN" && (
              <SidebarBtn label="Manage Staff" icon={<FaUserShield />} active={activeTab === "staff"} onClick={() => setActiveTab("staff")} />
          )}
        </nav>

        <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition mt-auto">
          <FaSignOutAlt /> Logout
        </button>
      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto p-8">
        
        {/* DASHBOARD VIEW */}
        {activeTab === "dashboard" && (
          <div>
            <h2 className="text-3xl font-bold mb-6">Overview</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-6">
              <StatCard title="Total Users" value={stats.totalUsers} color="border-blue-500" />
              <StatCard title="Channels" value={stats.totalChannels} color="border-purple-500" />
              <StatCard title="Videos" value={stats.totalVideos} color="border-red-500" />
              <StatCard title="Series" value={stats.totalSeries} color="border-orange-500" />
              <StatCard title="Courses" value={stats.totalCourses} color="border-green-500" />
              <StatCard title="OneClips" value={stats.totalShorts} color="border-yellow-500" />
              <StatCard title="Total Views" value={stats.totalViews} color="border-gray-500" />
            </div>
          </div>
        )}

        {/* LIST VIEWS (Users, Videos, Series, Courses, etc) */}
        {["users", "videos", "shorts", "channels", "series", "courses"].includes(activeTab) && (
            <div>
                <h2 className="text-2xl font-bold mb-6 capitalize">{activeTab} Management</h2>
                <div className="bg-[#1e1e1e] rounded-xl border border-gray-800 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-[#252525] text-gray-400 uppercase text-xs">
                            <tr>
                                <th className="p-4">ID</th>
                                <th className="p-4">Info</th>
                                <th className="p-4 text-right">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-800">
                            {dataList.map(item => (
                                <tr key={item.id} className="hover:bg-[#252525]">
                                    <td className="p-4 text-gray-500">#{item.id}</td>
                                    <td className="p-4">
                                        <div className="font-medium flex items-center gap-2">
                                            {item.name || item.title || item.username}
                                            {activeTab === "channels" && item.verified && <FaCheckCircle className="text-blue-400" title="Verified" />}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {item.email || item.type || (activeTab === "channels" ? `@${item.handle?.replace(/^@+/, '')}` : "")}
                                            {item.instructor_name ? ` • by ${item.instructor_name}` : ""}
                                        </div>
                                    </td>
                                    <td className="p-4 text-right flex justify-end gap-2">
                                        {activeTab === "channels" && (
                                            <button onClick={() => handleVerify(item.id)} className={`p-2 rounded transition ${ROLE === 'MANAGER' ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-700'}`}>
                                                {item.verified ? <FaTimesCircle className="text-yellow-500"/> : <FaCheckCircle className="text-green-500"/>}
                                            </button>
                                        )}
                                        
                                        {/* ✅ FIX 1: We now match based on EMAIL instead of ID, so it properly identifies you! */}
                                        {!(activeTab === "users" && adminUser.email === item.email) && (
                                            <button onClick={() => handleDelete(item.id, activeTab === 'users' ? 'user' : activeTab === 'channels' ? 'channel' : activeTab === 'series' ? 'series' : activeTab === 'courses' ? 'course' : 'video')} className={`p-2 rounded transition ${ROLE === 'MANAGER' ? 'text-gray-600 cursor-not-allowed' : 'text-red-500 hover:bg-red-900/20'}`}>
                                                <FaTrash />
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {dataList.length === 0 && <p className="p-8 text-center text-gray-500">No data found.</p>}
                </div>
            </div>
        )}

        {/* CATEGORIES SECTION */}
        {activeTab === "categories" && (
            <div>
                <h2 className="text-2xl font-bold mb-6">Categories</h2>
                <div className="flex gap-4 mb-8">
                    <input type="text" placeholder="New Category" value={newCat} onChange={e => setNewCat(e.target.value)} className="bg-[#1e1e1e] border border-gray-700 text-white px-4 py-2 rounded-lg outline-none w-64" />
                    <button onClick={handleAddCategory} className="bg-blue-600 px-4 py-2 rounded-lg font-bold hover:bg-blue-500 flex items-center gap-2"><FaPlus /> Add</button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {dataList.map(cat => (
                        <div key={cat.id} className="bg-[#1e1e1e] border border-gray-700 p-4 rounded-lg flex justify-between items-center group">
                            <span>{cat.name}</span>
                            <button onClick={() => handleDelete(cat.id, "category")} className={`opacity-0 group-hover:opacity-100 transition ${ROLE === 'MANAGER' ? 'text-gray-600' : 'text-red-500'}`}><FaTrash /></button>
                        </div>
                    ))}
                </div>
            </div>
        )}

        {/* STAFF SECTION */}
        {activeTab === "staff" && (
            <div className="max-w-xl mx-auto mt-10">
                <h2 className="text-2xl font-bold mb-6">Create New Staff Account</h2>
                <form onSubmit={handleCreateStaff} className="bg-[#1e1e1e] p-8 rounded-xl border border-gray-800 flex flex-col gap-4 shadow-xl">
                    <input type="text" placeholder="Full Name" required className="bg-[#121212] p-3 rounded text-white border border-gray-700" onChange={e => setNewStaff({...newStaff, name: e.target.value})} />
                    <input type="email" placeholder="Email Address" required className="bg-[#121212] p-3 rounded text-white border border-gray-700" onChange={e => setNewStaff({...newStaff, email: e.target.value})} />
                    <input type="password" placeholder="Password" required className="bg-[#121212] p-3 rounded text-white border border-gray-700" onChange={e => setNewStaff({...newStaff, password: e.target.value})} />
                    <div className="flex flex-col gap-2">
                        <label className="text-sm text-gray-400 uppercase font-bold">Access Level</label>
                        <select className="bg-[#121212] p-3 rounded text-white border border-gray-700" onChange={e => setNewStaff({...newStaff, role: e.target.value})}>
                            <option value="MANAGER">Manager (Read Only)</option>
                            <option value="ADMIN">Super Admin (Full Access)</option>
                        </select>
                    </div>
                    <button className="bg-green-600 py-3 rounded-lg font-bold hover:bg-green-500 mt-2">Create Account</button>
                </form>
            </div>
        )}
      </div>
    </div>
  );
}

function SidebarBtn({ label, icon, active, onClick }) {
  return (
    <button onClick={onClick} className={`flex items-center gap-3 px-4 py-3 rounded-lg w-full transition ${active ? "bg-[#252525] text-white border-l-4 border-blue-500" : "text-gray-400 hover:bg-[#1a1a1a] hover:text-white"}`}>
      {icon} <span className="font-medium text-sm">{label}</span>
    </button>
  );
}

function StatCard({ title, value, color }) {
  return (
    <div className={`p-6 rounded-xl bg-[#1e1e1e] border-t-4 ${color} shadow-lg`}>
      <h3 className="text-gray-400 text-xs uppercase tracking-wider mb-1">{title}</h3>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  );
}