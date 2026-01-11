import React, { useState, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./../../context/AuthContext"; // Điều chỉnh đường dẫn nếu AuthContext ở src/context
import { Link } from "react-router-dom";
import {
  Star,
  Edit2,
  Send,
  Loader2,
  AlertCircle,
  ShoppingCart,
} from "lucide-react"; // Thêm ShoppingCart

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const RatingSummary = ({ productId }) => {
  const { user, token } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [starDistribution, setStarDistribution] = useState({
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  });
  const [totalReviews, setTotalReviews] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [userRating, setUserRating] = useState(0);
  const [userComment, setUserComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [reviewEligibilityMessage, setReviewEligibilityMessage] =
    useState(null); // State mới cho thông báo

  // ... (calculateSummary và fetchReviews giữ nguyên) ...
  const calculateSummary = (currentReviews) => {
    if (!Array.isArray(currentReviews) || currentReviews.length === 0) {
      setAverageRating(0);
      setTotalReviews(0);
      setStarDistribution({ 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 });
      return;
    }
    const total = currentReviews.length;
    setTotalReviews(total);
    const sum = currentReviews.reduce(
      (acc, review) => acc + (parseInt(review.SoSao, 10) || 0),
      0
    );
    setAverageRating(total > 0 ? sum / total : 0);

    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    currentReviews.forEach((review) => {
      const soSaoNumber = parseInt(review.SoSao, 10);
      if (soSaoNumber >= 1 && soSaoNumber <= 5) {
        distribution[soSaoNumber]++;
      }
    });
    setStarDistribution(distribution);
  };

  const fetchReviews = async () => {
    if (!productId) {
      setError("Product ID không tồn tại để tải đánh giá.");
      setLoading(false);
      calculateSummary([]);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_URL}/danhgias/${productId}`);
      let actualReviewsArray = [];
      if (response.data && Array.isArray(response.data)) {
        actualReviewsArray = response.data;
      } else if (
        response.data &&
        response.data.data &&
        Array.isArray(response.data.data)
      ) {
        // Thêm check nếu API trả về dạng { success: true, data: [] }
        actualReviewsArray = response.data.data;
      } else {
        console.warn("API for reviews did not return an array:", response.data);
      }
      setReviews(
        actualReviewsArray.sort(
          (a, b) => new Date(b.NgayDanhGia) - new Date(a.NgayDanhGia)
        )
      );
      calculateSummary(actualReviewsArray);
    } catch (err) {
      console.error("Error fetching reviews:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Không thể tải danh sách đánh giá."
      );
      setReviews([]);
      calculateSummary([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const handleStarClick = (rating) => {
    setUserRating(rating);
    if (submitError) setSubmitError(null);
    if (reviewEligibilityMessage) setReviewEligibilityMessage(null); // Xóa thông báo khi người dùng tương tác
  };

  const handleUserCommentChange = (e) => {
    setUserComment(e.target.value);
    if (submitError) setSubmitError(null);
    if (reviewEligibilityMessage) setReviewEligibilityMessage(null);
  };

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    setReviewEligibilityMessage(null); // Reset thông báo trước khi submit

    if (!user) {
      setSubmitError("Vui lòng đăng nhập để đánh giá.");
      return;
    }
    if (userRating === 0) {
      setSubmitError("Vui lòng chọn số sao đánh giá.");
      return;
    }
    if (!userComment.trim()) {
      setSubmitError("Vui lòng nhập nội dung nhận xét.");
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const payload = {
        MaSanPham: productId,
        SoSao: userRating,
        BinhLuan: userComment,
      };

      await axios.post(`${API_URL}/danhgias`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Đánh giá của bạn đã được gửi thành công!");
      setUserRating(0);
      setUserComment("");
      setShowReviewForm(false);
      await fetchReviews();
    } catch (err) {
      console.error("Error submitting review:", err);
      const errorMessage =
        err.response?.data?.message ||
        "Lỗi khi gửi đánh giá. Vui lòng thử lại.";
      // Kiểm tra các thông báo lỗi cụ thể từ backend
      if (errorMessage === "Khách hàng chưa mua sản phẩm này") {
        setReviewEligibilityMessage(
          "Bạn cần mua sản phẩm này để có thể đánh giá."
        );
        setShowReviewForm(false); // Có thể ẩn form đi
      } else if (errorMessage === "Khách hàng đã đánh giá sản phẩm này") {
        setReviewEligibilityMessage("Bạn đã đánh giá sản phẩm này rồi.");
        setShowReviewForm(false); // Có thể ẩn form đi
      } else {
        setSubmitError(errorMessage); // Lỗi chung khác hiển thị trong form
      }
    } finally {
      setIsSubmitting(false);
    }
  };
  // ... (phần render loading và error giữ nguyên) ...
  if (loading) {
    return (
      <div className="py-6 text-center text-slate-500">
        <Loader2 size={24} className="animate-spin inline mr-2" />
        Đang tải đánh giá...
      </div>
    );
  }

  if (error && reviews.length === 0) {
    return (
      <div className="py-6 text-center text-red-600 bg-red-50 p-4 rounded-lg shadow">
        <AlertCircle size={20} className="inline mr-2" />
        {error}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Phần tổng quan đánh giá */}
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 sm:gap-6">
        {totalReviews > 0 ? (
          <>
            <div className="text-center sm:text-left">
              <div className="text-5xl font-bold text-slate-800">
                {averageRating.toFixed(1)}
              </div>
              <div className="flex mt-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={20}
                    className={`
                    ${
                      i < Math.round(averageRating)
                        ? "text-amber-400 fill-amber-400"
                        : "text-slate-300 fill-slate-300"
                    }`}
                  />
                ))}
              </div>
              <div className="text-sm text-slate-500 mt-1">
                {totalReviews} đánh giá
              </div>
            </div>

            <div className="w-full sm:flex-1 space-y-1.5">
              {[5, 4, 3, 2, 1].map((starValue) => (
                <div
                  key={starValue}
                  className="flex items-center gap-2 text-sm"
                >
                  <span className="w-12 text-slate-600 flex items-center justify-end">
                    {starValue}{" "}
                    <Star
                      size={14}
                      className="ml-1 text-amber-400 fill-amber-400"
                    />
                  </span>
                  <div className="flex-1 bg-slate-200 rounded-full h-2.5">
                    <div
                      className="bg-amber-400 h-2.5 rounded-full transition-all duration-300"
                      style={{
                        width: `${
                          totalReviews > 0
                            ? (starDistribution[starValue] / totalReviews) * 100
                            : 0
                        }%`,
                      }}
                      aria-hidden="true"
                    ></div>
                  </div>
                  <span className="w-8 text-xs text-slate-500 text-right">
                    {starDistribution[starValue] || 0}
                  </span>
                </div>
              ))}
            </div>
          </>
        ) : (
          !error && (
            <p className="text-slate-500 text-sm w-full text-center py-4">
              Chưa có đánh giá nào cho sản phẩm này.
            </p>
          )
        )}
      </div>

      {/* Nút và Form viết đánh giá */}
      {user ? (
        <div className="pt-6 border-t border-slate-200">
          {/* Hiển thị thông báo về điều kiện đánh giá NẾU CÓ */}
          {reviewEligibilityMessage && (
            <div className="mb-4 p-3 bg-yellow-50 text-yellow-700 border-l-4 border-yellow-400 rounded-md flex items-center gap-2 shadow text-sm">
              <AlertCircle size={20} /> {reviewEligibilityMessage}
            </div>
          )}

          {/* Chỉ hiển thị nút "Viết đánh giá" nếu không có thông báo cản trở */}
          {!reviewEligibilityMessage && (
            <button
              onClick={() => {
                setShowReviewForm(!showReviewForm);
                if (submitError) setSubmitError(null); // Xóa lỗi form khi mở/đóng
              }}
              aria-expanded={showReviewForm}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors text-sm"
            >
              <Edit2 size={18} />{" "}
              {showReviewForm
                ? "Đóng Biểu Mẫu Đánh Giá"
                : "Viết Đánh Giá Của Bạn"}
            </button>
          )}

          {showReviewForm &&
            !reviewEligibilityMessage && ( // Chỉ hiển thị form nếu được phép và không có thông báo cản trở
              <form
                onSubmit={handleSubmitReview}
                className="mt-4 space-y-4 p-4 bg-slate-50 rounded-lg border border-slate-200 shadow-sm animate-fadeIn"
              >
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">
                    Đánh giá của bạn (chọn số sao):
                  </label>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, index) => {
                      const ratingValue = index + 1;
                      return (
                        <button
                          type="button"
                          key={ratingValue}
                          onClick={() => handleStarClick(ratingValue)}
                          className={`p-1 rounded-full transition-all duration-150 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-1
                                        ${
                                          ratingValue <= userRating
                                            ? "text-amber-400 hover:text-amber-500 focus:ring-amber-500"
                                            : "text-slate-300 hover:text-slate-400 focus:ring-slate-400"
                                        }`}
                          aria-label={`Đánh giá ${ratingValue} sao`}
                          title={`Đánh giá ${ratingValue} sao`}
                        >
                          <Star
                            size={28}
                            fill={
                              ratingValue <= userRating
                                ? "currentColor"
                                : "none"
                            }
                            strokeWidth={1.5}
                          />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label
                    htmlFor="userComment"
                    className="block text-sm font-medium text-slate-700 mb-1.5"
                  >
                    Nhận xét của bạn:
                  </label>
                  <textarea
                    id="userComment"
                    value={userComment}
                    onChange={handleUserCommentChange}
                    rows="4"
                    placeholder="Sản phẩm này tuyệt vời/chưa tốt ở điểm nào..."
                    className="w-full p-2.5 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 text-sm"
                  />
                </div>
                {submitError && (
                  <p className="text-sm text-red-600 bg-red-50 p-2 rounded-md">
                    <AlertCircle size={16} className="inline mr-1" />
                    {submitError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-70 flex items-center text-sm min-w-[150px] justify-center"
                >
                  {isSubmitting ? (
                    <Loader2 size={18} className="animate-spin mr-2" />
                  ) : (
                    <Send size={16} className="mr-2" />
                  )}
                  {isSubmitting ? "Đang gửi..." : "Gửi Đánh Giá"}
                </button>
              </form>
            )}
        </div>
      ) : (
        <p className="mt-6 pt-6 border-t border-slate-200 text-center text-sm text-slate-600">
          Vui lòng{" "}
          <Link
            to="/login"
            state={{ from: window.location.pathname }}
            className="text-blue-600 hover:underline font-medium"
          >
            đăng nhập
          </Link>{" "}
          để gửi đánh giá.
        </p>
      )}

      {/* Hiển thị danh sách các đánh giá đã có */}
      {/* ... (Phần này giữ nguyên) ... */}
      {reviews.length > 0 && (
        <div className="mt-8 pt-6 border-t border-slate-200 space-y-6">
          <h3 className="text-lg font-semibold text-slate-700">
            Các đánh giá khác:
          </h3>
          {reviews.map((review) => (
            <div
              key={review.MaDanhGia}
              className="flex gap-3 pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
            >
              <div
                className="w-10 h-10 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-semibold text-lg flex-shrink-0"
                title={review.TenKH || "Người dùng"}
              >
                {review.TenKhachHang
                  ? review.TenKhachHang.charAt(0).toUpperCase()
                  : review.TenKH
                  ? review.TenKH.charAt(0).toUpperCase()
                  : "?"}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-slate-800">
                    {review.TenKhachHang ||
                      review.TenKH ||
                      "Người dùng ẩn danh"}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(review.NgayDanhGia).toLocaleDateString("vi-VN", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </span>
                </div>
                <div className="flex my-1">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      size={16}
                      className={`${
                        i < (parseInt(review.SoSao, 10) || 0)
                          ? "text-amber-400 fill-amber-400"
                          : "text-slate-300 fill-slate-300"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                  {review.BinhLuan}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RatingSummary;
