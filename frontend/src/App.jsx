import React, { useState } from 'react'
import { Route, Routes, Navigate, useLocation } from 'react-router-dom'
import { useSelector } from 'react-redux'

// Export serverUrl
export const serverUrl = "http://localhost:8080";

// Components
import Navbar from "./component/Navbar";
import Sidebar from "./component/Sidebar";
import CustomAlert from './component/CustomAlert'
import ScrollToTop from './component/ScrollToTop'

// Pages
import Home from './pages/Home'
import YoutubeSignin from './pages/YoutubeSignin'
import Signup from './pages/Signup'
import ForgetPassword from './pages/ForgetPassword'
import CreateChannelFlow from './pages/CreateChannelFlow'
import UpdateChannel from './pages/UpdateChannel'
import MobileProfile from './pages/MobileProfile'
import CreatePage from './pages/CreatePage'
import CreateVideo from './pages/CreateVideo'
import CreateShorts from './pages/CreateShorts'
import CreatePlaylist from './pages/CreatePlaylist'
import WatchVideoPage from './pages/WatchVideoPage'
import WatchCoursePage from './pages/WatchCoursePage'
import WatchShortPage from './pages/WatchShortPage'
import WatchSeriesPage from './pages/WatchSeriesPage'
import ChannelPage from './pages/ChannelPage'
import SubscribePage from './pages/SubscribePage'
import SavedPlaylistPage from './pages/SavedPlaylistPage'
import SavedContentPage from './pages/SavedContentPage'
import LikedContentPage from './pages/LikedContentPage'
import HistoryPage from './pages/HistoryPage'
import SearchResults from './component/SearchResults'
import FilterResults from './component/FilterResult'
import ViewPlaylist from './pages/ViewPlaylist'
import StudioUpload from './pages/StudioUpload'
import InstituteUpload from './pages/InstituteUpload'
import AdminPage from './pages/AdminPage'
import AdminLogin from './pages/AdminLogin'

const ProtectedRoute = ({ children, userData }) => {
  if (!userData) return <Navigate to="/signin" replace />;
  return children;
};

function App() {
  const { userData } = useSelector((state) => state.user)
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  // Check if it's an admin route
  const isAdminPage = location.pathname.startsWith("/admin");

  // Pages where Sidebar should be HIDDEN
  const isFullWidthPage = 
      location.pathname === "/signin" || 
      location.pathname === "/signup" ||
      location.pathname === "/createchannel" ||
      isAdminPage;

  return (
    <div className="flex flex-col h-screen bg-[#0f0f0f] text-white overflow-hidden">
      <CustomAlert />
      <ScrollToTop />
      
      {/* GLOBAL NAVBAR (Hidden on Admin Pages) */}
      {!isAdminPage && <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />}

      <div className="flex flex-1 overflow-hidden relative">
        
        {/* GLOBAL SIDEBAR */}
        {!isFullWidthPage && (
            <div className={`hidden md:block h-full bg-[#0f0f0f] transition-all duration-300 ${sidebarOpen ? "w-60" : "w-20"}`}>
                <Sidebar open={sidebarOpen} />
            </div>
        )}

        <div className="flex-1 overflow-y-auto w-full relative" id="scrollable-container">
           {/* Mobile Overlay */}
           {!isFullWidthPage && sidebarOpen && (
              <div className="md:hidden fixed inset-0 bg-black/50 z-40" onClick={() => setSidebarOpen(false)} />
           )}
           {/* Mobile Sidebar */}
           {!isFullWidthPage && (
              <div className={`md:hidden fixed top-0 left-0 h-full w-64 bg-[#0f0f0f] z-50 transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
                  <Sidebar open={true} />
              </div>
           )}

           <Routes>
              <Route path='/' element={<Home />} />
              
              {/* SHORTS */}
              <Route path='/shorts' element={<WatchShortPage />} />
              <Route path='/watch-short/:shortId' element={<WatchShortPage />} />

              {/* SEARCH & FILTER */}
              <Route path="/search/:query" element={<SearchResults />} />
              <Route path="/filter/:category" element={<FilterResults />} />

              {/* AUTH */}
              <Route path='/signin' element={<YoutubeSignin />} />
              <Route path='/signup' element={<Signup />} />
              <Route path='/forgetpassword' element={<ForgetPassword />}/>

              {/* CHANNEL MANAGEMENT */}
              <Route path='/createchannel' element={<ProtectedRoute userData={userData}><CreateChannelFlow /></ProtectedRoute>} />
              
              <Route path='/channelpage/:channelId' element={<ChannelPage />} />
              <Route path='/updatechannel/:id' element={<ProtectedRoute userData={userData}><UpdateChannel /></ProtectedRoute>} />
              <Route path='/mobileprofile' element={<ProtectedRoute userData={userData}><MobileProfile /></ProtectedRoute>} />
              
              {/* CREATION STUDIO */}
              <Route path='/create' element={<ProtectedRoute userData={userData}><CreatePage /></ProtectedRoute>} />
              <Route path='/createvideo' element={<ProtectedRoute userData={userData}><CreateVideo /></ProtectedRoute>} />
              <Route path='/createshorts' element={<ProtectedRoute userData={userData}><CreateShorts /></ProtectedRoute>} />
              <Route path='/createplaylist' element={<ProtectedRoute userData={userData}><CreatePlaylist /></ProtectedRoute>} />
              
              {/* UPLOAD PAGES */}
              <Route path='/studio-upload' element={<ProtectedRoute userData={userData}><StudioUpload /></ProtectedRoute>} />
              <Route path='/institute-upload' element={<ProtectedRoute userData={userData}><InstituteUpload /></ProtectedRoute>} />
              
              {/* WATCH PAGES */}
              <Route path='/watch-video/:videoId' element={<WatchVideoPage />} />
              <Route path='/watch-course/:courseId' element={<WatchCoursePage />} />
              <Route path='/series/:videoId' element={<WatchSeriesPage />} /> 
              <Route path='/playlist/:playlistId' element={<ViewPlaylist />} />

              {/* USER LIBRARY */}
              <Route path='/subscribepage' element={<ProtectedRoute userData={userData}><SubscribePage /></ProtectedRoute>} />
              <Route path='/savedplaylist' element={<ProtectedRoute userData={userData}><SavedPlaylistPage /></ProtectedRoute>} />
              <Route path='/savedcontent' element={<ProtectedRoute userData={userData}><SavedContentPage /></ProtectedRoute>} />
              <Route path='/liked' element={<ProtectedRoute userData={userData}><LikedContentPage /></ProtectedRoute>} />
              <Route path='/history' element={<ProtectedRoute userData={userData}><HistoryPage /></ProtectedRoute>} />

              {/* ADMIN SECURE ROUTES */}
              <Route path='/admin/dashboard' element={<AdminPage />} />
              <Route path='/admin/login' element={<AdminLogin />} />

           </Routes>
        </div>
      </div>
    </div>
  )
}

export default App