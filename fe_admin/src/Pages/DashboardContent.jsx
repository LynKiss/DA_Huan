import { useEffect, useState, useRef } from 'react';
import Chart from 'chart.js/auto';

const DashboardContent = () => {
  const [stats, setStats] = useState({
    totalCustomers: 0,
    totalProducts: 0,
    totalOrders: 0,
    lowStock: 0
  });

  const [chartData, setChartData] = useState({
    labels: ['Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6'],
    salesData: [0, 0, 0, 0, 0, 0],
    importsData: [0, 0, 0, 0, 0, 0]
  });

  const chartRef = useRef(null);
  const chartInstance = useRef(null); // To store the chart instance for destruction

  useEffect(() => {
    const fetchData = async () => {
      try {
        // ✅ SỬA LỖI API: Sử dụng đúng port backend
        const [customersRes, productsRes, ordersRes, importsRes] = await Promise.all([
          fetch('http://localhost:3001/khachhangs').catch(e => ({ ok: false, json: () => Promise.resolve([]), error: e })),
          fetch('http://localhost:3001/sanphams').catch(e => ({ ok: false, json: () => Promise.resolve([]), error: e })),
          fetch('http://localhost:3001/hoadonbans').catch(e => ({ ok: false, json: () => Promise.resolve([]), error: e })),
          fetch('http://localhost:3001/hoadonnhaps').catch(e => ({ ok: false, json: () => Promise.resolve([]), error: e }))
        ]);
        
        const customers = customersRes.ok ? await customersRes.json() : [];
        const products = productsRes.ok ? await productsRes.json() : [];
        const orders = ordersRes.ok ? await ordersRes.json() : [];
        const hoadonnhaps = importsRes.ok ? await importsRes.json() : [];

        // Xử lý thống kê
        const activeProducts = products.filter(p => p.isDeleted === 0 || p.isDeleted === undefined); // Assuming isDeleted might not always be present
        setStats({
          totalCustomers: customers.length, // Assuming nhacungcaps are your "customers" in this context or you have a different endpoint
          totalProducts: activeProducts.length,
          totalOrders: orders.length,
          lowStock: activeProducts.filter(p => p.SoLuong !== null && p.SoLuong < 10).length
        });

        // Xử lý dữ liệu biểu đồ
        const salesData = new Array(6).fill(0);
        const importsData = new Array(6).fill(0);

        // Tính số đơn bán theo tháng
        orders.forEach(order => {
          if (order.NgayBan) {
            const date = new Date(order.NgayBan);
            const month = date.getMonth(); // 0 for Jan, 1 for Feb, ...
            if (month >= 0 && month <= 5) { // For first 6 months
              salesData[month] += 1;
            }
          }
        });

        // Tính số lượng nhập theo tháng
        hoadonnhaps.forEach(importOrder => {
          if (importOrder.NgayNhap && importOrder.ChiTietHoaDon) {
            const date = new Date(importOrder.NgayNhap);
            const month = date.getMonth(); // 0 for Jan, 1 for Feb, ...
            if (month >= 0 && month <= 5) { // For first 6 months
              importsData[month] += importOrder.ChiTietHoaDon.reduce(
                (sum, item) => sum + (item.SoLuongNhap || 0), 0 // Ensure SoLuongNhap is a number
              );
            }
          }
        });

        setChartData(prev => ({
          ...prev,
          salesData,
          importsData
        }));

      } catch (error) {
        console.error('Lỗi khi tải dữ liệu:', error);
        // Optionally set some error state to display to the user
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (!chartRef.current) return;

    // Destroy existing chart instance if it exists
    if (chartInstance.current) {
      chartInstance.current.destroy();
    }

    const ctx = chartRef.current.getContext('2d');
    chartInstance.current = new Chart(ctx, {
      type: 'bar', // Changed from 'line' to 'bar'
      data: {
        labels: chartData.labels,
        datasets: [
          {
            label: 'Số đơn bán',
            data: chartData.salesData,
            backgroundColor: 'rgba(54, 162, 235, 0.6)', // Blue with opacity
            borderColor: 'rgb(54, 162, 235)',
            borderWidth: 1
          },
          {
            label: 'Số lượng nhập',
            data: chartData.importsData,
            backgroundColor: 'rgba(255, 99, 132, 0.6)', // Red with opacity
            borderColor: 'rgb(255, 99, 132)',
            borderWidth: 1
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false, // Allows custom height/width control via canvas CSS or parent
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Số lượng',
              font: {
                size: 14,
                weight: 'bold'
              }
            }
          },
          x: {
            title: {
              display: true,
              text: 'Tháng',
              font: {
                size: 14,
                weight: 'bold'
              }
            }
          }
        },
        plugins: {
          legend: {
            position: 'top',
          },
          tooltip: {
            mode: 'index',
            intersect: false,
          },
          title: { // Chart.js title plugin
            display: true,
            text: 'Thống kê nhập xuất 6 tháng đầu năm',
            font: {
                size: 18,
                weight: 'bold'
            },
            padding: {
                top: 10,
                bottom: 20
            }
          }
        }
      }
    });

    // Cleanup function to destroy chart when component unmounts or dependencies change
    return () => {
      if (chartInstance.current) {
        chartInstance.current.destroy();
        chartInstance.current = null;
      }
    };
  }, [chartData]); // Re-render chart when chartData changes

  return (
    <div className="flex-1 p-6 bg-gray-100">
      <h2 className="text-2xl font-semibold text-gray-700 mb-6">Bảng điều khiển</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {/* Styled Stat Cards */}
        <div className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition-shadow duration-300">
          <h4 className="text-gray-500 text-sm font-medium">Tổng Khách Hàng</h4>
          <p className="text-3xl font-bold text-blue-600">{stats.totalCustomers}</p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition-shadow duration-300">
          <h4 className="text-gray-500 text-sm font-medium">Tổng Sản Phẩm</h4>
          <p className="text-3xl font-bold text-green-600">{stats.totalProducts}</p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition-shadow duration-300">
          <h4 className="text-gray-500 text-sm font-medium">Tổng Đơn Hàng</h4>
          <p className="text-3xl font-bold text-yellow-500">{stats.totalOrders}</p>
        </div>
        <div className="bg-white p-5 rounded-lg shadow hover:shadow-lg transition-shadow duration-300">
          <h4 className="text-gray-500 text-sm font-medium">Sản phẩm sắp hết hàng</h4>
          <p className={`text-3xl font-bold ${stats.lowStock > 0 ? 'text-red-500' : 'text-gray-700'}`}>{stats.lowStock}</p>
        </div>
      </div>
      
      <div className="bg-white p-4 rounded-lg shadow">
        {/* The h3 title is now handled by Chart.js plugin, but you can keep it if you prefer */}
        {/* <h3 className="text-lg font-semibold text-gray-700 mb-4 text-center">Thống kê nhập xuất 6 tháng đầu năm</h3> */}
        <div className="relative h-96"> {/* Set a height for the canvas container */}
          <canvas ref={chartRef}></canvas>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;