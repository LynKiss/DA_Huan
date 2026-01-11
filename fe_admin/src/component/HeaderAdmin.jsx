import { BiLogOut } from "react-icons/bi";
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

const HeaderAdmin = () => {
    const navigate = useNavigate();
    const [currentTime, setCurrentTime] = useState("");

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            const formatter = new Intl.DateTimeFormat("vi-VN", {
                weekday: "long",
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
                second: "2-digit",
                timeZone: "Asia/Ho_Chi_Minh",
            });
            setCurrentTime(formatter.format(now));
        };

        updateTime(); // Cập nhật ngay khi component mount
        const interval = setInterval(updateTime, 1000); // Cập nhật mỗi giây

        return () => clearInterval(interval); // Dọn dẹp khi component unmount
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("token"); // Xóa token khỏi localStorage
        navigate("/login"); // Chuyển hướng về trang đăng nhập
    };

    return (
        <div className="h-10 w-full border-b flex justify-between items-center px-2 sticky top-0 z-{1000000} bg-[#001C40] text-[#FFF]">
            <span>{currentTime}</span>
            <BiLogOut onClick={handleLogout} className="size-10 hover:cursor-pointer" />
        </div>
    );
};

export default HeaderAdmin;
