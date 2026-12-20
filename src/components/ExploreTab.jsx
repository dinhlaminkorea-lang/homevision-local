import React, { useMemo } from 'react';
import {
  Bookmark,
  Eye,
  PenTool,
  Car,
  Layers,
  BedDouble,
  Maximize2,
  SlidersHorizontal,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { HOUSE_STYLES, ORIENTATIONS } from '../data/constants';
import {
  formatVND,
  formatBudgetRange,
  evaluateBudgetFit,
  BUDGET_FIT_META,
} from '../data/format';

export default function ExploreTab({
  houses,
  filters,
  onUpdateFilter,
  onResetFilters,
  savedIds,
  onToggleSave,
  onViewDetail,
  onSendToStudio,
  lastUpdatedNote,
}) {
  const landArea = filters.width * filters.depth;

  const filteredHouses = useMemo(() => {
    return houses.filter((h) => {
      if (filters.style !== 'Tất cả' && h.style !== filters.style) return false;
      if (filters.floors !== 'all') {
        if (filters.floors === '4+' ? h.floors < 4 : h.floors !== Number(filters.floors)) {
          return false;
        }
      }
      if (filters.bedrooms !== 'all') {
        if (filters.bedrooms === '5+' ? h.bedrooms < 5 : h.bedrooms !== Number(filters.bedrooms)) {
          return false;
        }
      }
      if (
        filters.orientation !== 'Tất cả' &&
        !h.orientations.includes(filters.orientation)
      ) {
        return false;
      }
      if (filters.hasParking && !h.hasParking) return false;
      // Cho phép dung sai diện tích linh hoạt theo nhu cầu người dùng
      if (filters.strictArea && h.area > landArea * 1.25) return false;
      return true;
    });
  }, [houses, filters, landArea]);

  const sortedHouses = useMemo(() => {
    const score = { fit: 0, optimize: 1, over: 2 };
    return [...filteredHouses].sort((a, b) => {
      const fa = score[evaluateBudgetFit(a.budgetMin, a.budgetMax, filters.budget)];
      const fb = score[evaluateBudgetFit(b.budgetMin, b.budgetMax, filters.budget)];
      if (fa !== fb) return fa - fb;
      if (a.isNew !== b.isNew) return a.isNew ? -1 : 1;
      return a.budgetMin - b.budgetMin;
    });
  }, [filteredHouses, filters.budget]);

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Studio Hero Strip */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E4E1D8] pb-6 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <h1 className="text-[28px] font-bold tracking-tight text-[#1F2421] sm:text-[34px] leading-tight">
            Gợi ý nhà hiện đại dưới 1 tỷ kèm nội thất &amp; thiết bị
          </h1>
          <p className="mt-2 text-[14.5px] leading-relaxed text-[#5C635E]">
            Chuyên biệt các mẫu nhà tối ưu chi phí từ 350 triệu đến dưới 1 tỷ VNĐ — mỗi căn đều kèm
            đề xuất chi tiết tủ chén bát, bếp, tủ quần áo, phòng ngủ, giường và phòng tắm.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <div className="rounded-2xl border border-[#E4E1D8] bg-white px-4 py-2.5 text-right studio-shadow">
            <p className="text-[11px] uppercase tracking-wider text-[#5C635E]">
              Ngân sách mục tiêu
            </p>
            <p className="text-[18px] font-bold text-[#3A5A40]">
              {formatVND(filters.budget)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E4E1D8] bg-white px-4 py-2.5 text-right studio-shadow">
            <p className="text-[11px] uppercase tracking-wider text-[#5C635E]">
              Diện tích đất
            </p>
            <p className="text-[18px] font-bold text-[#1F2421]">
              {landArea} m²
            </p>
          </div>
        </div>
      </section>

      {/* Filter Panel */}
      <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4.5 w-4.5 text-[#3A5A40]" />
            <h2 className="text-[15px] font-semibold text-[#1F2421]">
              Bộ lọc nhu cầu &amp; khu đất
            </h2>
          </div>

          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[#5C635E] transition hover:bg-[#F1EFE9] hover:text-[#1F2421] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Đặt lại bộ lọc
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {/* Dimensions */}
          <div className="space-y-2">
            <label className="block text-[12.5px] font-semibold text-[#1F2421]">
              Kích thước đất (Ngang × Sâu)
            </label>
            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <input
                  type="number"
                  min={3}
                  max={30}
                  step={0.5}
                  value={filters.width}
                  onChange={(e) =>
                    onUpdateFilter('width', Math.max(3, Number(e.target.value) || 5))
                  }
                  className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 pr-7 text-[13.5px] font-medium text-[#1F2421] outline-none focus:border-[#3A5A40] focus:bg-white"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-[#5C635E]">
                  m
                </span>
              </div>
              <span className="text-[#5C635E]">×</span>
              <div className="relative flex-1">
                <input
                  type="number"
                  min={6}
                  max={50}
                  step={0.5}
                  value={filters.depth}
                  onChange={(e) =>
                    onUpdateFilter('depth', Math.max(6, Number(e.target.value) || 20))
                  }
                  className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 pr-7 text-[13.5px] font-medium text-[#1F2421] outline-none focus:border-[#3A5A40] focus:bg-white"
                />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[12px] text-[#5C635E]">
                  m
                </span>
              </div>
            </div>
          </div>

          {/* Budget Slider */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="budget-slider"
                className="text-[12.5px] font-semibold text-[#1F2421]"
              >
                Ngân sách (tối đa 1 tỷ)
              </label>
              <span className="text-[13px] font-bold text-[#3A5A40]">
                {formatVND(filters.budget)}
              </span>
            </div>
            <input
              id="budget-slider"
              type="range"
              min={300}
              max={1000}
              step={25}
              value={Math.min(1000, Math.max(300, filters.budget))}
              onChange={(e) => onUpdateFilter('budget', Number(e.target.value))}
              className="studio-slider w-full mt-2"
            />
            <div className="flex items-center justify-between gap-1 text-[11px] text-[#5C635E]">
              <span>300 triệu</span>
              <div className="flex gap-1">
                {[
                  { val: 500, label: '≤500tr' },
                  { val: 700, label: '≤700tr' },
                  { val: 1000, label: '≤1 tỷ' },
                ].map((preset) => (
                  <button
                    key={preset.val}
                    type="button"
                    onClick={() => onUpdateFilter('budget', preset.val)}
                    className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold transition cursor-pointer ${
                      filters.budget === preset.val
                        ? 'bg-[#3A5A40] text-white'
                        : 'bg-[#E8EFE9] text-[#2D4632] hover:bg-[#3A5A40] hover:text-white'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <span>1 tỷ</span>
            </div>
          </div>

          {/* Floors & Bedrooms */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <label
                htmlFor="select-floors"
                className="block text-[12.5px] font-semibold text-[#1F2421]"
              >
                Số tầng
              </label>
              <select
                id="select-floors"
                value={filters.floors}
                onChange={(e) => onUpdateFilter('floors', e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13.5px] font-medium text-[#1F2421] outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
              >
                <option value="all">Tất cả</option>
                <option value="1">1 tầng</option>
                <option value="2">2 tầng</option>
                <option value="3">3 tầng</option>
                <option value="4+">4+ tầng</option>
              </select>
            </div>

            <div className="space-y-2">
              <label
                htmlFor="select-bedrooms"
                className="block text-[12.5px] font-semibold text-[#1F2421]"
              >
                Phòng ngủ
              </label>
              <select
                id="select-bedrooms"
                value={filters.bedrooms}
                onChange={(e) => onUpdateFilter('bedrooms', e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13.5px] font-medium text-[#1F2421] outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
              >
                <option value="all">Tất cả</option>
                <option value="2">2 phòng</option>
                <option value="3">3 phòng</option>
                <option value="4">4 phòng</option>
                <option value="5+">5+ phòng</option>
              </select>
            </div>
          </div>

          {/* Orientation & Parking Toggle */}
          <div className="space-y-2">
            <label
              htmlFor="select-orientation"
              className="block text-[12.5px] font-semibold text-[#1F2421]"
            >
              Hướng đất &amp; Gara ô tô
            </label>
            <div className="flex items-center gap-2">
              <select
                id="select-orientation"
                value={filters.orientation}
                onChange={(e) => onUpdateFilter('orientation', e.target.value)}
                className="flex-1 rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13px] font-medium text-[#1F2421] outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
              >
                {ORIENTATIONS.map((ori) => (
                  <option key={ori} value={ori}>
                    {ori === 'Tất cả' ? 'Mọi hướng' : `Hướng ${ori}`}
                  </option>
                ))}
              </select>

              <button
                type="button"
                role="switch"
                aria-checked={filters.hasParking}
                onClick={() => onUpdateFilter('hasParking', !filters.hasParking)}
                title="Có chỗ đậu ô tô (Gara/Sân xe)"
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl border px-3 py-2 text-[12.5px] font-medium transition cursor-pointer ${
                  filters.hasParking
                    ? 'border-[#3A5A40] bg-[#E8EFE9] text-[#2D4632]'
                    : 'border-[#E4E1D8] bg-[#F7F6F2] text-[#5C635E] hover:bg-[#EFECE4]'
                }`}
              >
                <Car className="h-3.5 w-3.5" />
                <span>Ô tô</span>
              </button>
            </div>
          </div>
        </div>

        {/* Style Chips */}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#E4E1D8]/70 pt-4">
          <span className="mr-1 text-[12px] font-medium text-[#5C635E]">
            Phong cách:
          </span>
          {HOUSE_STYLES.map((style) => {
            const active = filters.style === style;
            return (
              <button
                key={style}
                type="button"
                onClick={() => onUpdateFilter('style', style)}
                className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition cursor-pointer ${
                  active
                    ? 'bg-[#1F2421] text-white'
                    : 'bg-[#F7F6F2] text-[#5C635E] hover:bg-[#E4E1D8]/70 hover:text-[#1F2421]'
                }`}
              >
                {style}
              </button>
            );
          })}
        </div>
      </section>

      {/* Results Header */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[14px] text-[#5C635E]">
          Tìm thấy{' '}
          <span className="font-bold text-[#1F2421]">{sortedHouses.length}</span>{' '}
          mẫu nhà phù hợp
          {filters.hasParking ? ' • Có chỗ đậu ô tô' : ''}
        </p>
        {lastUpdatedNote && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8EFE9] px-3 py-1 text-[12px] font-medium text-[#2D4632]">
            <Sparkles className="h-3.5 w-3.5" />
            {lastUpdatedNote}
          </span>
        )}
      </div>

      {/* House Cards Grid */}
      {sortedHouses.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[#CFCBC0] bg-white px-6 py-16 text-center">
          <p className="text-[17px] font-semibold text-[#1F2421]">
            Chưa có mẫu nhà khớp toàn bộ bộ lọc hiện tại
          </p>
          <p className="mx-auto mt-1.5 max-w-md text-[13.5px] text-[#5C635E]">
            Hãy thử nới lỏng số tầng, phong cách hoặc bấm nút{' '}
            <span className="font-medium text-[#3A5A40]">Cập nhật xu hướng mới</span>{' '}
            ở góc trên để bổ sung gợi ý.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-5 rounded-full bg-[#3A5A40] px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#2D4632] cursor-pointer"
          >
            Xem tất cả mẫu nhà
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {sortedHouses.map((house) => {
            const fit = evaluateBudgetFit(house.budgetMin, house.budgetMax, filters.budget);
            const fitMeta = BUDGET_FIT_META[fit];
            const isSaved = savedIds.includes(house.id);

            return (
              <article
                key={house.id}
                className="group flex flex-col overflow-hidden rounded-3xl border border-[#E4E1D8] bg-white studio-shadow transition-all duration-300 hover:-translate-y-1 hover:studio-shadow-hover"
              >
                {/* Thumbnail */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EAE6DC]">
                  <img
                    src={house.image}
                    alt={house.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/50 via-transparent to-transparent opacity-80" />

                  {/* Top Badges */}
                  <div className="absolute left-3.5 top-3.5 flex flex-wrap gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#1F2421] shadow-sm">
                      {house.style}
                    </span>
                    {house.isNew && (
                      <span className="rounded-full bg-[#B08968] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
                        Mới {house.yearTrend}
                      </span>
                    )}
                  </div>

                  {/* Bookmark Button */}
                  <button
                    type="button"
                    onClick={() => onToggleSave(house.id)}
                    aria-label={isSaved ? 'Bỏ lưu mẫu nhà' : 'Lưu mẫu nhà'}
                    className={`absolute right-3.5 top-3.5 flex h-9 w-9 items-center justify-center rounded-full shadow-sm backdrop-blur transition cursor-pointer ${
                      isSaved
                        ? 'bg-[#3A5A40] text-white'
                        : 'bg-white/90 text-[#1F2421] hover:bg-white'
                    }`}
                  >
                    <Bookmark
                      className="h-4 w-4"
                      fill={isSaved ? 'currentColor' : 'none'}
                    />
                  </button>

                  {/* Bottom Price Overlay */}
                  <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold backdrop-blur-sm ${fitMeta.className}`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${fitMeta.dot}`} />
                      {fitMeta.label}
                    </span>
                    <span className="rounded-full bg-[#1F2421]/80 px-3 py-1 text-[12px] font-semibold text-white backdrop-blur-sm">
                      {formatBudgetRange(house.budgetMin, house.budgetMax)}
                    </span>
                  </div>
                </div>

                {/* Body */}
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="text-[18px] font-bold tracking-tight text-[#1F2421] leading-snug">
                    {house.name}
                  </h3>

                  {/* Key Metrics */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-[#5C635E]">
                    <span className="inline-flex items-center gap-1">
                      <Maximize2 className="h-3.5 w-3.5 text-[#3A5A40]" />
                      {house.area} m² ({house.width}×{house.depth}m)
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Layers className="h-3.5 w-3.5 text-[#3A5A40]" />
                      {house.floors} tầng
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <BedDouble className="h-3.5 w-3.5 text-[#3A5A40]" />
                      {house.bedrooms} PN
                    </span>
                    {house.hasParking && (
                      <span className="inline-flex items-center gap-1 text-[#2D4632] font-medium">
                        <Car className="h-3.5 w-3.5" />
                        Gara
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  <p className="mt-3 text-[13.5px] leading-relaxed text-[#5C635E] line-clamp-2">
                    {house.tagline}
                  </p>

                  {/* Materials chips */}
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {house.materials.slice(0, 2).map((mat, i) => (
                      <span
                        key={i}
                        className="rounded-lg bg-[#F7F6F2] px-2.5 py-1 text-[11.5px] font-medium text-[#5C635E]"
                      >
                        {mat}
                      </span>
                    ))}
                  </div>

                  {/* Interior package teaser */}
                  {house.interior && (
                    <div className="mt-3 rounded-xl border border-[#3A5A40]/15 bg-[#E8EFE9]/55 px-3 py-2 text-[11.5px] text-[#2D4632]">
                      <span className="font-semibold">Kèm gợi ý nội thất &amp; thiết bị:</span>{' '}
                      bếp, tủ áo, giường, phòng tắm ({house.interior.totalBudget})
                    </div>
                  )}

                  {/* Actions */}
                  <div className="mt-auto grid grid-cols-2 gap-2.5 pt-5">
                    <button
                      type="button"
                      onClick={() => onViewDetail(house)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E4E1D8] bg-white px-3 py-2 text-[13px] font-medium text-[#1F2421] transition hover:border-[#3A5A40] hover:text-[#3A5A40] cursor-pointer"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Xem chi tiết
                    </button>
                    <button
                      type="button"
                      onClick={() => onSendToStudio(house)}
                      className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#3A5A40] px-3 py-2 text-[13px] font-medium text-white transition hover:bg-[#2D4632] cursor-pointer"
                    >
                      <PenTool className="h-3.5 w-3.5" />
                      Studio 2D/3D
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
