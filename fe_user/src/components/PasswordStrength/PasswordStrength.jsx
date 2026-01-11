import React from 'react';
import { Check, X } from 'lucide-react';

const PasswordStrength = ({ password }) => {
  const getStrength = (password) => {
    let score = 0;
    const checks = {
      length: password.length >= 8,
      lowercase: /[a-z]/.test(password),
      uppercase: /[A-Z]/.test(password),
      number: /\d/.test(password),
      special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
    };

    score = Object.values(checks).filter(Boolean).length;

    return { score, checks };
  };

  const { score, checks } = getStrength(password);
  
  const getStrengthText = (score) => {
    if (score === 0) return { text: '', color: '' };
    if (score <= 2) return { text: 'Yếu', color: 'text-red-600' };
    if (score <= 3) return { text: 'Trung bình', color: 'text-yellow-600' };
    if (score <= 4) return { text: 'Mạnh', color: 'text-blue-600' };
    return { text: 'Rất mạnh', color: 'text-green-600' };
  };

  const getStrengthColor = (score) => {
    if (score === 0) return 'bg-slate-200';
    if (score <= 2) return 'bg-red-500';
    if (score <= 3) return 'bg-yellow-500';
    if (score <= 4) return 'bg-blue-500';
    return 'bg-green-500';
  };

  const strengthText = getStrengthText(score);

  if (!password) return null;

  return (
    <div className="mt-2 space-y-3">
      {/* Strength Bar */}
      <div>
        <div className="flex items-center justify-between text-xs text-slate-600 mb-1">
          <span>Độ mạnh mật khẩu</span>
          {strengthText.text && (
            <span className={`font-medium ${strengthText.color}`}>
              {strengthText.text}
            </span>
          )}
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor(score)}`}
            style={{ width: `${(score / 5) * 100}%` }}
          />
        </div>
      </div>

      {/* Requirements */}
      <div className="space-y-1">
        {[
          { key: 'length', text: 'Ít nhất 8 ký tự', met: checks.length },
          { key: 'lowercase', text: 'Có chữ thường', met: checks.lowercase },
          { key: 'uppercase', text: 'Có chữ hoa', met: checks.uppercase },
          { key: 'number', text: 'Có số', met: checks.number },
          { key: 'special', text: 'Có ký tự đặc biệt', met: checks.special }
        ].map(({ key, text, met }) => (
          <div key={key} className="flex items-center gap-2 text-xs">
            {met ? (
              <Check size={12} className="text-green-600 flex-shrink-0" />
            ) : (
              <X size={12} className="text-slate-400 flex-shrink-0" />
            )}
            <span className={met ? 'text-green-700' : 'text-slate-500'}>
              {text}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PasswordStrength;



