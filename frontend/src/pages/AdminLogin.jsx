import React, { useState } from "react";
import axios from "axios";
import { serverUrl } from "../App";
import { useNavigate } from "react-router-dom";
import logo from "../assets/playtube1.png";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await axios.post(`${serverUrl}/api/admin/login`, { email, password }, { withCredentials: true });
      
      // Save admin session to localStorage
      localStorage.setItem("adminUser", JSON.stringify(res.data));
      navigate("/admin/dashboard");
      
    } catch (err) {
      setError(err.response?.data?.message || "Invalid Admin Credentials");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f0f] flex items-center justify-center text-white px-4">
      <div className="w-full max-w-md bg-[#1e1e1e] border border-gray-800 p-8 rounded-2xl shadow-2xl text-center">
        <img src={logo} alt="OneView" className="w-16 mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-1">Admin Access</h2>
        <p className="text-gray-400 text-sm mb-8">Authorized Personnel Only</p>

        {error && <div className="bg-red-900/50 text-red-400 p-3 rounded mb-4 text-sm">{error}</div>}

        <form onSubmit={handleLogin} className="flex flex-col gap-4">
          <input 
            type="email" 
            placeholder="Admin Email" 
            value={email} 
            onChange={(e) => setEmail(e.target.value)} 
            className="w-full bg-[#121212] border border-gray-700 p-3 rounded-lg outline-none focus:border-blue-500 transition"
            required
          />
          <input 
            type="password" 
            placeholder="Password" 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
            className="w-full bg-[#121212] border border-gray-700 p-3 rounded-lg outline-none focus:border-blue-500 transition"
            required
          />
          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-3 rounded-lg mt-2 transition disabled:opacity-50"
          >
            {loading ? "Verifying..." : "Login to Console"}
          </button>
        </form>
      </div>
    </div>
  );
}