import React, { useMemo } from 'react';
import { X, Printer, Home, FileText } from 'lucide-react';
import FloorPlanSVG from './FloorPlanSVG';
import { calculateEstimate, formatVND } from '../data/format';
import { REGIONS } from '../data/constants';
import { CAMERA_ANGLES } from '../services/gemini';

export default function ArchitectBriefModal({
  isOpen,
  onClose,
  studioSpec,
  filters,
  renderedImages,
  savedHouses,
  notes,
}) {
  const estimate = useMemo(
    () =>
      calculateEstimate({
        width: studioSpec.width,
        depth: studioSpec.depth,
        floors: studioSpec.floors,
        hasParking: studioSpec.hasParking,
        region: REGIONS[0],
        roughRate: REGIONS[0].roughDefault,
        finishingRate: REGIONS[0].finishDefault,
        furnitureLevel: 'tieuchuan',
        roofType: 'betong',
        foundationType: 'bang',
      }),
    [studioSpec]
  );

  if (!isOpen) return null;

  const fallbackMap = {
    front: studioSpec.previewImage || '/images/modern-townhouse.jpg',
    three_quarter: '/images/angle-34-perspective.jpg',
    aerial: '/images/angle-aerial-birdseye.jpg',
    courtyard: '/images/angle-courtyard-rear.jpg',
  };

  const today = new Date().toLocaleDateString('vi-VN');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/60 p-3 backdrop-blur-sm sm:p-6 print-brief-overlay"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="print-brief-sheet flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border border-[#E4E1D8] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Action Bar (hidden on print) */}
        <div className="no-print flex items-center justify-between gap-3 border-b border-[#E4E1D8] bg-[#F7F6F2] px-5 py-3.5 sm:px-7">
          <div className="flex items-center gap-2.5">
            <FileText className="h-5 w-5 text-[#3A5A40]" />
            <div>
              <h2 className="text-[15px] font-bold text-[#1F2421]">
                Hồ sơ Ý tưởng làm việc với Kiến trúc sư
              </h2>
              <p className="text-[12px] text-[#5C635E]">
                Xem trước &amp; chọn “Lưu dưới dạng PDF (Save as PDF)” khi in
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-[#3A5A40] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#2D4632] cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              In / Lưu PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Đóng hồ sơ"
              className="flex h-9 w-9 items-center justify-center rounded-full text-[#5C635E] hover:bg-[#E4E1D8] hover:text-[#1F2421] cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Document Body */}
        <div className="overflow-y-auto p-6 sm:p-8 space-y-6 text-[#1F2421]">
          {/* Letterhead */}
          <div className="flex items-start justify-between border-b-2 border-[#3A5A40] pb-4 print-break-inside-avoid">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#3A5A40] text-white">
                <Home className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold tracking-tight">
                  HomeVision Local — Cẩm nang Thiết kế
                </h1>
                <p className="text-[12.5px] text-[#5C635E]">
                  Phương án ý tưởng sơ bộ &amp; dự toán tham khảo • Ngày xuất: {today}
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[11px] uppercase tracking-wider text-[#5C635E]">
                Ngân sách mục tiêu
              </p>
              <p className="text-lg font-bold text-[#3A5A40]">
                {formatVND(filters.budget)}
              </p>
            </div>
          </div>

          {/* 1. Thông số & Yêu cầu */}
          <section className="print-break-inside-avoid space-y-3">
            <h3 className="text-[14px] font-bold uppercase tracking-wider text-[#3A5A40]">
              1. Thông số khu đất &amp; yêu cầu công năng
            </h3>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 text-[12.5px]">
              <InfoCell label="Mẫu tham chiếu" value={studioSpec.sourceName || 'Tùy chỉnh'} />
              <InfoCell label="Kích thước đất" value={`${studioSpec.width}m × ${studioSpec.depth}m (${Math.round(studioSpec.width * studioSpec.depth)}m²)`} />
              <InfoCell label="Quy mô & Gara" value={`${studioSpec.floors} tầng • ${studioSpec.bedrooms} PN • ${studioSpec.hasParking ? 'Có gara' : 'Không gara'}`} />
              <InfoCell label="Phong cách" value={studioSpec.style} />
            </div>
            <div className="rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] p-3.5 text-[12.5px] leading-relaxed">
              <p>
                <strong>Mô tả mong muốn:</strong> {studioSpec.description}
              </p>
              <p className="mt-1.5">
                <strong>Vật liệu chủ đạo đề xuất:</strong> {studioSpec.material}
              </p>
            </div>
          </section>

          {/* 2. Phối cảnh 3D đa góc nhìn */}
          <section className="print-break-inside-avoid space-y-3">
            <h3 className="text-[14px] font-bold uppercase tracking-wider text-[#3A5A40]">
              2. Phối cảnh 3D tham khảo (4 góc nhìn)
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {CAMERA_ANGLES.map((angle) => {
                const imgUrl = renderedImages[angle.id]?.dataUrl || fallbackMap[angle.id];
                return (
                  <div
                    key={angle.id}
                    className="overflow-hidden rounded-xl border border-[#E4E1D8]"
                  >
                    <img
                      src={imgUrl}
                      alt={angle.label}
                      className="aspect-[4/3] w-full object-cover"
                    />
                    <div className="bg-[#F7F6F2] px-3 py-1.5 text-[11.5px] flex justify-between">
                      <span className="font-semibold">{angle.label}</span>
                      <span className="text-[#5C635E]">{angle.shortDesc}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 3. Sơ đồ công năng 2D */}
          <section className="print-break-inside-avoid space-y-3">
            <h3 className="text-[14px] font-bold uppercase tracking-wider text-[#3A5A40]">
              3. Sơ đồ công năng 2D sơ bộ
            </h3>
            <div className="space-y-3">
              <div className="overflow-hidden rounded-xl border border-[#E4E1D8] p-2">
                <FloorPlanSVG
                  width={studioSpec.width}
                  depth={studioSpec.depth}
                  floor={1}
                  totalFloors={studioSpec.floors}
                  hasParking={studioSpec.hasParking}
                  bedrooms={studioSpec.bedrooms}
                />
              </div>
              {studioSpec.floors >= 2 && (
                <div className="overflow-hidden rounded-xl border border-[#E4E1D8] p-2">
                  <FloorPlanSVG
                    width={studioSpec.width}
                    depth={studioSpec.depth}
                    floor={2}
                    totalFloors={studioSpec.floors}
                    hasParking={studioSpec.hasParking}
                    bedrooms={studioSpec.bedrooms}
                  />
                </div>
              )}
            </div>
          </section>

          {/* 4. Dự toán chi phí sơ bộ */}
          <section className="print-break-inside-avoid space-y-3">
            <h3 className="text-[14px] font-bold uppercase tracking-wider text-[#3A5A40]">
              4. Dự toán chi phí tham khảo (TP.HCM &amp; Miền Nam)
            </h3>
            <table className="w-full border-collapse text-left text-[12.5px]">
              <thead>
                <tr className="border-b border-[#E4E1D8] text-[11.5px] uppercase text-[#5C635E]">
                  <th className="py-2">Hạng mục</th>
                  <th className="py-2 text-right">Diện tích quy đổi</th>
                  <th className="py-2 text-right">Chi phí dự kiến</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EFE9]">
                <tr>
                  <td className="py-2 font-medium">Móng &amp; Phần thô</td>
                  <td className="py-2 text-right text-[#5C635E]">{estimate.totalConstructionArea} m²</td>
                  <td className="py-2 text-right font-semibold">{formatVND(estimate.roughCost)}</td>
                </tr>
                <tr>
                  <td className="py-2 font-medium">Hoàn thiện cơ bản</td>
                  <td className="py-2 text-right text-[#5C635E]">Sàn chính {estimate.mainFloorsArea} m²</td>
                  <td className="py-2 text-right font-semibold">{formatVND(estimate.finishingCost)}</td>
                </tr>
                <tr>
                  <td className="py-2 font-medium">Nội thất cơ bản (Tiêu chuẩn)</td>
                  <td className="py-2 text-right text-[#5C635E]">Theo diện tích sàn</td>
                  <td className="py-2 text-right font-semibold">{formatVND(estimate.furnitureCost)}</td>
                </tr>
                <tr>
                  <td className="py-2 font-medium text-[#8F6C4E]">Dự phòng phát sinh (10%)</td>
                  <td className="py-2 text-right text-[#5C635E]">10%</td>
                  <td className="py-2 text-right font-semibold text-[#8F6C4E]">{formatVND(estimate.contingencyCost)}</td>
                </tr>
                <tr className="bg-[#E8EFE9]/60 font-bold">
                  <td className="py-2.5 pl-2">Tổng dự toán dự kiến</td>
                  <td className="py-2.5 text-right">{estimate.totalConstructionArea} m²</td>
                  <td className="py-2.5 pr-2 text-right text-[#2D4632] text-[14px]">
                    {formatVND(estimate.grandTotal)}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          {/* 5. Ghi chú từ Bộ sưu tập */}
          {savedHouses.length > 0 && (
            <section className="print-break-inside-avoid space-y-2.5">
              <h3 className="text-[14px] font-bold uppercase tracking-wider text-[#3A5A40]">
                5. Ghi chú &amp; mẫu nhà đã lưu
              </h3>
              <ul className="space-y-1.5 text-[12.5px]">
                {savedHouses.slice(0, 5).map((h) => (
                  <li key={h.id} className="rounded-lg bg-[#F7F6F2] px-3 py-2">
                    <span className="font-semibold">{h.name}</span> ({h.style}) —{' '}
                    {formatVND(h.budgetMin)}–{formatVND(h.budgetMax)}
                    {notes[h.id] ? (
                      <p className="mt-0.5 text-[#5C635E] italic">
                        Ghi chú: “{notes[h.id]}”
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function InfoCell({ label, value }) {
  return (
    <div className="rounded-xl border border-[#E4E1D8] px-3 py-2">
      <p className="text-[10.5px] uppercase tracking-wider text-[#5C635E]">{label}</p>
      <p className="mt-0.5 font-semibold text-[#1F2421] leading-snug">{value}</p>
    </div>
  );
}
