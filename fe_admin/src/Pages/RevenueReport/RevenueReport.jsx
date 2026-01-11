import { useEffect, useState, useRef } from "react";
import Chart from "chart.js/auto";
import { format } from "date-fns";
import { vi } from "date-fns/locale";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";

const RevenueReport = () => {
  const [reportData, setReportData] = useState({
    totalSales: 0,
    totalImports: 0,
    profit: 0,
    monthlyData: [],
  });
  const [rawSales, setRawSales] = useState([]);
  const [rawImports, setRawImports] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());

  const chartRef = useRef(null);
  const chartInstance = useRef(null);

  const formatCurrency = (amount) => {
    if (typeof amount !== "number" || isNaN(amount)) {
      return "0 ₫";
    }
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const [salesRes, importsRes] = await Promise.all([
          fetch("http://localhost:3001/hoadonbans"),
          fetch("http://localhost:3001/hoadonnhaps"),
        ]);

        if (!salesRes.ok || !importsRes.ok) {
          throw new Error("Không thể tải dữ liệu hóa đơn");
        }

        const allSales = await salesRes.json();
        const allImports = await importsRes.json();
        setRawSales(allSales || []);
        setRawImports(allImports || []);

        const completedSales = allSales.filter(
          (order) => order.TrangThai === "Hoàn thành"
        );
        const completedImports = allImports.filter(
          (importOrder) => importOrder.TrangThai === "Hoàn thành"
        );

        const totalSales = completedSales.reduce((sum, order) => {
          const orderTotal = Array.isArray(order.ChiTietHoaDon)
            ? order.ChiTietHoaDon.reduce(
                (orderSum, item) => orderSum + item.SoLuongBan * item.DonGiaBan,
                0
              )
            : 0;
          return sum + orderTotal;
        }, 0);

        const totalImports = completedImports.reduce((sum, importOrder) => {
          const importTotal = Array.isArray(importOrder.ChiTietHoaDon)
            ? importOrder.ChiTietHoaDon.reduce(
                (importSum, item) =>
                  importSum + item.SoLuongNhap * item.GiaNhap,
                0
              )
            : 0;
          return sum + importTotal;
        }, 0);

        let dataYear = new Date().getFullYear();
        if (completedSales.length > 0) {
          dataYear = new Date(completedSales[0].NgayBan).getFullYear();
        } else if (completedImports.length > 0) {
          dataYear = new Date(completedImports[0].NgayNhap).getFullYear();
        }
        setCurrentYear(dataYear);

        const monthlyData = Array(12)
          .fill(null)
          .map((_, index) => ({
            month: index + 1,
            sales: 0,
            imports: 0,
            profit: 0,
          }));

        completedSales.forEach((order) => {
          const orderDate = new Date(order.NgayBan);
          if (orderDate.getFullYear() === dataYear) {
            const month = orderDate.getMonth();
            const sales = Array.isArray(order.ChiTietHoaDon)
              ? order.ChiTietHoaDon.reduce(
                  (sum, item) => sum + item.SoLuongBan * item.DonGiaBan,
                  0
                )
              : 0;
            if (monthlyData[month]) {
              monthlyData[month].sales += sales;
              monthlyData[month].profit += sales;
            }
          }
        });

        completedImports.forEach((importOrder) => {
          const importDate = new Date(importOrder.NgayNhap);
          if (importDate.getFullYear() === dataYear) {
            const month = importDate.getMonth();
            const imports = Array.isArray(importOrder.ChiTietHoaDon)
              ? importOrder.ChiTietHoaDon.reduce(
                  (sum, item) => sum + item.SoLuongNhap * item.GiaNhap,
                  0
                )
              : 0;
            if (monthlyData[month]) {
              monthlyData[month].imports += imports;
              monthlyData[month].profit -= imports;
            }
          }
        });

        setReportData({
          totalSales,
          totalImports,
          profit: totalSales - totalImports,
          monthlyData,
        });
      } catch (error) {
        console.error("Lỗi tải dữ liệu:", error);
        setError(error.message || "Đã xảy ra lỗi khi tải dữ liệu.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (!reportData.monthlyData.length || isLoading || !chartRef.current)
      return;

    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext("2d");

    chartInstance.current = new Chart(ctx, {
      type: "bar", // THAY ĐỔI: Loại biểu đồ thành 'bar'
      data: {
        labels: reportData.monthlyData.map((_, i) =>
          format(new Date(currentYear, i), "MMM", { locale: vi })
        ),
        datasets: [
          {
            label: "Doanh thu",
            data: reportData.monthlyData.map((m) => m.sales),
            backgroundColor: "rgba(79, 209, 197, 0.7)", // Xanh ngọc (alpha 0.7)
            borderColor: "rgb(79, 209, 197)",
            borderWidth: 1,
            borderRadius: 4, // Bo góc nhẹ cho cột
            // barThickness: 20, // Độ dày cố định của cột (tuỳ chọn)
          },
          {
            label: "Chi phí",
            data: reportData.monthlyData.map((m) => m.imports),
            backgroundColor: "rgba(252, 129, 129, 0.7)", // Màu đỏ (alpha 0.7)
            borderColor: "rgb(252, 129, 129)",
            borderWidth: 1,
            borderRadius: 4,
          },
          {
            label: "Lợi nhuận",
            data: reportData.monthlyData.map((m) => m.profit),
            backgroundColor: "rgba(99, 179, 237, 0.7)", // Màu xanh dương (alpha 0.7)
            borderColor: "rgb(99, 179, 237)",
            borderWidth: 1,
            borderRadius: 4,
            // hidden: true, // Có thể ẩn dataset này ban đầu nếu muốn
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          title: {
            display: true,
            text: `Báo cáo Doanh thu - Chi phí - Lợi nhuận năm ${currentYear}`,
            font: {
              size: 18, // Tăng kích thước font tiêu đề
              weight: "600", // Bold vừa
            },
            padding: {
              top: 15,
              bottom: 25, // Tăng padding dưới
            },
            color: "#334155", // Màu tiêu đề sẫm hơn
          },
          tooltip: {
            mode: "index", // Hiển thị tooltip cho tất cả các cột tại điểm đó
            intersect: false, // Tooltip luôn hiển thị khi hover gần cột
            backgroundColor: "rgba(0, 0, 0, 0.8)", // Nền tooltip đậm hơn
            titleFont: { weight: "bold" },
            bodySpacing: 5,
            padding: 10,
            callbacks: {
              label: function (context) {
                let label = context.dataset.label || "";
                if (label) {
                  label += ": ";
                }
                if (context.parsed.y !== null) {
                  label += formatCurrency(context.parsed.y);
                }
                return label;
              },
            },
          },
          legend: {
            position: "bottom", // Chuyển legend xuống dưới
            labels: {
              usePointStyle: true,
              boxWidth: 10, // Kích thước điểm legend
              padding: 20, // Khoảng cách giữa các mục legend
              font: { size: 13 },
            },
          },
        },
        interaction: {
          mode: "index",
          intersect: false,
        },
        scales: {
          y: {
            beginAtZero: true,
            grid: {
              color: "#e2e8f0",
              drawBorder: false,
            },
            ticks: {
              callback: (value) => formatCurrency(value),
              color: "#475569", // Màu chữ trục Y
              font: { size: 11 },
            },
          },
          x: {
            grid: {
              display: false, // Ẩn lưới dọc
            },
            ticks: {
              color: "#475569", // Màu chữ trục X
              font: { size: 12 },
            },
          },
        },
        // animation: { // Thêm animation nhẹ nhàng (tuỳ chọn)
        //   duration: 800,
        //   easing: 'easeInOutQuart',
        // },
      },
    });

    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [reportData, isLoading, currentYear]);
  const exportMonthlyRevenueToExcel = () => {
    // Lấy hóa đơn hoàn thành + lọc theo năm đang xem
    const salesDone = (rawSales || []).filter(
      (o) =>
        o?.TrangThai === "Hoàn thành" &&
        new Date(o?.NgayBan).getFullYear() === currentYear
    );
    const importsDone = (rawImports || []).filter(
      (o) =>
        o?.TrangThai === "Hoàn thành" &&
        new Date(o?.NgayNhap).getFullYear() === currentYear
    );

    // ===== SHEET 1: TỔNG QUAN THEO THÁNG =====
    const sheetSummaryRows = (reportData.monthlyData || []).map((m, idx) => ({
      Tháng: format(new Date(currentYear, idx), "MMMM", { locale: vi }),
      "Doanh thu": Number(m.sales || 0),
      "Chi phí": Number(m.imports || 0),
      "Lợi nhuận": Number(m.profit || 0),
    }));

    sheetSummaryRows.push({
      Tháng: "Tổng cộng",
      "Doanh thu": Number(reportData.totalSales || 0),
      "Chi phí": Number(reportData.totalImports || 0),
      "Lợi nhuận": Number(reportData.profit || 0),
    });

    // ===== SHEET 2: CHI TIẾT HÓA ĐƠN BÁN =====
    // mỗi dòng = 1 sản phẩm trong hóa đơn
    const sheetSalesDetailRows = [];
    salesDone.forEach((order) => {
      const orderId = order?.MaHoaDonBan ?? "";
      const orderDate = order?.NgayBan
        ? format(new Date(order.NgayBan), "dd/MM/yyyy HH:mm")
        : "";
      const details = Array.isArray(order?.ChiTietHoaDon)
        ? order.ChiTietHoaDon
        : [];

      details.forEach((item) => {
        const qty = Number(item?.SoLuongBan || 0);
        const price = Number(item?.DonGiaBan || 0);
        sheetSalesDetailRows.push({
          "Mã HĐ bán": orderId,
          "Ngày bán": orderDate,
          "Mã SP": item?.MaSanPham ?? "",
          "Tên SP": item?.TenSanPham ?? "",
          "Số lượng": qty,
          "Đơn giá": price,
          "Thành tiền": qty * price,
          "Hình ảnh": item?.HinhAnh ?? "",
        });
      });
    });

    // tổng cuối sheet bán
    const totalSalesDetail = sheetSalesDetailRows.reduce(
      (s, r) => s + Number(r["Thành tiền"] || 0),
      0
    );
    sheetSalesDetailRows.push({
      "Mã HĐ bán": "TỔNG",
      "Ngày bán": "",
      "Mã SP": "",
      "Tên SP": "",
      "Số lượng": "",
      "Đơn giá": "",
      "Thành tiền": totalSalesDetail,
      "Hình ảnh": "",
    });

    // ===== SHEET 3: CHI TIẾT HÓA ĐƠN NHẬP =====
    // mỗi dòng = 1 sản phẩm trong phiếu nhập
    const sheetImportDetailRows = [];
    importsDone.forEach((order) => {
      const orderId =
        order?.MaHoaDonNhap ?? order?.MaPhieuNhap ?? order?.MaHoaDonNhap ?? "";
      const orderDate = order?.NgayNhap
        ? format(new Date(order.NgayNhap), "dd/MM/yyyy HH:mm")
        : "";
      const details = Array.isArray(order?.ChiTietHoaDon)
        ? order.ChiTietHoaDon
        : [];

      details.forEach((item) => {
        const qty = Number(item?.SoLuongNhap || 0);
        const price = Number(item?.GiaNhap || 0);
        sheetImportDetailRows.push({
          "Mã HĐ nhập": orderId,
          "Ngày nhập": orderDate,
          "Mã SP": item?.MaSanPham ?? "",
          "Tên SP": item?.TenSanPham ?? item?.TenSanPhamNhap ?? "",
          "Số lượng": qty,
          "Giá nhập": price,
          "Thành tiền": qty * price,
        });
      });
    });

    const totalImportDetail = sheetImportDetailRows.reduce(
      (s, r) => s + Number(r["Thành tiền"] || 0),
      0
    );
    sheetImportDetailRows.push({
      "Mã HĐ nhập": "TỔNG",
      "Ngày nhập": "",
      "Mã SP": "",
      "Tên SP": "",
      "Số lượng": "",
      "Giá nhập": "",
      "Thành tiền": totalImportDetail,
    });

    // ===== TẠO WORKBOOK + FORMAT =====
    const wb = XLSX.utils.book_new();

    const ws1 = XLSX.utils.json_to_sheet(sheetSummaryRows);
    ws1["!cols"] = [{ wch: 14 }, { wch: 18 }, { wch: 18 }, { wch: 18 }];

    const ws2 = XLSX.utils.json_to_sheet(sheetSalesDetailRows);
    ws2["!cols"] = [
      { wch: 12 }, // Mã HĐ
      { wch: 18 }, // Ngày
      { wch: 10 }, // Mã SP
      { wch: 32 }, // Tên SP
      { wch: 10 }, // SL
      { wch: 16 }, // Đơn giá
      { wch: 18 }, // Thành tiền
      { wch: 28 }, // Hình ảnh
    ];

    const ws3 = XLSX.utils.json_to_sheet(sheetImportDetailRows);
    ws3["!cols"] = [
      { wch: 12 }, // Mã HĐ nhập
      { wch: 18 }, // Ngày nhập
      { wch: 10 }, // Mã SP
      { wch: 32 }, // Tên SP
      { wch: 10 }, // SL
      { wch: 16 }, // Giá nhập
      { wch: 18 }, // Thành tiền
    ];

    // format tiền: sheet1 cột B,C,D ; sheet2 cột F,G ; sheet3 cột F,G
    const setMoneyFormat = (ws, cols) => {
      if (!ws["!ref"]) return;
      const range = XLSX.utils.decode_range(ws["!ref"]);
      for (let R = range.s.r + 1; R <= range.e.r + 1; R++) {
        cols.forEach((col) => {
          const cell = ws[`${col}${R}`];
          if (cell && typeof cell.v === "number") cell.z = '#,##0 "₫"';
        });
      }
    };

    setMoneyFormat(ws1, ["B", "C", "D"]);
    setMoneyFormat(ws2, ["F", "G"]);
    setMoneyFormat(ws3, ["F", "G"]);

    XLSX.utils.book_append_sheet(wb, ws1, `TongQuan_${currentYear}`);
    XLSX.utils.book_append_sheet(wb, ws2, `ChiTietBan_${currentYear}`);
    XLSX.utils.book_append_sheet(wb, ws3, `ChiTietNhap_${currentYear}`);

    const fileName = `bao-cao-doanh-thu-chi-tiet-${currentYear}.xlsx`;
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    saveAs(
      new Blob([wbout], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      fileName
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[calc(100vh-100px)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900"></div>
        <p className="ml-3 text-gray-700">Đang tải dữ liệu...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-100px)] p-4 text-center">
        <svg
          className="w-16 h-16 text-red-400 mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="2"
            d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          ></path>
        </svg>
        <p className="text-xl text-red-600 font-semibold">Đã xảy ra lỗi</p>
        <p className="text-gray-600 mt-1">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-6 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
        >
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 mb-6 md:mb-8">
          <h1 className="text-2xl md:text-3xl font-semibold text-slate-800">
            Báo cáo Doanh thu ({currentYear})
          </h1>

          <button
            onClick={exportMonthlyRevenueToExcel}
            className="px-4 py-2 rounded-lg bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors"
          >
            Xuất Excel theo tháng
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8">
          <div className="bg-white p-5 md:p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border-l-4 border-emerald-500">
            <h3 className="text-sm font-medium text-slate-500 mb-1 uppercase tracking-wider">
              Tổng Doanh Thu
            </h3>
            <p className="text-2xl md:text-3xl font-bold text-emerald-600">
              {formatCurrency(reportData.totalSales)}
            </p>
            <p className="text-xs text-slate-400 mt-2">(Hóa đơn hoàn thành)</p>
          </div>

          <div className="bg-white p-5 md:p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border-l-4 border-red-500">
            <h3 className="text-sm font-medium text-slate-500 mb-1 uppercase tracking-wider">
              Tổng Chi Phí
            </h3>
            <p className="text-2xl md:text-3xl font-bold text-red-600">
              {formatCurrency(reportData.totalImports)}
            </p>
            <p className="text-xs text-slate-400 mt-2">
              (Phiếu nhập hoàn thành)
            </p>
          </div>

          <div className="bg-white p-5 md:p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 border-l-4 border-blue-500">
            <h3 className="text-sm font-medium text-slate-500 mb-1 uppercase tracking-wider">
              Lợi Nhuận Ước Tính
            </h3>
            <p
              className={`text-2xl md:text-3xl font-bold ${
                reportData.profit >= 0 ? "text-blue-600" : "text-orange-500"
              }`}
            >
              {formatCurrency(reportData.profit)}
            </p>
            <p className="text-xs text-slate-400 mt-2">(Doanh thu - Chi phí)</p>
          </div>
        </div>

        <div className="bg-white p-4 md:p-6 rounded-xl shadow-xl mb-6 md:mb-8">
          <div className="h-[400px] md:h-[450px]">
            {" "}
            {/* Tăng chiều cao biểu đồ */}
            <canvas ref={chartRef}></canvas>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-xl overflow-hidden">
          <h2 className="text-lg md:text-xl font-semibold text-slate-700 p-4 md:p-5 border-b border-slate-200">
            Chi tiết theo tháng ({currentYear})
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px]">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 md:px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Tháng
                  </th>
                  <th className="px-4 md:px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Doanh thu
                  </th>
                  <th className="px-4 md:px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Chi phí
                  </th>
                  <th className="px-4 md:px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Lợi nhuận
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {reportData.monthlyData.map((monthData, index) => (
                  <tr
                    key={index}
                    className="hover:bg-slate-50/70 transition-colors duration-150"
                  >
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-800">
                      {format(new Date(currentYear, index), "MMMM", {
                        locale: vi,
                      })}
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-right text-sm text-emerald-600 font-medium">
                      {formatCurrency(monthData.sales)}
                    </td>
                    <td className="px-4 md:px-6 py-4 whitespace-nowrap text-right text-sm text-red-600 font-medium">
                      {formatCurrency(monthData.imports)}
                    </td>
                    <td
                      className={`px-4 md:px-6 py-4 whitespace-nowrap text-right text-sm font-bold ${
                        monthData.profit >= 0
                          ? "text-blue-600"
                          : "text-orange-600"
                      }`}
                    >
                      {formatCurrency(monthData.profit)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-slate-100 font-bold border-t-2 border-slate-300">
                  <td className="px-4 md:px-6 py-3.5 text-left text-sm text-slate-700 uppercase">
                    Tổng cộng
                  </td>
                  <td className="px-4 md:px-6 py-3.5 text-right text-sm text-emerald-700">
                    {formatCurrency(reportData.totalSales)}
                  </td>
                  <td className="px-4 md:px-6 py-3.5 text-right text-sm text-red-700">
                    {formatCurrency(reportData.totalImports)}
                  </td>
                  <td
                    className={`px-4 md:px-6 py-3.5 text-right text-sm ${
                      reportData.profit >= 0
                        ? "text-blue-700"
                        : "text-orange-700"
                    }`}
                  >
                    {formatCurrency(reportData.profit)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RevenueReport;
