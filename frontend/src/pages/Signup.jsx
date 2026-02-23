import React, { useState } from "react";
import youtubeLogo from "../assets/playtube1.png";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { serverUrl } from "../App";
import { showCustomAlert } from "../component/CustomAlert";
import { ClipLoader } from "react-spinners";

function Signup() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        username: "",
        email: "",
        password: ""
    });
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    // ✅ HELPER: Password Validation Logic
    const validatePassword = (pwd) => {
        // Regex: 
        // (?=.*[a-z]) -> At least one lowercase
        // (?=.*[A-Z]) -> At least one uppercase
        // (?=.*\d)    -> At least one digit
        // (?=.*[@$!%*?&]) -> At least one special char
        // {8,}        -> At least 8 characters long
        const strongPasswordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;
        return strongPasswordRegex.test(pwd);
    };

    const handleSignup = async () => {
        if (!formData.username || !formData.email || !formData.password) {
            showCustomAlert("Please fill all fields");
            return;
        }

        // ADDED CHECK: Prevent weak passwords
        if (!validatePassword(formData.password)) {
            alert(
                "Password is too weak!\n\nIt must contain:\n" +
                "• At least 8 characters\n" +
                "• One Uppercase Letter (A-Z)\n" +
                "• One Lowercase Letter (a-z)\n" +
                "• One Number (0-9)\n" +
                "• One Special Character (@$!%*?&)"
            );
            return;
        }

        try {
            setLoading(true);
            // Calling the AuthController
            await axios.post(`${serverUrl}/api/auth/signup`, formData);
            setLoading(false);
            showCustomAlert("Account Created! Please Sign In.");
            navigate("/signin");
        } catch (error) {
            console.error(error);
            setLoading(false);
            const msg = error.response?.data?.message || "Registration Failed";
            showCustomAlert(msg);
        }
    };

    return (
        <div className="flex items-center justify-center min-h-screen bg-[#181818] font-roboto">
            <div className="bg-[#202124] rounded-2xl p-10 w-full max-w-md shadow-lg border border-[#303030]">
                
                {/* Logo */}
                <div className="flex flex-col items-center mb-6">
                    <img src={youtubeLogo} alt="Logo" className="w-12 h-12 mb-2" />
                    <h1 className="text-2xl font-medium text-white">Create your Account</h1>
                    <p className="text-gray-400 text-sm mt-1">to continue to OneView</p>
                </div>

                {/* Form */}
                <div className="space-y-4">
                    <input
                        type="text" name="username" placeholder="Username"
                        value={formData.username} onChange={handleChange}
                        className="w-full bg-[#121212] border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition"
                    />
                    <input
                        type="email" name="email" placeholder="Email Address"
                        value={formData.email} onChange={handleChange}
                        className="w-full bg-[#121212] border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition"
                    />
                    <input
                        type="password" name="password" placeholder="Password"
                        value={formData.password} onChange={handleChange}
                        className="w-full bg-[#121212] border border-gray-600 rounded-lg px-4 py-3 text-white focus:outline-none focus:border-blue-500 transition"
                    />
                    {/* Helper text for user guidance */}
                    <p className="text-xs text-gray-500 px-1">
                        Use 8+ characters with a mix of letters, numbers & symbols.
                    </p>
                </div>

                {/* Buttons */}
                <div className="flex justify-between items-center mt-8">
                    <button 
                        onClick={() => navigate("/signin")}
                        className="text-blue-400 font-medium text-sm hover:underline"
                    >
                        Sign in instead
                    </button>
                    <button
                        onClick={handleSignup}
                        disabled={loading}
                        className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-6 py-2 rounded-lg transition disabled:opacity-50"
                    >
                        {loading ? <ClipLoader size={18} color="white"/> : "Sign Up"}
                    </button>
                </div>

            </div>
        </div>
    );
}

export default Signup;