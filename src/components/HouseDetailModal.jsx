import React from 'react';
import {
  X,
  Bookmark,
  PenTool,
  Wind,
  PiggyBank,
  CheckCircle2,
  AlertCircle,
  Layers,
  BedDouble,
  Maximize2,
  Car,
  Compass,
} from 'lucide-react';
import {
  formatBudgetRange,
  evaluateBudgetFit,
  BUDGET_FIT_META,
} from '../data/format';

export default function HouseDetailModal({
  house,
  userBudget,
  isSaved,
  onClose,
  onToggleSave,
  onSendToStudio,
}) {
  if (!house) return null;

  const fit = evaluateBudgetFit(house.budgetMin, house.budgetMax, userBudget);
  const fitMeta = BUDGET_FIT_META[fit];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/55 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-house-title"
        className="relative max-h-[92vh] w-full max-w-4xl overflow-hidden rounded-3xl border border-[#E4E1D8] bg-[#F7F6F2] shadow-2xl flex flex-col animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Hero Image */}
        <div className="relative h-60 w-full shrink-0 sm:h-72 overflow-hidden bg-[#1F2421]">
          <img
            src={house.image}
            alt={house.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/85 via-[#1F2421]/25 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng chi tiết"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1F2421] shadow-md backdrop-blur transition hover:bg-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/92 px-3 py-1 text-[11.5px] font-semibold text-[#1F2421]">
                  {house.style}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-semibold ${fitMeta.className}`}
                >
                  <span className={`h-1.5 w-1.5 rounded-full ${fitMeta.dot}`} />
                  {fitMeta.label}
                </span>
                {house.isNew && (
                  <span className="rounded-full bg-[#B08968] px-2.5 py-1 text-[11px] font-semibold text-white">
                    Xu hướng {house.yearTrend}
                  </span>
                )}
              </div>
              <h2
                id="modal-house-title"
                className="text-2xl font-bold tracking-tight text-white sm:text-[28px]"
              >
                {house.name}
              </h2>
            </div>

            <div className="rounded-2xl bg-white/15 px-4 py-2 text-white backdrop-blur-md border border-white/20 shrink-0">
              <p className="text-[11px] uppercase tracking-wider text-white/80">
                Ngân sách ước tính
              </p>
              <p className="text-lg font-bold">
                {formatBudgetRange(house.budgetMin, house.budgetMax)}
              </p>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="overflow-y-auto p-5 sm:p-7 space-y-6">
          {/* Quick Specs Strip */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
            <SpecChip icon={Maximize2} label="Diện tích đất" value={`${house.area} m² (${house.width}×${house.depth}m)`} />
            <SpecChip icon={Layers} label="Quy mô" value={`${house.floors} tầng`} />
            <SpecChip icon={BedDouble} label="Phòng ngủ" value={`${house.bedrooms} phòng`} />
            <SpecChip icon={Car} label="Đậu ô tô" value={house.hasParking ? 'Có gara/sân' : 'Không'} />
            <SpecChip icon={Compass} label="Hướng hợp" value={house.orientations.slice(0, 2).join(', ')} />
          </div>

          <p className="text-[15px] leading-relaxed text-[#1F2421]">
            {house.tagline}
          </p>

          {/* Pros & Cons */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#3A5A40]/20 bg-[#E8EFE9]/60 p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2 text-[#2D4632] font-semibold text-[14.5px]">
                <CheckCircle2 className="h-4.5 w-4.5" />
                Ưu điểm nổi bật
              </div>
              <ul className="space-y-2 text-[13.5px] leading-relaxed text-[#1F2421]">
                {house.pros.map((pro, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3A5A40]" />
                    <span>{pro}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-[#B08968]/30 bg-[#F4EDE6]/70 p-4 sm:p-5">
              <div className="mb-3 flex items-center gap-2 text-[#7D5838] font-semibold text-[14.5px]">
                <AlertCircle className="h-4.5 w-4.5" />
                Điểm cần lưu ý
              </div>
              <ul className="space-y-2 text-[13.5px] leading-relaxed text-[#1F2421]">
                {house.cons.map((con, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B08968]" />
                    <span>{con}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Ventilation & Budget Alternatives */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[#E4E1D8] bg-white p-4 sm:p-5">
              <div className="mb-2 flex items-center gap-2 text-[#1F2421] font-semibold text-[14.5px]">
                <Wind className="h-4.5 w-4.5 text-[#3A5A40]" />
                Giải pháp thông gió &amp; ánh sáng
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#5C635E]">
                {house.ventilation}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E4E1D8] bg-white p-4 sm:p-5">
              <div className="mb-2 flex items-center gap-2 text-[#1F2421] font-semibold text-[14.5px]">
                <PiggyBank className="h-4.5 w-4.5 text-[#B08968]" />
                Vật liệu thay thế tiết kiệm
              </div>
              <p className="text-[13.5px] leading-relaxed text-[#5C635E]">
                {house.savingAlternatives}
              </p>
            </div>
          </div>

          {/* Interior Furniture & Appliances Recommendations */}
          {house.interior && (
            <div className="rounded-2xl border border-[#3A5A40]/20 bg-white p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1EFE9] pb-3">
                <div>
                  <h3 className="text-[15px] font-bold text-[#1F2421]">
                    Gợi ý Nội thất &amp; Thiết bị bên trong
                  </h3>
                  <p className="text-[12px] text-[#5C635E]">
                    Đồng bộ phong cách {house.style} — tủ bếp, tủ quần áo, phòng ngủ, giường &amp; phòng tắm
                  </p>
                </div>
                {house.interior.totalBudget && (
                  <span className="rounded-full bg-[#E8EFE9] px-3 py-1 text-[12px] font-bold text-[#2D4632]">
                    Dự toán nội thất: {house.interior.totalBudget}
                  </span>
                )}
              </div>

              <div className="grid gap-3 md:grid-cols-2">
                <InteriorCard icon="🍽️" data={house.interior.kitchen} />
                <InteriorCard icon="🚪" data={house.interior.wardrobe} />
                <InteriorCard icon="🛏️" data={house.interior.bedroom} />
                <InteriorCard icon="🚿" data={house.interior.bathroom} />
              </div>

              {house.interior.livingRoom && (
                <InteriorCard icon="🛋️" data={house.interior.livingRoom} />
              )}
            </div>
          )}

          {/* Materials & Highlights */}
          <div className="rounded-2xl border border-[#E4E1D8] bg-white p-4 sm:p-5">
            <h3 className="mb-3 text-[14.5px] font-semibold text-[#1F2421]">
              Công năng &amp; vật liệu đề xuất
            </h3>
            <ul className="mb-4 space-y-1.5 text-[13.5px] text-[#5C635E]">
              {house.highlights.map((h, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#3A5A40]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-2">
              {house.materials.map((m, idx) => (
                <span
                  key={idx}
                  className="rounded-full border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-1 text-[12px] font-medium text-[#1F2421]"
                >
                  {m}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E4E1D8] bg-white px-5 py-4 sm:px-7">
          <button
            type="button"
            onClick={() => onToggleSave(house.id)}
            className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[13.5px] font-medium transition cursor-pointer ${
              isSaved
                ? 'border-[#3A5A40] bg-[#E8EFE9] text-[#2D4632]'
                : 'border-[#E4E1D8] bg-white text-[#1F2421] hover:border-[#3A5A40]'
            }`}
          >
            <Bookmark
              className="h-4 w-4"
              fill={isSaved ? 'currentColor' : 'none'}
            />
            {isSaved ? 'Đã lưu trong Bộ sưu tập' : 'Lưu vào Bộ sưu tập'}
          </button>

          <button
            type="button"
            onClick={() => {
              onSendToStudio(house);
              onClose();
            }}
            className="inline-flex items-center gap-2 rounded-full bg-[#3A5A40] px-5 py-2.5 text-[13.5px] font-semibold text-white shadow-sm transition hover:bg-[#2D4632] cursor-pointer"
          >
            <PenTool className="h-4 w-4" />
            Đưa sang Studio 2D/3D
          </button>
        </div>
      </div>
    </div>
  );
}

