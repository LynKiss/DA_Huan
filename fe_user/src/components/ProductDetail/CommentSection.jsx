import React, { useEffect, useState } from "react";
import { useAuth } from './../../context/AuthContext'; // Điều chỉnh đường dẫn nếu cần
import { useNavigate, Link } from "react-router-dom"; // Thêm Link
import { MessageSquare, Send, Edit2, CornerDownRight, ThumbsUp, AlertCircle, Loader2 } from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

// Color pool for avatars
const colors = ["#ff6347", "#4682b4", "#32cd32", "#ff4500", "#8a2be2", "#ff1493", "#40e0d0", "#ff8c00"];

const CommentSection = ({ productId }) => {
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [replyingToCommentId, setReplyingToCommentId] = useState(null); // ID của comment đang trả lời
  const [replyingToUserName, setReplyingToUserName] = useState(null); // Tên người dùng đang trả lời
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);


  const fetchComments = async () => {
     if (!productId) {
        setError("Product ID is missing for comments.");
        setLoading(false);
        return;
     }
     setLoading(true);
     setError(null);
    try {
      const mainRes = await fetch(`${API_URL}/binhluans/get-by-id-product/${productId}`);
      if (!mainRes.ok) throw new Error(`HTTP error! status: ${mainRes.status} when fetching main comments.`);
      const mainComments = await mainRes.json();

      const commentsWithReplies = await Promise.all(
        (mainComments || []).map(async (comment) => {
          try {
            const repliesRes = await fetch(`${API_URL}/chitietbinhluans/get-by-id-comment/${comment.MaBinhLuan}`);
             if (!repliesRes.ok) {
                console.warn(`Could not fetch replies for comment ${comment.MaBinhLuan}: ${repliesRes.status}`);
                return { ...comment, replies: [] };
             }
            const replies = await repliesRes.json();
            return { ...comment, replies: replies || [] };
          } catch (replyError) {
             console.error(`Error fetching replies for comment ${comment.MaBinhLuan}:`, replyError);
             return { ...comment, replies: [] };
          }
        })
      );
      setComments(commentsWithReplies.sort((a, b) => new Date(b.NgayBinhLuan) - new Date(a.NgayBinhLuan))); // Sort newest first
    } catch (fetchError) {
      console.error("Error fetching comments:", fetchError);
      setError("Không thể tải bình luận. Vui lòng thử lại sau.");
    } finally {
        setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);


  const handleSubmitCommentOrReply = async (e) => {
    e.preventDefault();
    if (!user) {
      setShowLoginModal(true);
      return;
    }
    if (!commentText.trim()) {
        setSubmitError("Vui lòng nhập nội dung bình luận.");
        return;
    }

    setIsSubmitting(true);
    setSubmitError(null);

    const endpoint = replyingToCommentId
      ? `${API_URL}/chitietbinhluans` // API để gửi trả lời
      : `${API_URL}/binhluans`;     // API để gửi bình luận mới

    const payload = replyingToCommentId
      ? {
          ID_BinhLuan: replyingToCommentId, // Backend sẽ dùng ID_BinhLuan để link với comment cha
          NoiDung: commentText,
          DoiTuongBinhLuan: 0, // 0 cho user, 1 cho admin (ví dụ)
          // NgayBinhLuan sẽ được set ở backend
          // MaKhachHang và TenKhachHang cũng sẽ được lấy từ token ở backend
        }
      : {
          MaSanPham: productId,
          NoiDung: commentText,
          TrangThai: "display", // Hoặc giá trị mặc định nào đó
          // MaKhachHang và TenKhachHang từ token ở backend
        };

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || `Lỗi HTTP: ${response.status}`);
      }

      setCommentText("");
      setReplyingToCommentId(null);
      setReplyingToUserName(null);
      await fetchComments(); // Tải lại danh sách bình luận
    } catch (err) {
      console.error("Error submitting comment/reply:", err);
      setSubmitError(err.message || 'Không thể gửi bình luận. Vui lòng thử lại.');
    } finally {
        setIsSubmitting(false);
    }
  };

  const handleStartReply = (commentId, userName) => {
    if (!user) {
        setShowLoginModal(true);
        return;
    }
    setReplyingToCommentId(commentId);
    setReplyingToUserName(userName);
    // Optionally focus the textarea
    document.getElementById("comment-textarea")?.focus();
  };

  const cancelReply = () => {
    setReplyingToCommentId(null);
    setReplyingToUserName(null);
    setCommentText(""); // Clear text when cancelling reply
  };

  const calculateTimeAgo = (dateString) => {
    // (Giữ nguyên hàm calculateTimeAgo của bạn)
    if (!dateString) return "";
    const now = new Date();
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return "Thời gian không hợp lệ"; // Handle invalid date
    const diffMs = now - date;

    const diffSeconds = Math.floor(diffMs / 1000);
    if (diffSeconds < 5) return `vài giây trước`;
    if (diffSeconds < 60) return `${diffSeconds} giây trước`;

    const diffMinutes = Math.floor(diffSeconds / 60);
    if (diffMinutes < 60) return `${diffMinutes} phút trước`;

    const diffHours = Math.floor(diffMinutes / 60);
    if (diffHours < 24) return `${diffHours} giờ trước`;

    const diffDays = Math.floor(diffHours / 24);
    if (diffDays < 7) return `${diffDays} ngày trước`;
    
    const diffWeeks = Math.floor(diffDays / 7);
     if (diffWeeks < 4) return `${diffWeeks} tuần trước`;

    // For simplicity, directly show date if older than a few weeks
    return date.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' });
  };

  const AvatarLetter = ({ name }) => {
    // (Giữ nguyên hàm AvatarLetter của bạn)
    const getLastCharacter = (nameStr) => {
        if (!nameStr) return "?";
        const trimmedName = nameStr.trim();
        if (!trimmedName) return "?";
        const parts = trimmedName.split(/\s+/);
        return parts[parts.length - 1].charAt(0).toUpperCase();
    };
    const letter = getLastCharacter(name);
    const [bgColor] = useState(colors[Math.floor(Math.random() * colors.length)]);

    return (
      <div
        className="w-9 h-9 md:w-10 md:h-10 rounded-full flex items-center justify-center text-base md:text-lg font-bold text-white uppercase flex-shrink-0 shadow"
        style={{ backgroundColor: bgColor }}
        title={name || "Người dùng"}
      >
        {letter}
      </div>
    );
  };

  const handleLoginConfirm = () => {
    navigate("/login", { state: { from: window.location.pathname } }); // Redirect to login, pass current path
    setShowLoginModal(false);
  };


  return (
    <div className="space-y-6">
       {/* Comment Input Form */}
       <form onSubmit={handleSubmitCommentOrReply} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
         {replyingToUserName && (
           <div className="bg-blue-50 px-3 py-1.5 rounded-md text-xs sm:text-sm text-blue-700 mb-3 flex items-center justify-between border border-blue-200">
             <span>Đang trả lời <strong>{replyingToUserName}</strong></span>
             <button
               type="button"
               onClick={cancelReply}
               className="text-blue-600 hover:text-blue-800 text-xl leading-none focus:outline-none"
               aria-label="Hủy trả lời"
             >×</button>
           </div>
         )}
         <textarea
           id="comment-textarea"
           placeholder={user ? (replyingToUserName ? `Viết trả lời cho ${replyingToUserName}...` : "Chia sẻ cảm nhận của bạn...") : "Đăng nhập để bình luận..."}
           value={commentText}
           onChange={(e) => setCommentText(e.target.value)}
           className="w-full p-2.5 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm min-h-[70px] resize-y"
           rows="3"
           disabled={!user || isSubmitting}
           aria-label="Nội dung bình luận"
         />
         {submitError && <p className="text-xs text-red-600 mt-1">{submitError}</p>}
         <div className="flex justify-end mt-3">
           <button
             type="submit"
             disabled={!user || !commentText.trim() || isSubmitting}
             className="px-5 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors disabled:opacity-60 text-sm flex items-center min-w-[100px] justify-center"
           >
            {isSubmitting ? <Loader2 size={18} className="animate-spin mr-2" /> : <Send size={16} className="mr-2" />}
            {isSubmitting ? "Đang gửi..." : (replyingToCommentId ? "Gửi Trả Lời" : "Gửi Bình Luận")}
           </button>
         </div>
       </form>

       {/* Loading / Error / No Comments State */}
       {loading && <div className="text-center text-slate-500 py-6"><Loader2 size={24} className="animate-spin inline mr-2"/>Đang tải bình luận...</div>}
       {error && !loading && <div className="text-center text-red-600 py-6 bg-red-50 p-3 rounded-md shadow"><AlertCircle size={20} className="inline mr-2"/>{error}</div>}
       {!loading && !error && comments.length === 0 && (
         <p className="text-center text-slate-500 py-6">Chưa có bình luận nào. Hãy là người đầu tiên bình luận!</p>
       )}

       {/* Comments List */}
       {!loading && !error && comments.length > 0 && (
           <div className="space-y-5">
             {comments.map((comment) => (
               <div key={comment.MaBinhLuan} className="flex gap-3">
                 <AvatarLetter name={comment.TenKhachHang} />
                 <div className="flex-1">
                   <div className="bg-slate-100 rounded-xl p-3 shadow-sm">
                     <div className="flex items-center justify-between mb-1">
                       <span className="font-semibold text-sm text-slate-800">{comment.TenKhachHang || "Người dùng"}</span>
                       <span className="text-xs text-slate-500">{calculateTimeAgo(comment.NgayBinhLuan)}</span>
                     </div>
                     <p className="text-sm text-slate-700 leading-relaxed break-words"
                        dangerouslySetInnerHTML={{ __html: comment.NoiDung }} // Use with caution if NoiDung is not sanitized
                     />
                   </div>
                   <div className="mt-1.5 flex items-center gap-3 pl-1">
                     <button className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 focus:outline-none">
                       <ThumbsUp size={14} /> Thích
                     </button>
                     <button
                       onClick={() => handleStartReply(comment.MaBinhLuan, comment.TenKhachHang)}
                       className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 focus:outline-none"
                     >
                       <CornerDownRight size={14} /> Trả lời
                     </button>
                   </div>

                   {/* Replies */}
                   {comment.replies && comment.replies.length > 0 && (
                     <div className="mt-3 space-y-3 pl-5 border-l-2 border-slate-200 ml-5">
                       {comment.replies.map((reply) => (
                         <div key={reply.MaChiTietBinhLuan || reply.ID} className="flex gap-3">
                           <AvatarLetter name={reply.DoiTuongBinhLuan === 1 ? "Admin" : reply.TenKhachHang} />
                           <div className="flex-1">
                                <div className={`${reply.DoiTuongBinhLuan === 1 ? 'bg-blue-50 border border-blue-200' : 'bg-slate-100'} rounded-xl p-3 shadow-sm`}>
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-semibold text-sm text-slate-800">
                                        {reply.DoiTuongBinhLuan === 1 ? (
                                            <span className="bg-blue-600 text-white px-1.5 py-0.5 rounded-sm text-[10px] font-medium mr-1.5 align-middle">QUẢN TRỊ VIÊN</span>
                                        ) : (
                                            reply.TenKhachHang || "Người dùng"
                                        )}
                                        </span>
                                        <span className="text-xs text-slate-500">{calculateTimeAgo(reply.NgayBinhLuan)}</span>
                                    </div>
                                    <p className="text-sm text-slate-700 leading-relaxed break-words"
                                        dangerouslySetInnerHTML={{ __html: reply.NoiDung }}
                                    />
                                </div>
                                <div className="mt-1.5 flex items-center gap-3 pl-1">
                                    <button className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 focus:outline-none">
                                    <ThumbsUp size={14} /> Thích
                                    </button>
                                    {/* Optionally allow replying to replies, or always reply to parent comment */}
                                    <button
                                        onClick={() => handleStartReply(comment.MaBinhLuan, reply.DoiTuongBinhLuan === 1 ? "Admin" : reply.TenKhachHang)}
                                        className="text-xs text-slate-500 hover:text-blue-600 flex items-center gap-1 focus:outline-none"
                                    >
                                    <CornerDownRight size={14} /> Trả lời
                                    </button>
                                </div>
                           </div>
                         </div>
                       ))}
                     </div>
                   )}
                 </div>
               </div>
             ))}
           </div>
       )}

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 animate-fadeIn">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setShowLoginModal(false)} />
          <div className="relative bg-white p-6 sm:p-8 rounded-xl shadow-xl max-w-md w-full mx-auto z-10 text-center transform transition-all animate-scaleUp">
            <h3 className="text-xl font-semibold mb-3 text-slate-800">Yêu Cầu Đăng Nhập</h3>
            <p className="text-slate-600 mb-6 text-sm">Bạn cần đăng nhập để bình luận hoặc trả lời. Chuyển đến trang đăng nhập?</p>
            <div className="flex flex-col sm:flex-row justify-center gap-3">
              <button
                className="w-full sm:w-auto px-6 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 text-sm"
                onClick={handleLoginConfirm}
              >
                Đăng nhập
              </button>
              <button
                className="w-full sm:w-auto px-6 py-2.5 bg-slate-200 text-slate-700 rounded-lg font-medium hover:bg-slate-300 transition focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2 text-sm"
                onClick={() => setShowLoginModal(false)}
              >
                Hủy
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommentSection;