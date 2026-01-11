import React, { useState } from 'react';
import { Copy, Check, Eye, EyeOff, Info } from 'lucide-react';

const AdminDemoInfo = ({ onClose }) => {
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);

  const demoAccount = {
    username: 'admin',
    password: 'admin123'
  };

  const copyToClipboard = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(type);
    } catch (err) {
      console.error('Failed to copy: ', err);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <Info className="w-6 h-6 text-blue-600" />
          </div>
          <h2 className="text-xl font-bold text-slate-800 mb-2">
            Tài khoản Admin Demo
          </h2>
          <p className="text-slate-600 text-sm">
            Sử dụng tài khoản này để truy cập hệ thống quản trị
          </p>
        </div>

        <div className="space-y-4">
          {/* Username */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Tên đăng nhập
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={demoAccount.username}
                readOnly
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700"
              />
              <button
                onClick={() => copyToClipboard(demoAccount.username, 'username')}
                className="p-2 text-slate-600 hover:text-blue-600 transition-colors"
                title="Copy username"
              >
                {copied === 'username' ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Mật khẩu
            </label>
            <div className="flex items-center gap-2">
              <input
                type={showPassword ? "text" : "password"}
                value={demoAccount.password}
                readOnly
                className="flex-1 px-3 py-2 border border-slate-300 rounded-lg bg-slate-50 text-slate-700"
              />
              <button
                onClick={() => setShowPassword(!showPassword)}
                className="p-2 text-slate-600 hover:text-blue-600 transition-colors"
                title={showPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
              <button
                onClick={() => copyToClipboard(demoAccount.password, 'password')}
                className="p-2 text-slate-600 hover:text-blue-600 transition-colors"
                title="Copy password"
              >
                {copied === 'password' ? <Check size={16} /> : <Copy size={16} />}
              </button>
            </div>
          </div>
        </div>

        <div className="mt-6 space-y-3">
          <button
            onClick={onClose}
            className="w-full py-2 px-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Đã hiểu
          </button>
          
          <p className="text-xs text-slate-500 text-center">
            💡 Tip: Click vào icon copy để sao chép thông tin đăng nhập
          </p>
        </div>
      </div>
    </div>
  );
};

export default AdminDemoInfo;