function SpecChip({ icon: Icon, label, value }) {
  return (
    <div className="rounded-2xl border border-[#E4E1D8] bg-white px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-[11px] text-[#5C635E]">
        <Icon className="h-3.5 w-3.5 text-[#3A5A40]" />
        <span>{label}</span>
      </div>
      <p className="mt-1 text-[13px] font-semibold text-[#1F2421] truncate" title={value}>
        {value}
      </p>
    </div>
  );
}

function InteriorCard({ icon, data }) {
  if (!data) return null;
  return (
    <div className="rounded-2xl border border-[#E4E1D8] bg-[#F7F6F2]/75 p-3.5 space-y-1.5">
      <div className="flex items-start justify-between gap-2">
        <p className="text-[13.5px] font-bold text-[#1F2421] leading-snug">
          <span className="mr-1.5">{icon}</span>
          {data.title}
        </p>
        {data.cost && (
          <span className="shrink-0 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-semibold text-[#8F6C4E] border border-[#E4E1D8]">
            {data.cost}
          </span>
        )}
      </div>
      <p className="text-[12.5px] leading-relaxed text-[#1F2421]">
        <span className="font-semibold text-[#3A5A40]">Thiết kế:</span> {data.design}
      </p>
      <p className="text-[12.5px] leading-relaxed text-[#5C635E]">
        <span className="font-semibold text-[#7D5838]">Thiết bị / Vật tư:</span> {data.appliances}
      </p>
    </div>
  );
}
