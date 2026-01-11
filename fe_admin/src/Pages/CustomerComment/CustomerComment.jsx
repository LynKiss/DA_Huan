import { useEffect, useState, useCallback } from 'react'; // Added useCallback
import {
  UserCircleIcon,
  CheckIcon,
  PencilIcon,
  TrashIcon,
  XMarkIcon,
} from '@heroicons/react/24/solid';

// ✅ SỬA LỖI API: Sử dụng đúng port backend
const API_BASE_URL = 'http://localhost:3001';

export default function CommentManagement() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for UI interactions before saving
  const [editedCommentStatus, setEditedCommentStatus] = useState({}); // Tracks dropdown changes

  // State for replying
  const [replyInputs, setReplyInputs] = useState({});

  // State for editing details (admin replies)
  const [editingDetailId, setEditingDetailId] = useState(null);
  const [editedDetailContent, setEditedDetailContent] = useState('');

  // --- Data Fetching ---
  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null); // Clear previous errors before fetching
    try {
      const [commentsRes, detailsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/binhluans`),
        fetch(`${API_BASE_URL}/chitietbinhluans`),
      ]);

      if (!commentsRes.ok || !detailsRes.ok) {
        throw new Error('Tải dữ liệu bình luận hoặc chi tiết thất bại');
      }

      const [commentsData, detailsData] = await Promise.all([
        commentsRes.json(),
        detailsRes.json(),
      ]);

      // Combine comments with their details
      const combinedData = commentsData.map((comment) => ({
        ...comment,
        details: detailsData.filter(
          (detail) => detail.ID_BinhLuan === comment.MaBinhLuan
        ),
      }));

      setComments(combinedData);

      // Initialize the dropdown state based on fetched data
      const initialStatus = combinedData.reduce((acc, comment) => {
        acc[comment.MaBinhLuan] = comment.TrangThai; // 'display' or 'hidden'
        return acc;
      }, {});
      setEditedCommentStatus(initialStatus);

    } catch (err) {
      console.error("Fetch Error:", err);
      setError(err.message || 'Đã xảy ra lỗi khi tải dữ liệu.');
    } finally {
      setLoading(false);
    }
  }, []); // Empty dependency array means this function is created once

  // Initial data fetch on component mount
  useEffect(() => {
    fetchData();
  }, [fetchData]); // Include fetchData in dependencies

  // --- Event Handlers ---

  // Update local state when dropdown changes
  const handleStatusDropdownChange = (commentId, newStatus) => {
    setEditedCommentStatus((prev) => ({
      ...prev,
      [commentId]: newStatus,
    }));
  };

  // --- API Interaction Functions ---

  const updateCommentStatus = async (id, statusEndpoint) => {
    const actionText = statusEndpoint === 'display' ? 'Hiển thị' : 'Ẩn';
    try {
      setLoading(true); // Indicate loading during update
      const response = await fetch(`${API_BASE_URL}/binhluans/${statusEndpoint}/${id}`, {
        method: 'PUT',
        // No body needed if the endpoint only uses the ID from the URL
        // headers: { 'Content-Type': 'application/json' },
      });

      if (!response.ok) {
        throw new Error(`${actionText} bình luận thất bại`);
      }

      alert(`${actionText} bình luận thành công!`);
      await fetchData(); // Refetch data to show the updated state

    } catch (err) {
      console.error(`Error updating status to ${statusEndpoint}:`, err);
      setError(err.message);
      alert(`Lỗi: ${err.message}`);
    } finally {
        // setLoading(false); // fetchData will handle this
    }
  };

  // Specific functions for the buttons
  const saveChangesDisplay = (id) => updateCommentStatus(id, 'display');
  const saveChangesHidden = (id) => updateCommentStatus(id, 'hidden');


  const handleSendReply = async (commentId) => {
    const replyContent = replyInputs[commentId]?.trim();
    if (!replyContent) return;

    const token = localStorage.getItem("token");
    setLoading(true);
    try {
      const newReply = {
        ID_BinhLuan: commentId,
        NoiDung: replyContent,
        DoiTuongBinhLuan: 1, // 1 = Quản trị viên
        NgayBinhLuan: new Date().toISOString(),
      };

      const response = await fetch(`${API_BASE_URL}/chitietbinhluans`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
         },
        body: JSON.stringify(newReply),
      });

      if (!response.ok) {
        // Try reading error response from API if available
        let errorMsg = 'Gửi phản hồi thất bại';
        try {
            const errBody = await response.json();
            errorMsg = errBody.message || errorMsg;
        } catch (e) { /* Ignore if response is not JSON */ }
        throw new Error(errorMsg);
      }

      // Clear the input field for this comment
      setReplyInputs((prev) => ({ ...prev, [commentId]: '' }));
      alert('Gửi phản hồi thành công!');
      await fetchData(); // Refetch data to include the new reply

    } catch (err) {
      console.error("Error sending reply:", err);
      setError(err.message);
      alert(`Lỗi: ${err.message}`);
      setLoading(false); // Ensure loading stops on error
    }
    // setLoading is handled by fetchData on success
  };


  const handleEditDetail = async (detailId) => {
    if (!editedDetailContent.trim()) {
        alert("Nội dung không được để trống.");
        return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/chitietbinhluans/${detailId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ NoiDung: editedDetailContent }),
      });

      if (!response.ok) {
        throw new Error('Cập nhật chi tiết bình luận thất bại');
      }

      setEditingDetailId(null); // Exit editing mode
      setEditedDetailContent('');
      alert('Cập nhật thành công!');
      await fetchData(); // Refetch data

    } catch (err) {
      console.error("Error editing detail:", err);
      setError(err.message);
      alert(`Lỗi: ${err.message}`);
      setLoading(false); // Ensure loading stops on error
    }
     // setLoading is handled by fetchData on success
  };

  const handleDeleteDetail = async (detailId) => {
    if (!window.confirm("Bạn có chắc chắn muốn xóa phản hồi này?")) {
        return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/chitietbinhluans/${detailId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('Xóa chi tiết bình luận thất bại');
      }

      alert('Xóa thành công!');
      await fetchData(); // Refetch data

    } catch (err) {
      console.error("Error deleting detail:", err);
      setError(err.message);
      alert(`Lỗi: ${err.message}`);
      setLoading(false); // Ensure loading stops on error
    }
    // setLoading is handled by fetchData on success
  };

  // --- Render Logic ---

  if (loading && comments.length === 0) { // Show initial loading spinner
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
         <h1 className="text-3xl font-bold mb-8 text-gray-800">Quản Lý Bình Luận</h1>
         <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
             <strong className="font-bold">Lỗi!</strong>
             <span className="block sm:inline"> {error}</span>
             <button onClick={fetchData} className="ml-4 bg-red-500 hover:bg-red-700 text-white font-bold py-1 px-2 rounded text-sm">
                Thử lại
             </button>
         </div>
      </div>
    );
  }

  if (!loading && comments.length === 0) {
     return (
      <div className="container mx-auto px-4 py-8 text-center">
         <h1 className="text-3xl font-bold mb-8 text-gray-800">Quản Lý Bình Luận</h1>
         <p className="text-gray-500">Không có bình luận nào để hiển thị.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-800">Quản Lý Bình Luận</h1>
      {loading && ( // Show subtle loading indicator during updates
         <div className="fixed top-4 right-4 z-50 bg-blue-100 text-blue-700 px-3 py-1 rounded shadow text-sm">
           Đang cập nhật...
         </div>
      )}
      {error && !loading && ( // Show error message if fetch fails after initial load
           <div className="mb-4 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
             <strong className="font-bold">Lỗi!</strong>
             <span className="block sm:inline"> {error}</span>
             <button onClick={() => setError(null)} className="absolute top-0 bottom-0 right-0 px-4 py-3">
                <XMarkIcon className="h-5 w-5"/>
             </button>
         </div>
      )}
      <div className="grid gap-6">
        {comments.map((comment) => (
          <div
            key={comment.MaBinhLuan}
            className={`p-6 rounded-lg shadow-md transition-colors duration-200 ${
              comment.TrangThai === 'hidden' // Style based on actual status
                ? 'bg-red-50 border-l-4 border-red-400'
                : 'bg-white border-l-4 border-transparent'
            }`}
          >
            {/* Comment Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-4 sm:gap-2">
              <div className="flex items-center">
                <UserCircleIcon className="h-10 w-10 text-gray-500 mr-3 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-lg text-gray-800">{comment.TenKhachHang}</h3>
                  <div className="text-sm text-gray-500 flex flex-wrap gap-x-2">
                    <span>Mã SP: {comment.MaSanPham}</span>
                    <span className="hidden sm:inline">•</span>
                    <span>Đánh giá: {comment.DanhGia}/5</span>
                     <span className="hidden sm:inline">•</span>
                     <span className="text-xs">
                        {new Date(comment.NgayTao).toLocaleDateString()}
                     </span>
                  </div>
                </div>
              </div>

              {/* Controls */}
              <div className="flex items-center gap-2 flex-shrink-0 self-end sm:self-center">
                 {/* Dropdown (reflects local state before save) */}
                <select
                  value={editedCommentStatus[comment.MaBinhLuan] || comment.TrangThai}
                  onChange={(e) =>
                    handleStatusDropdownChange(comment.MaBinhLuan, e.target.value)
                  }
                  className="px-3 py-1 rounded border bg-gray-50 text-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
                >
                  <option value="display">Hiển thị</option>
                  <option value="hidden">Ẩn</option>
                </select>

                 {/* Save Buttons */}
                <button
                  onClick={() => saveChangesDisplay(comment.MaBinhLuan)}
                  className={`p-1.5 rounded ${
                    comment.TrangThai === 'display'
                      ? 'bg-green-100 text-green-600'
                      : 'text-gray-400 hover:bg-green-50 hover:text-green-600'
                  }`}
                  title="Lưu trạng thái Hiển thị"
                  disabled={loading}
                >
                  <CheckIcon className="h-5 w-5" />
                </button>
                <button
                  onClick={() => saveChangesHidden(comment.MaBinhLuan)}
                  className={`p-1.5 rounded ${
                    comment.TrangThai === 'hidden'
                      ? 'bg-red-100 text-red-600'
                      : 'text-gray-400 hover:bg-red-50 hover:text-red-600'
                  }`}
                  title="Lưu trạng thái Ẩn"
                  disabled={loading}
                >
                  <XMarkIcon className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Comment Content */}
            <div className="mb-4 pl-12 sm:pl-13"> {/* Indent content */}
              <p className="text-gray-700">{comment.NoiDung}</p>
               {comment.TrangThai === 'hidden' && comment.LyDoAn && (
                 <p className="text-xs text-red-600 mt-1">Lý do ẩn: {comment.LyDoAn}</p>
               )}
            </div>

            {/* Comment Details / Replies */}
            {comment.details.length > 0 && (
              <div className="ml-6 pl-4 border-l-2 border-gray-200 space-y-4">
                {comment.details.map((detail) => (
                  <div key={detail.ID} className="group relative">
                    <div className="flex items-start gap-2 text-sm">
                      <UserCircleIcon
                        className={`h-5 w-5 mt-0.5 flex-shrink-0 ${
                          detail.DoiTuongBinhLuan === 1
                            ? 'text-green-600' // Admin
                            : 'text-blue-600' // Customer
                        }`}
                      />
                      <div className="flex-grow">
                        <div className="flex items-center gap-2">
                          <span className="font-medium text-gray-800">
                            {detail.DoiTuongBinhLuan === 1
                              ? 'Phản hồi (QTV)'
                              : 'Khách hàng'}
                          </span>
                          <span className="text-gray-400 text-xs">
                            {new Date(detail.NgayBinhLuan).toLocaleDateString()}
                          </span>
                        </div>

                        {/* Editable Content or Display */}
                        {editingDetailId === detail.ID ? (
                          <textarea
                            value={editedDetailContent}
                            onChange={(e) => setEditedDetailContent(e.target.value)}
                            className="mt-1 p-1.5 border rounded w-full text-sm bg-white focus:outline-none focus:ring-1 focus:ring-blue-400"
                            rows="2"
                          />
                        ) : (
                          <p className="text-gray-600 mt-0.5">"{detail.NoiDung}"</p>
                        )}
                      </div>
                    </div>

                    {/* Edit/Delete controls for Admin replies */}
                    {detail.DoiTuongBinhLuan === 1 && (
                      <div className="absolute top-0 right-0 flex gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity duration-150">
                        {editingDetailId === detail.ID ? (
                          <>
                            <button
                              onClick={() => handleEditDetail(detail.ID)}
                              className="p-1 text-green-500 hover:text-green-700 disabled:text-gray-400"
                              title="Lưu thay đổi"
                              disabled={loading}
                            >
                              <CheckIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setEditingDetailId(null)}
                              className="p-1 text-gray-500 hover:text-gray-700 disabled:text-gray-400"
                              title="Hủy bỏ"
                              disabled={loading}
                            >
                              <XMarkIcon className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => {
                                setEditingDetailId(detail.ID);
                                setEditedDetailContent(detail.NoiDung);
                              }}
                              className="p-1 text-blue-500 hover:text-blue-700 disabled:text-gray-400"
                              title="Chỉnh sửa"
                              disabled={loading || editingDetailId !== null} // Disable if another edit is active
                            >
                              <PencilIcon className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteDetail(detail.ID)}
                              className="p-1 text-red-500 hover:text-red-700 disabled:text-gray-400"
                              title="Xóa phản hồi"
                              disabled={loading || editingDetailId !== null} // Disable if editing
                            >
                              <TrashIcon className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Admin Reply Input */}
            <div className="mt-4 pl-6">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyInputs[comment.MaBinhLuan] || ''}
                  onChange={(e) =>
                    setReplyInputs((prev) => ({
                      ...prev,
                      [comment.MaBinhLuan]: e.target.value,
                    }))
                  }
                  className="flex-1 p-2 border rounded bg-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
                  placeholder="Nhập phản hồi của quản trị viên..."
                  disabled={loading}
                />
                <button
                  onClick={() => handleSendReply(comment.MaBinhLuan)}
                  className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400 text-sm"
                  disabled={loading || !replyInputs[comment.MaBinhLuan]?.trim()}
                >
                  Gửi
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}