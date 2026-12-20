import React from 'react';
import {
  Compass,
  Calculator,
  PenTool,
  Bookmark,
  RefreshCw,
  KeyRound,
  Home,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'explore', label: 'Khám phá', shortLabel: 'Khám phá', icon: Compass },
  { id: 'budget', label: 'Dự toán & Vật liệu', shortLabel: 'Dự toán', icon: Calculator },
  { id: 'studio', label: 'Studio 2D/3D', shortLabel: 'Studio', icon: PenTool },
  { id: 'collection', label: 'Bộ sưu tập', shortLabel: 'Đã lưu', icon: Bookmark },
];

export default function Header({
  activeTab,
  onSelectTab,
  savedCount,
  apiKey,
  onOpenSettings,
  onRefreshTrends,
  isRefreshing,
}) {
  const hasKey = Boolean(apiKey && apiKey.trim().length > 8);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E1D8] bg-[#F7F6F2]/92 backdrop-blur-md no-print">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        {/* Brand */}
        <button
          type="button"
          onClick={() => onSelectTab('explore')}
          className="flex shrink-0 items-center gap-3 text-left group cursor-pointer"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3A5A40] text-[#F7F6F2] shadow-sm transition-transform duration-200 group-hover:scale-[1.03]">
            <Home className="h-5 w-5" strokeWidth={1.8} />
          </div>
          <div className="leading-tight">
            <div className="flex items-baseline gap-1.5">
              <span className="text-[16px] font-bold tracking-tight text-[#1F2421]">
                HomeVision
              </span>
              <span className="text-[11px] font-medium uppercase tracking-widest text-[#B08968]">
                Local
              </span>
            </div>
            <p className="hidden text-[11.5px] text-[#5C635E] sm:block">
              Trợ lý Kiến trúc &amp; Xây nhà Thông minh
            </p>
          </div>
        </button>

        {/* Center Navigation */}
        <nav
          aria-label="Điều hướng chính"
          className="hidden items-center gap-1 rounded-full border border-[#E4E1D8] bg-white p-1 studio-shadow lg:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-tab-${item.id}`}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`relative flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 py-2 text-[13px] font-medium transition-all duration-200 cursor-pointer xl:px-4 xl:text-[13.5px] ${
                  isActive
                    ? 'bg-[#3A5A40] text-white shadow-sm'
                    : 'text-[#5C635E] hover:bg-[#F1EFE9] hover:text-[#1F2421]'
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={1.9} />
                <span>{item.label}</span>
                {item.id === 'collection' && savedCount > 0 && (
                  <span
                    className={`ml-0.5 inline-flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F4EDE6] text-[#8F6C4E]'
                    }`}
                  >
                    {savedCount}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            id="btn-refresh-trends"
            type="button"
            onClick={onRefreshTrends}
            disabled={isRefreshing}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border border-[#3A5A40]/25 bg-[#E8EFE9] px-3.5 py-2 text-[13px] font-medium text-[#2D4632] transition-all hover:bg-[#3A5A40] hover:text-white disabled:opacity-60 cursor-pointer"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`}
              strokeWidth={2}
            />
            <span className="hidden sm:inline">
              {isRefreshing ? 'Đang cập nhật...' : 'Cập nhật xu hướng mới'}
            </span>
            <span className="sm:hidden">Cập nhật</span>
          </button>

          <button
            id="btn-open-settings"
            type="button"
            onClick={onOpenSettings}
            title="Cài đặt Gemini API Key"
            className={`inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3 py-2 text-[12.5px] font-medium transition-all cursor-pointer ${
              hasKey
                ? 'border-[#3A5A40]/25 bg-white text-[#2D4632] hover:bg-[#E8EFE9]'
                : 'border-[#E4E1D8] bg-white text-[#5C635E] hover:border-[#B08968] hover:text-[#1F2421]'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                hasKey ? 'bg-[#3A5A40]' : 'bg-[#B08968]'
              }`}
            />
            <KeyRound className="h-3.5 w-3.5" strokeWidth={1.9} />
            <span className="hidden md:inline">
              {hasKey ? 'AI Sẵn sàng' : 'Cài đặt API'}
            </span>
          </button>
        </div>
      </div>

      {/* Tablet / Mobile Navigation Bar */}
      <div className="flex items-center gap-1 overflow-x-auto border-t border-[#E4E1D8]/70 bg-white/80 px-4 py-2 lg:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-all cursor-pointer ${
                isActive
                  ? 'bg-[#3A5A40] text-white'
                  : 'text-[#5C635E] hover:bg-[#F1EFE9]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.shortLabel}</span>
              {item.id === 'collection' && savedCount > 0 && (
                <span
                  className={`ml-0.5 rounded-full px-1.5 text-[10.5px] font-semibold ${
                    isActive ? 'bg-white/25 text-white' : 'bg-[#F4EDE6] text-[#8F6C4E]'
                  }`}
                >
                  {savedCount}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </header>
  );
}
