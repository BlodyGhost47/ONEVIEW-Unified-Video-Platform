import { createSlice } from "@reduxjs/toolkit";

// 1. CHECK STORAGE IMMEDIATELY (The Memory Fix)
const storedUser = localStorage.getItem("oneview_user");

const userSlice = createSlice({
    name: "user",
    initialState: {
        // 2. If storage has data, use it. Otherwise null.
        userData: storedUser ? JSON.parse(storedUser) : null,
        channelData: null,
        allChannelData: null,
        subscribeChannel: null,
        subscribeVideo: null,
        subscribeShort: null,
        videoHistory: null,
        shortHistory: null
    },
    reducers: {
        setUserData: (state, action) => {
            state.userData = action.payload;
            
            // 3. SAVE TO STORAGE (When you log in)
            if (action.payload) {
                localStorage.setItem("oneview_user", JSON.stringify(action.payload));
            } else {
                // 4. CLEAR STORAGE (When you log out)
                localStorage.removeItem("oneview_user");
            }
        },
        setChannelData: (state, action) => {
            state.channelData = action.payload;
        },
        setAllChannelData: (state, action) => {
            state.allChannelData = action.payload;
        },
        setSubscribeChannel: (state, action) => {
            state.subscribeChannel = action.payload;
        },
        setSubscribeVideo: (state, action) => {
            state.subscribeVideo = action.payload;
        },
        setSubscribeShort: (state, action) => {
            state.subscribeShort = action.payload;
        },
        setVideoHistory: (state, action) => {
            state.videoHistory = action.payload;
        },
        setShortHistory: (state, action) => {
            state.shortHistory = action.payload;
        },
    }
});

export const { 
    setUserData, 
    setAllChannelData, 
    setChannelData, 
    setSubscribeChannel, 
    setSubscribeVideo, 
    setSubscribeShort, 
    setVideoHistory, 
    setShortHistory 
} = userSlice.actions;

export default userSlice.reducer;