import React, { useState, useEffect } from 'react';
import { X, KeyRound, ShieldCheck, Eye, EyeOff, Trash2 } from 'lucide-react';

export default function SettingsModal({ isOpen, apiKey, onClose, onSaveKey }) {
  const [draft, setDraft] = useState(apiKey || '');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    setDraft(apiKey || '');
  }, [apiKey, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSaveKey(draft.trim());
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/50 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="w-full max-w-lg rounded-3xl border border-[#E4E1D8] bg-white p-6 shadow-2xl animate-fade-up sm:p-7"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#E8EFE9] text-[#3A5A40]">
              <KeyRound className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#1F2421]">
                Cài đặt Gemini API
              </h2>
              <p className="text-[13px] text-[#5C635E]">
                Tùy chọn kích hoạt AI tạo mẫu nhà &amp; prompt 3D chuyên sâu
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cài đặt"
            className="flex h-9 w-9 items-center justify-center rounded-full text-[#5C635E] transition hover:bg-[#F1EFE9] hover:text-[#1F2421] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="gemini-api-key-input"
              className="mb-1.5 block text-[13px] font-semibold text-[#1F2421]"
            >
              Google Gemini API Key
            </label>
            <div className="relative">
              <input
                id="gemini-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="AIzaSy..."
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-4 py-2.5 pr-11 text-[13.5px] text-[#1F2421] outline-none transition focus:border-[#3A5A40] focus:bg-white focus:ring-2 focus:ring-[#3A5A40]/15"
              />
              <button
                type="button"
                onClick={() => setShowKey((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5C635E] hover:text-[#1F2421] cursor-pointer"
                aria-label={showKey ? 'Ẩn khóa' : 'Hiện khóa'}
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-2xl bg-[#F7F6F2] p-3.5 text-[12.5px] leading-relaxed text-[#5C635E]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#3A5A40]" />
            <p>
              Khóa API chỉ được lưu cục bộ trong{' '}
              <code className="rounded bg-white px-1.5 py-0.5 text-[11.5px] font-medium text-[#1F2421]">
                localStorage
              </code>{' '}
              trên trình duyệt của bạn, tuyệt đối không gửi qua máy chủ trung gian.
              Khi để trống, ứng dụng vẫn chạy mượt với bộ dữ liệu mẫu có sẵn.
            </p>
          </div>

          <div className="flex items-center justify-between gap-3 pt-2">
            {apiKey ? (
              <button
                type="button"
                onClick={() => {
                  setDraft('');
                  onSaveKey('');
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-medium text-[#8A3B2D] transition hover:bg-[#F7E8E5] cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
                Xóa API Key
              </button>
            ) : (
              <span />
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#E4E1D8] px-4 py-2 text-[13px] font-medium text-[#5C635E] transition hover:bg-[#F1EFE9] cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="submit"
                className="rounded-full bg-[#3A5A40] px-5 py-2 text-[13px] font-semibold text-white transition hover:bg-[#2D4632] cursor-pointer"
              >
                Lưu cấu hình
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
