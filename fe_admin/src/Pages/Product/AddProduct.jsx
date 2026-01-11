import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Save, XCircle, ImagePlus, Loader2, AlertCircle } from "lucide-react";

// ✅ SỬA LỖI API: Sử dụng đúng port backend
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const AddProduct = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]); // <<<<<<<<<<< NEW STATE FOR BRANDS
    const [isLoading, setIsLoading] = useState(false);
    const [formError, setFormError] = useState(null);

    const [formData, setFormData] = useState({
        TenSanPham: "",
        MoTaNgan: "",
        MaDanhMuc: "",
        Gia: "",
        ThuongHieu: "", // Sẽ lưu TenThuongHieu hoặc MaThuongHieu tùy bạn quyết định
        HinhAnh: null,
        SanPhamTop: false,
        SanPhamUuDai: false,
        SoLuong: 0,
        hinhAnhFile: null,
    });

    const [chiTietSanPham, setChiTietSanPham] = useState({
        MoTaChiTiet: "",
        Video: "",
        CongSuatLamLanh: "", LoaiGas: "", CongNgheInverter: "", DienTichPhong: "",
        TinhNangNoiBat: "", KichThuocDanLanh: "", KichThuocDanNong: "",
        TrongLuongDanLanh: "", TrongLuongDanNong: "", XuatXu: "", ThoiGianBaoHanh: "",
        anh1File: null, anh2File: null, anh3File: null, anh4File: null,
    });

    const [imagePreviews, setImagePreviews] = useState({
        HinhAnh: null, Anh1: null, Anh2: null, Anh3: null, Anh4: null,
    });

    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                // Fetch Categories
                const categoriesResponse = await axios.get(`${API_URL}/danhmucs?isDeleted=0`);
                setCategories(categoriesResponse.data);
                if (categoriesResponse.data.length > 0) {
                    setFormData(prev => ({ ...prev, MaDanhMuc: categoriesResponse.data[0].MaDanhMuc }));
                }

                // Fetch Brands <<<<<<<<<<< FETCH BRANDS
                const brandsResponse = await axios.get(`${API_URL}/thuonghieus`); // Assuming this endpoint returns non-deleted brands
                setBrands(brandsResponse.data);
                // Optionally, set a default brand if needed, though usually user selects
                // if (brandsResponse.data.length > 0) {
                //     setFormData(prev => ({ ...prev, ThuongHieu: brandsResponse.data[0].TenThuongHieu })); // Or MaThuongHieu
                // }

            } catch (error) {
                console.error("Error fetching initial data:", error);
                let errorMessage = "Không thể tải dữ liệu cần thiết.";
                if (error.config.url.includes("danhmucs")) {
                    errorMessage = "Không thể tải danh mục sản phẩm.";
                } else if (error.config.url.includes("thuonghieus")) {
                    errorMessage = "Không thể tải danh sách thương hiệu.";
                }
                setFormError(errorMessage);
            }
        };

        fetchInitialData();
    }, []); // Empty dependency array means this runs once on mount

    const handleInputChange = (e, formType = "main") => {
        const { name, value, type, checked } = e.target;
        const val = type === 'checkbox' ? checked : value;
        if (formType === "main") {
            setFormData(prev => ({ ...prev, [name]: val }));
        } else {
            setChiTietSanPham(prev => ({ ...prev, [name]: val }));
        }
        if (formError) setFormError(null);
    };

    const handleFileChange = (e, fieldNameState, previewField) => {
        const file = e.target.files[0];
        if (file) {
            if (fieldNameState.startsWith("anh")) {
                 setChiTietSanPham(prev => ({ ...prev, [fieldNameState]: file }));
            } else {
                setFormData(prev => ({ ...prev, [fieldNameState]: file }));
            }
            setImagePreviews(prev => ({ ...prev, [previewField]: URL.createObjectURL(file) }));
        }
    };

    const uploadFile = async (file, fieldNameOnServer) => {
        if (!file) return null;
        const formDataUpload = new FormData();
        formDataUpload.append(fieldNameOnServer, file);
        try {
            const response = await axios.post(`${API_URL}/api/upload`, formDataUpload, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            return response.data.files?.[fieldNameOnServer] || response.data.filePath;
        } catch (uploadError) {
            console.error(`Error uploading ${fieldNameOnServer}:`, uploadError);
            throw new Error(`Lỗi tải lên ảnh cho ${fieldNameOnServer}. ${uploadError.response?.data?.message || uploadError.message}`);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        setFormError(null);

        if (!formData.TenSanPham || !formData.Gia || !formData.MaDanhMuc || !formData.ThuongHieu) {
            setFormError("Vui lòng điền đầy đủ các trường bắt buộc: Tên sản phẩm, Giá, Danh mục, Thương hiệu.");
            setIsLoading(false);
            return;
        }
        if (parseFloat(formData.Gia) <= 0) {
            setFormError("Giá sản phẩm phải lớn hơn 0.");
            setIsLoading(false);
            return;
        }
        if (!formData.hinhAnhFile) {
            setFormError("Vui lòng chọn ảnh đại diện cho sản phẩm.");
            setIsLoading(false);
            return;
        }

        try {
            const uploadedHinhAnhPath = await uploadFile(formData.hinhAnhFile, "AnhSanPham");
            if (!uploadedHinhAnhPath) {
                throw new Error("Lỗi tải lên ảnh đại diện sản phẩm.");
            }

            const productPayload = {
                TenSanPham: formData.TenSanPham,
                MoTaNgan: formData.MoTaNgan,
                MaDanhMuc: formData.MaDanhMuc,
                Gia: parseFloat(formData.Gia),
                ThuongHieu: formData.ThuongHieu, // <<<<< This will now be the selected brand value
                HinhAnh: uploadedHinhAnhPath,
                SanPhamTop: formData.SanPhamTop,
                SanPhamUuDai: formData.SanPhamUuDai,
                SoLuong: parseInt(formData.SoLuong, 10) || 0,
            };

            const productResponse = await axios.post(`${API_URL}/sanphams`, productPayload);
            const maSanPham = productResponse.data?.data?.MaSanPham;

            if (maSanPham) {
                const detailPayloadToSend = {
                    MaSanPham: maSanPham,
                    MoTaChiTiet: chiTietSanPham.MoTaChiTiet,
                    Video: chiTietSanPham.Video,
                    CongSuatLamLanh: chiTietSanPham.CongSuatLamLanh, LoaiGas: chiTietSanPham.LoaiGas,
                    CongNgheInverter: chiTietSanPham.CongNgheInverter, DienTichPhong: chiTietSanPham.DienTichPhong,
                    TinhNangNoiBat: chiTietSanPham.TinhNangNoiBat, KichThuocDanLanh: chiTietSanPham.KichThuocDanLanh,
                    KichThuocDanNong: chiTietSanPham.KichThuocDanNong, TrongLuongDanLanh: chiTietSanPham.TrongLuongDanLanh,
                    TrongLuongDanNong: chiTietSanPham.TrongLuongDanNong, XuatXu: chiTietSanPham.XuatXu,
                    ThoiGianBaoHanh: chiTietSanPham.ThoiGianBaoHanh,
                    Anh1: null, Anh2: null, Anh3: null, Anh4: null,
                };

                if (chiTietSanPham.anh1File) detailPayloadToSend.Anh1 = await uploadFile(chiTietSanPham.anh1File, "Anh1");
                if (chiTietSanPham.anh2File) detailPayloadToSend.Anh2 = await uploadFile(chiTietSanPham.anh2File, "Anh2");
                if (chiTietSanPham.anh3File) detailPayloadToSend.Anh3 = await uploadFile(chiTietSanPham.anh3File, "Anh3");
                if (chiTietSanPham.anh4File) detailPayloadToSend.Anh4 = await uploadFile(chiTietSanPham.anh4File, "Anh4");

                const hasDetailInfo = Object.values(detailPayloadToSend).some((value, index) => index > 0 && value !== null && value !== "");
                if (hasDetailInfo) {
                    await axios.post(`${API_URL}/chitietsanphams`, detailPayloadToSend);
                }
            }

            alert("Sản phẩm đã được thêm thành công!");
            navigate("/admin/product-management");

        } catch (error) {
            console.error("Lỗi khi lưu sản phẩm:", error);
            setFormError(error.response?.data?.message || error.message || "Có lỗi xảy ra khi lưu sản phẩm.");
        } finally {
            setIsLoading(false);
        }
    };

    const renderInputField = (label, name, value, onChange, placeholder = "", type = "text", formType = "main", required = false, options = null) => (
        <div className="mb-4">
            <label htmlFor={`${formType}-${name}`} className="block text-sm font-medium text-slate-700 mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {type === "textarea" ? (
                <textarea
                    id={`${formType}-${name}`} name={name} value={value} onChange={(e) => onChange(e, formType)}
                    placeholder={placeholder} rows="3"
                    className="w-full p-2.5 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition"
                />
            ) : type === "select" ? (
                <select
                    id={`${formType}-${name}`} name={name} value={value} onChange={(e) => onChange(e, formType)}
                    className="w-full p-2.5 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                    required={required}
                >
                    <option value="">-- Chọn {label.toLowerCase()} --</option>
                    {/* Options should be an array of { value: string, label: string } */}
                    {options?.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
            ) : type === "checkbox" ? (
                 <label className="flex items-center space-x-2 cursor-pointer py-2">
                    <input type="checkbox" id={`${formType}-${name}`} name={name} checked={!!value} onChange={(e) => onChange(e, formType)}
                        className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-slate-700">{label}</span>
                </label>
            ) : (
                <input
                    type={type} id={`${formType}-${name}`} name={name} value={value} onChange={(e) => onChange(e, formType)}
                    placeholder={placeholder} required={required}
                    className="w-full p-2.5 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition"
                    min={type === 'number' ? '0' : undefined}
                />
            )}
        </div>
    );

    const renderImageUpload = (label, stateFileField, previewSrc, onChangeCallback) => (
        <div className="mb-4 p-4 border border-dashed border-slate-300 rounded-lg text-center">
            <label className="block text-sm font-medium text-slate-700 mb-2">{label}</label>
            <div className="mt-1 flex justify-center px-6 pt-5 pb-6 ">
                <div className="space-y-1 text-center">
                    {previewSrc ? (
                        <img src={previewSrc} alt="Preview" className="mx-auto h-32 w-32 object-contain rounded-md" />
                    ) : (
                        <ImagePlus size={48} className="mx-auto text-slate-400" />
                    )}
                    <div className="flex text-sm text-slate-600 justify-center">
                        <label
                            htmlFor={stateFileField}
                            className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                        >
                            <span>Tải lên một tệp</span>
                            <input id={stateFileField} name={stateFileField} type="file" className="sr-only" onChange={onChangeCallback} accept="image/*" />
                        </label>
                    </div>
                    <p className="text-xs text-slate-500">PNG, JPG, GIF,... tối đa 2MB</p>
                </div>
            </div>
        </div>
    );

    return (
        <div className="p-4 sm:p-6 bg-slate-50 min-h-screen">
            <header className="mb-6 flex justify-between items-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">Thêm Sản Phẩm Điều Hòa Mới</h1>
                <Link to="/admin/product-management" className="text-sm text-blue-600 hover:underline">
                    ← Quay lại danh sách
                </Link>
            </header>

            {formError && (
                <div className="mb-6 p-3 bg-red-100 text-red-700 border-l-4 border-red-500 rounded-md flex items-center gap-2 shadow">
                    <AlertCircle size={20} /> {formError}
                </div>
            )}

            <form onSubmit={handleSave} className="bg-white p-6 sm:p-8 rounded-xl shadow-lg space-y-8">
                <fieldset className="border border-slate-300 p-5 rounded-lg">
                    <legend className="text-lg font-semibold text-blue-700 px-2 -my-3 bg-white inline-block relative">Thông Tin Cơ Bản</legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mt-3">
                        {renderInputField("Tên Sản Phẩm", "TenSanPham", formData.TenSanPham, handleInputChange, "VD: Điều Hòa CoolMax Inverter 1.5HP", "text", "main", true)}
                        
                        {/* MODIFIED BRAND FIELD TO BE A SELECT DROPDOWN */}
                        {renderInputField(
                            "Thương Hiệu",
                            "ThuongHieu", // This field in formData will store the selected brand value
                            formData.ThuongHieu,
                            handleInputChange,
                            "",
                            "select", // Type is select
                            "main",
                            true, // Required
                            brands.map(brand => ({ // Map brands to options format
                                // Decide if you want to store MaThuongHieu or TenThuongHieu
                                // Storing TenThuongHieu for simplicity as per "ko cần khóa ngoại"
                                // If you want to store MaThuongHieu, change value to brand.MaThuongHieu
                                value: brand.TenThuongHieu, // Or brand.MaThuongHieu
                                label: brand.TenThuongHieu
                            }))
                        )}

                        {renderInputField("Giá (VND)", "Gia", formData.Gia, handleInputChange, "VD: 12500000", "number", "main", true)}
                        {renderInputField("Danh Mục", "MaDanhMuc", formData.MaDanhMuc, handleInputChange, "", "select", "main", true, categories.map(c => ({ value: c.MaDanhMuc, label: c.TenDanhMuc })))}
                        {renderInputField("Số Lượng Tồn Kho", "SoLuong", formData.SoLuong, handleInputChange, "VD: 50", "number", "main")}
                        <div className="md:col-span-2">
                           {renderInputField("Mô Tả Ngắn", "MoTaNgan", formData.MoTaNgan, handleInputChange, "Mô tả ngắn gọn, nổi bật về sản phẩm...", "textarea", "main")}
                        </div>
                        <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-x-6">
                           {renderInputField("Sản Phẩm Nổi Bật", "SanPhamTop", formData.SanPhamTop, handleInputChange, "", "checkbox", "main")}
                           {renderInputField("Sản Phẩm Ưu Đãi", "SanPhamUuDai", formData.SanPhamUuDai, handleInputChange, "", "checkbox", "main")}
                        </div>
                        <div className="md:col-span-2">
                           {renderImageUpload("Ảnh Đại Diện Sản Phẩm*", "hinhAnhFile", imagePreviews.HinhAnh, (e) => handleFileChange(e, "hinhAnhFile", "HinhAnh"))}
                        </div>
                    </div>
                </fieldset>

                {/* Product Detail Section (KEEP AS IS) */}
                <fieldset className="border border-slate-300 p-5 rounded-lg">
                    <legend className="text-lg font-semibold text-blue-700 px-2 -my-3 bg-white inline-block relative">Thông Số Kỹ Thuật Chi Tiết</legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-1 mt-3">
                        {renderInputField("Công Suất Làm Lạnh (BTU/HP)", "CongSuatLamLanh", chiTietSanPham.CongSuatLamLanh, handleInputChange, "VD: 9000 BTU / 1 HP", "text", "detail")}
                        {renderInputField("Loại Gas Sử Dụng", "LoaiGas", chiTietSanPham.LoaiGas, handleInputChange, "VD: R32, R410A", "text", "detail")}
                        {renderInputField("Công Nghệ Inverter", "CongNgheInverter", chiTietSanPham.CongNgheInverter, handleInputChange, "VD: Có, Không, Dual Inverter", "text", "detail")}
                        {renderInputField("Diện Tích Phòng Phù Hợp (m²)", "DienTichPhong", chiTietSanPham.DienTichPhong, handleInputChange, "VD: Dưới 15m², 15-20m²", "text", "detail")}
                        {renderInputField("Kích Thước Dàn Lạnh (CxRxS cm)", "KichThuocDanLanh", chiTietSanPham.KichThuocDanLanh, handleInputChange, "VD: 29x80x20", "text", "detail")}
                        {renderInputField("Kích Thước Dàn Nóng (CxRxS cm)", "KichThuocDanNong", chiTietSanPham.KichThuocDanNong, handleInputChange, "VD: 55x70x28", "text", "detail")}
                        {renderInputField("Trọng Lượng Dàn Lạnh (kg)", "TrongLuongDanLanh", chiTietSanPham.TrongLuongDanLanh, handleInputChange, "VD: 8.5", "text", "detail")}
                        {renderInputField("Trọng Lượng Dàn Nóng (kg)", "TrongLuongDanNong", chiTietSanPham.TrongLuongDanNong, handleInputChange, "VD: 22", "text", "detail")}
                        {renderInputField("Xuất Xứ", "XuatXu", chiTietSanPham.XuatXu, handleInputChange, "VD: Thái Lan, Việt Nam", "text", "detail")}
                        {renderInputField("Thời Gian Bảo Hành", "ThoiGianBaoHanh", chiTietSanPham.ThoiGianBaoHanh, handleInputChange, "VD: 24 tháng, Máy nén 10 năm", "text", "detail")}
                        {renderInputField("Link Video (YouTube, Vimeo)", "Video", chiTietSanPham.Video, handleInputChange, "Dán link video vào đây", "url", "detail")}
                        <div className="md:col-span-2 lg:col-span-3">
                            {renderInputField("Tính Năng Nổi Bật (cách nhau bởi dấu phẩy)", "TinhNangNoiBat", chiTietSanPham.TinhNangNoiBat, handleInputChange, "VD: Khử mùi, Lọc bụi PM2.5, Hẹn giờ thông minh", "textarea", "detail")}
                        </div>
                        <div className="md:col-span-2 lg:col-span-3">
                            {renderInputField("Mô Tả Chi Tiết Sản Phẩm", "MoTaChiTiet", chiTietSanPham.MoTaChiTiet, handleInputChange, "Mô tả đầy đủ các tính năng, công nghệ...", "textarea", "detail")}
                        </div>

                        <div className="md:col-span-2 lg:col-span-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-4">
                            {renderImageUpload("Ảnh Chi Tiết 1", "anh1File", imagePreviews.Anh1, (e) => handleFileChange(e, "anh1File", "Anh1"))}
                            {renderImageUpload("Ảnh Chi Tiết 2", "anh2File", imagePreviews.Anh2, (e) => handleFileChange(e, "anh2File", "Anh2"))}
                            {renderImageUpload("Ảnh Chi Tiết 3", "anh3File", imagePreviews.Anh3, (e) => handleFileChange(e, "anh3File", "Anh3"))}
                            {renderImageUpload("Ảnh Chi Tiết 4", "anh4File", imagePreviews.Anh4, (e) => handleFileChange(e, "anh4File", "Anh4"))}
                        </div>
                    </div>
                </fieldset>

                <div className="flex justify-end gap-4 pt-4">
                    <button
                        type="button"
                        onClick={() => navigate("/admin/product-management")}
                        className="px-6 py-2.5 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
                    >
                        <XCircle size={18} className="inline mr-1.5" /> Hủy Bỏ
                    </button>
                    <button
                        type="submit"
                        disabled={isLoading}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center transition disabled:opacity-70 min-w-[150px]"
                    >
                        {isLoading ? <Loader2 size={18} className="animate-spin mr-1.5" /> : <Save size={18} className="mr-1.5" />}
                        {isLoading ? "Đang Lưu..." : "Lưu Sản Phẩm"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default AddProduct;