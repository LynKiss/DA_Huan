import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, useParams, Link } from "react-router-dom";
import { Save, XCircle, ImagePlus, Loader2, AlertCircle } from "lucide-react";

// ✅ SỬA LỖI API: Sử dụng đúng port backend
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3001";

const UpdateProduct = () => {
    const { id: productId } = useParams();
    const navigate = useNavigate();
    const [categories, setCategories] = useState([]);
    const [brands, setBrands] = useState([]); // <<<<<<<<<<< NEW STATE FOR BRANDS
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const [formError, setFormError] = useState(null);

    const [formData, setFormData] = useState({
        MaSanPham: productId, TenSanPham: "", MoTaNgan: "", MaDanhMuc: "", Gia: "", ThuongHieu: "",
        HinhAnh: null, SanPhamTop: false, SanPhamUuDai: false, SoLuong: 0,
        hinhAnhFile: null,
    });

    const [chiTietSanPham, setChiTietSanPham] = useState({
        MaChiTiet: null, MoTaChiTiet: "", Video: "", CongSuatLamLanh: "", LoaiGas: "", CongNgheInverter: "",
        DienTichPhong: "", TinhNangNoiBat: "", KichThuocDanLanh: "", KichThuocDanNong: "",
        TrongLuongDanLanh: "", TrongLuongDanNong: "", XuatXu: "", ThoiGianBaoHanh: "",
        Anh1: null, Anh2: null, Anh3: null, Anh4: null,
        anh1File: null, anh2File: null, anh3File: null, anh4File: null,
    });

    const [imagePreviews, setImagePreviews] = useState({
        HinhAnh: null, Anh1: null, Anh2: null, Anh3: null, Anh4: null,
    });

    useEffect(() => {
        const fetchData = async () => {
            setIsFetching(true);
            setFormError(null);
            try {
                // Fetch categories, product, product details, and brands concurrently
                const [categoriesRes, productRes, productDetailRes, brandsRes] = await Promise.all([
                    axios.get(`${API_URL}/danhmucs?isDeleted=0`),
                    axios.get(`${API_URL}/sanphams/${productId}`),
                    axios.get(`${API_URL}/chitietsanphams/get-by-productId/${productId}`),
                    axios.get(`${API_URL}/thuonghieus`) // <<<<<<<<<<< FETCH BRANDS
                ]);

                setCategories(categoriesRes.data);
                setBrands(brandsRes.data); // <<<<<<<<<<< SET BRANDS STATE

                if (productRes.data) {
                    setFormData(prev => ({
                        ...prev, ...productRes.data,
                        Gia: productRes.data.Gia || '',
                        SoLuong: productRes.data.SoLuong || 0,
                        SanPhamTop: !!productRes.data.SanPhamTop,
                        SanPhamUuDai: !!productRes.data.SanPhamUuDai,
                        // ThuongHieu will be set from productRes.data
                        hinhAnhFile: null
                    }));
                    if (productRes.data.HinhAnh) {
                        setImagePreviews(prev => ({ ...prev, HinhAnh: `${API_URL}${productRes.data.HinhAnh}` }));
                    }
                } else {
                    throw new Error("Không tìm thấy thông tin sản phẩm.");
                }

                if (productDetailRes.data && productDetailRes.data.length > 0) {
                    const detailData = productDetailRes.data[0];
                    setChiTietSanPham(prev => ({
                        ...prev, ...detailData,
                        anh1File: null, anh2File: null, anh3File: null, anh4File: null
                    }));
                    const newDetailPreviews = {};
                    ['Anh1', 'Anh2', 'Anh3', 'Anh4'].forEach(key => {
                        if (detailData[key]) newDetailPreviews[key] = `${API_URL}${detailData[key]}`;
                    });
                    setImagePreviews(prev => ({ ...prev, ...newDetailPreviews }));
                } else {
                     setChiTietSanPham(prev => ({...prev, MaChiTiet: null}));
                }

            } catch (error) {
                console.error("Lỗi khi tải dữ liệu sản phẩm:", error);
                let errorMessage = "Không thể tải dữ liệu sản phẩm để cập nhật.";
                if (error.response?.data?.message) {
                    errorMessage = error.response.data.message;
                } else if (error.message) {
                    errorMessage = error.message;
                }
                if (error.config?.url.includes("thuonghieus")) {
                     errorMessage += " (Lỗi tải danh sách thương hiệu)";
                }
                setFormError(errorMessage);
            } finally {
                setIsFetching(false);
            }
        };
        if (productId) fetchData();
    }, [productId]);


    const handleInputChange = (e, formType = "main") => {
        const { name, value, type, checked } = e.target;
        const val = type === 'checkbox' ? checked : (type === 'number' && value !== '' ? parseFloat(value) : value) ;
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
            // When a new file is selected, clear the existing image path for that field
            // to ensure the new file takes precedence during upload.
            if (fieldNameState.startsWith("anh")) { // For Anh1File, Anh2File etc. in chiTietSanPham
                 setChiTietSanPham(prev => ({
                    ...prev,
                    [fieldNameState]: file, // Set the new file object
                    [previewField]: null    // Clear the old path from chiTietSanPham (e.g., Anh1: null)
                }));
            } else { // For hinhAnhFile in formData
                setFormData(prev => ({
                    ...prev,
                    [fieldNameState]: file, // Set the new file object
                    HinhAnh: null          // Clear the old HinhAnh path from formData
                }));
            }
            // Update the preview with the new local file URL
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

    const handleUpdate = async (e) => {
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

        try {
            const productPayload = {
                TenSanPham: formData.TenSanPham,
                MoTaNgan: formData.MoTaNgan,
                MaDanhMuc: formData.MaDanhMuc,
                Gia: parseFloat(formData.Gia),
                ThuongHieu: formData.ThuongHieu,
                HinhAnh: formData.HinhAnh,
                SanPhamTop: formData.SanPhamTop,
                SanPhamUuDai: formData.SanPhamUuDai,
                SoLuong: parseInt(formData.SoLuong, 10) || 0,
            };

            // Only upload and update HinhAnh if a new file was selected
            if (formData.hinhAnhFile) {
                productPayload.HinhAnh = await uploadFile(formData.hinhAnhFile, "AnhSanPham");
            }

            await axios.put(`${API_URL}/sanphams/${productId}`, productPayload);

            const detailPayloadToSend = {
                MaSanPham: productId,
                MoTaChiTiet: chiTietSanPham.MoTaChiTiet,
                Video: chiTietSanPham.Video,
                CongSuatLamLanh: chiTietSanPham.CongSuatLamLanh, LoaiGas: chiTietSanPham.LoaiGas,
                CongNgheInverter: chiTietSanPham.CongNgheInverter, DienTichPhong: chiTietSanPham.DienTichPhong,
                TinhNangNoiBat: chiTietSanPham.TinhNangNoiBat, KichThuocDanLanh: chiTietSanPham.KichThuocDanLanh,
                KichThuocDanNong: chiTietSanPham.KichThuocDanNong, TrongLuongDanLanh: chiTietSanPham.TrongLuongDanLanh,
                TrongLuongDanNong: chiTietSanPham.TrongLuongDanNong, XuatXu: chiTietSanPham.XuatXu,
                ThoiGianBaoHanh: chiTietSanPham.ThoiGianBaoHanh,
                Anh1: chiTietSanPham.Anh1, Anh2: chiTietSanPham.Anh2,
                Anh3: chiTietSanPham.Anh3, Anh4: chiTietSanPham.Anh4,
            };

            if (chiTietSanPham.anh1File) detailPayloadToSend.Anh1 = await uploadFile(chiTietSanPham.anh1File, "Anh1");
            if (chiTietSanPham.anh2File) detailPayloadToSend.Anh2 = await uploadFile(chiTietSanPham.anh2File, "Anh2");
            if (chiTietSanPham.anh3File) detailPayloadToSend.Anh3 = await uploadFile(chiTietSanPham.anh3File, "Anh3");
            if (chiTietSanPham.anh4File) detailPayloadToSend.Anh4 = await uploadFile(chiTietSanPham.anh4File, "Anh4");

            if (chiTietSanPham.MaChiTiet) {
                await axios.put(`${API_URL}/chitietsanphams/${chiTietSanPham.MaChiTiet}`, detailPayloadToSend);
            } else {
                const hasMeaningfulDetailData = Object.entries(detailPayloadToSend).some(([key, value]) => {
                    return key !== 'MaSanPham' && value !== null && value !== "" && value !== undefined;
                });
                if (hasMeaningfulDetailData) {
                    await axios.post(`${API_URL}/chitietsanphams`, detailPayloadToSend);
                }
            }

            alert("Sản phẩm đã được cập nhật thành công!");
            navigate("/admin/product-management");

        } catch (error) {
            console.error("Lỗi khi cập nhật sản phẩm:", error);
             setFormError(error.response?.data?.message || error.message || "Có lỗi xảy ra khi cập nhật sản phẩm.");
        } finally {
            setIsLoading(false);
        }
    };

    const renderInputField = (label, name, value, onChange, placeholder = "", type = "text", formType = "main", required = false, options = null) => (
        <div className="mb-4">
            <label htmlFor={`${formType}-${name}-update`} className="block text-sm font-medium text-slate-700 mb-1">
                {label} {required && <span className="text-red-500">*</span>}
            </label>
            {type === "textarea" ? (
                <textarea
                    id={`${formType}-${name}-update`} name={name} value={value || ''} onChange={(e) => onChange(e, formType)}
                    placeholder={placeholder} rows="3"
                    className="w-full p-2.5 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition"
                />
            ) : type === "select" ? (
                <select
                    id={`${formType}-${name}-update`} name={name} value={value || ''} onChange={(e) => onChange(e, formType)}
                    className="w-full p-2.5 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 transition bg-white"
                    required={required}
                >
                    <option value="">-- Chọn {label.toLowerCase()} --</option>
                    {options?.map(opt => <option key={opt.value} value={opt.value}>{opt.label}</option>)}
                </select>
            ) : type === "checkbox" ? (
                 <label className="flex items-center space-x-2 cursor-pointer py-2">
                    <input type="checkbox" id={`${formType}-${name}-update`} name={name} checked={!!value} onChange={(e) => onChange(e, formType)}
                        className="h-4 w-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-slate-700">{label}</span>
                </label>
            ) : (
                <input
                    type={type} id={`${formType}-${name}-update`} name={name} value={value === null || value === undefined ? (type === 'number' ? '' : '') : value} onChange={(e) => onChange(e, formType)}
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
                            htmlFor={`${stateFileField}-update`}
                            className="relative cursor-pointer bg-white rounded-md font-medium text-blue-600 hover:text-blue-500 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-blue-500"
                        >
                            <span>{previewSrc ? "Thay đổi ảnh" : "Tải lên một tệp"}</span>
                            <input id={`${stateFileField}-update`} name={stateFileField} type="file" className="sr-only" onChange={onChangeCallback} accept="image/*" />
                        </label>
                    </div>
                    <p className="text-xs text-slate-500">PNG, JPG, GIF,... tối đa 2MB</p>
                </div>
            </div>
        </div>
    );

    if (isFetching) {
        return <div className="p-6 text-center text-slate-600"><Loader2 size={32} className="animate-spin inline-block mr-2" /> Đang tải dữ liệu sản phẩm...</div>;
    }
    if (formError && !isFetching && (!formData.TenSanPham && !formData.MaSanPham)) { // Check if product data really failed to load
         return (
            <div className="p-6 text-center text-red-600 bg-red-50 rounded-lg shadow">
                <AlertCircle size={24} className="mx-auto mb-2" />
                {formError}
                <div className="mt-4">
                    <Link to="/admin/product-management" className="text-sm text-blue-600 hover:underline">
                        ← Quay lại danh sách
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="p-4 sm:p-6 bg-slate-50 min-h-screen">
            <header className="mb-6 flex justify-between items-center">
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-800">Cập Nhật Sản Phẩm Điều Hòa</h1>
                 <Link to="/admin/product-management" className="text-sm text-blue-600 hover:underline">
                    ← Quay lại danh sách
                </Link>
            </header>

            {formError && (
                <div className="mb-6 p-3 bg-red-100 text-red-700 border-l-4 border-red-500 rounded-md flex items-center gap-2 shadow">
                    <AlertCircle size={20} /> {formError}
                </div>
            )}

            <form onSubmit={handleUpdate} className="bg-white p-6 sm:p-8 rounded-xl shadow-lg space-y-8">
                 <fieldset className="border border-slate-300 p-5 rounded-lg">
                    <legend className="text-lg font-semibold text-blue-700 px-2 -my-3 bg-white inline-block relative">Thông Tin Cơ Bản (ID: {productId})</legend>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 mt-3">
                        {renderInputField("Tên Sản Phẩm", "TenSanPham", formData.TenSanPham, handleInputChange, "VD: Điều Hòa CoolMax Inverter 1.5HP", "text", "main", true)}
                        
                        {/* MODIFIED BRAND FIELD TO BE A SELECT DROPDOWN */}
                        {renderInputField(
                            "Thương Hiệu",
                            "ThuongHieu",
                            formData.ThuongHieu, // This should be pre-filled with the product's current brand
                            handleInputChange,
                            "",
                            "select",
                            "main",
                            true,
                            brands.map(brand => ({
                                value: brand.TenThuongHieu, // Or brand.MaThuongHieu if you store ID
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
                           {renderImageUpload("Ảnh Đại Diện Sản Phẩm", "hinhAnhFile", imagePreviews.HinhAnh, (e) => handleFileChange(e, "hinhAnhFile", "HinhAnh"))}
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
                        disabled={isLoading || isFetching}
                        className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium flex items-center justify-center transition disabled:opacity-70 min-w-[180px]"
                    >
                        {isLoading ? <Loader2 size={18} className="animate-spin mr-1.5" /> : <Save size={18} className="mr-1.5" />}
                        {isLoading ? "Đang Cập Nhật..." : "Lưu Thay Đổi"}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default UpdateProduct;