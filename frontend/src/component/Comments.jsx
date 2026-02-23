import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { serverUrl } from "../App";
import { FaTrash, FaUserCircle } from "react-icons/fa";

const Comments = ({ videoId }) => {
  const { userData } = useSelector((state) => state.user);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  // Helper for Image URLs
  const getFullUrl = (url) => (url?.startsWith("http") ? url : `${serverUrl}/uploads/${url}`);

  // 1. Fetch Comments
  useEffect(() => {
    const fetchComments = async () => {
      try {
        const res = await axios.get(`${serverUrl}/api/comments/video/${videoId}`);
        setComments(res.data);
      } catch (err) {
        console.error("Failed to load comments", err);
      } finally {
        setLoading(false);
      }
    };
    if (videoId) fetchComments();
  }, [videoId]);

  // 2. Add Comment
  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    if (!userData) return alert("Please login to comment!");

    try {
      const res = await axios.post(`${serverUrl}/api/comments/add`, {
        userId: userData.id,
        videoId: videoId,
        text: newComment,
      });

      // Add to list immediately (Optimistic UI)
      setComments([res.data, ...comments]);
      setNewComment(""); // Clear input
    } catch (err) {
      console.error(err);
      alert("Failed to post comment.");
    }
  };

  // 3. Delete Comment
  const handleDelete = async (commentId) => {
    if (!window.confirm("Delete this comment?")) return;
    try {
      await axios.delete(`${serverUrl}/api/comments/${commentId}?userId=${userData.id}`);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err) {
      alert("Failed to delete.");
    }
  };

  return (
    <div className="w-full mt-6">
      <h3 className="text-xl font-bold mb-4">{comments.length} Comments</h3>

      {/* Input Section */}
      <div className="flex gap-4 mb-8">
        {userData?.photoUrl ? (
            <img src={getFullUrl(userData.photoUrl)} className="w-10 h-10 rounded-full object-cover" alt="User" />
        ) : (
            <FaUserCircle className="w-10 h-10 text-gray-500" />
        )}
        <div className="flex-1">
            <input
            type="text"
            placeholder="Add a comment..."
            className="w-full bg-transparent border-b border-gray-700 focus:border-white outline-none pb-1 text-sm text-white transition"
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
            />
            <div className="flex justify-end mt-2">
                <button 
                    onClick={handleAddComment}
                    disabled={!newComment.trim()}
                    className="bg-[#3ea6ff] text-black px-4 py-1.5 rounded-full font-semibold text-sm disabled:bg-gray-700 disabled:text-gray-500 hover:bg-[#65b8ff] transition"
                >
                    Comment
                </button>
            </div>
        </div>
      </div>

      {/* Comments List */}
      <div className="space-y-6">
        {comments.map((comment) => (
          <div key={comment.id} className="flex gap-4 group">
            <div className="flex-shrink-0">
                {comment.user?.photoUrl ? (
                    <img src={getFullUrl(comment.user.photoUrl)} className="w-10 h-10 rounded-full object-cover" alt="User" />
                ) : (
                    <div className="w-10 h-10 rounded-full bg-purple-600 flex items-center justify-center font-bold text-white">
                        {comment.user?.username?.charAt(0).toUpperCase()}
                    </div>
                )}
            </div>
            
            <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold text-sm">{comment.user?.username || "Unknown User"}</span>
                    <span className="text-xs text-gray-400">{new Date(comment.postedAt).toLocaleDateString()}</span>
                </div>
                <p className="text-sm text-gray-300">{comment.text}</p>
            </div>

            {/* Delete Button (Only for owner) */}
            {userData && userData.id === comment.user?.id && (
                <button onClick={() => handleDelete(comment.id)} className="opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-500 transition">
                    <FaTrash size={14} />
                </button>
            )}
          </div>
        ))}
        
        {!loading && comments.length === 0 && (
            <p className="text-center text-gray-500 text-sm">No comments yet. Be the first to say something!</p>
        )}
      </div>
    </div>
  );
};

export default Comments;