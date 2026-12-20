import React from 'react';
import {
  Bookmark,
  Trash2,
  Scale,
  Check,
  PenTool,
  Eye,
  NotebookPen,
  ArrowRight,
} from 'lucide-react';
import { formatBudgetRange } from '../data/format';

export default function CollectionTab({
  houses,
  savedIds,
  notes,
  compareIds,
  onToggleSave,
  onUpdateNote,
  onToggleCompare,
  onViewDetail,
  onSendToStudio,
  onGoExplore,
}) {
  const savedHouses = houses.filter((h) => savedIds.includes(h.id));
  const compareHouses = savedHouses.filter((h) => compareIds.includes(h.id));

  if (savedHouses.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-[#CFCBC0] bg-white px-6 py-20 text-center animate-fade-up">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#E8EFE9] text-[#3A5A40]">
          <Bookmark className="h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-[#1F2421]">
          Bộ sưu tập của bạn đang trống
        </h2>
        <p className="mx-auto mt-2 max-w-md text-[14px] text-[#5C635E]">
          Hãy nhấn biểu tượng lưu trên các mẫu nhà yêu thích ở tab Khám phá để ghi chú cá nhân
          và đặt tối đa 3 phương án lên bàn cân so sánh.
        </p>
        <button
          type="button"
          onClick={onGoExplore}
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#3A5A40] px-5 py-2.5 text-[13.5px] font-semibold text-white transition hover:bg-[#2D4632] cursor-pointer"
        >
          Khám phá mẫu nhà
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E4E1D8] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#1F2421] sm:text-[32px]">
            Bộ sưu tập &amp; So sánh Phương án
          </h1>
          <p className="mt-1.5 text-[14.5px] text-[#5C635E]">
            Toàn bộ dữ liệu và ghi chú cá nhân được lưu tự động trong trình duyệt (LocalStorage).
          </p>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-[#3A5A40]/25 bg-[#E8EFE9] px-4 py-2 text-[13px] font-semibold text-[#2D4632]">
          <Scale className="h-4 w-4" />
          Đang so sánh {compareHouses.length}/3 mẫu
        </div>
      </section>

      {/* Side-by-side Comparison Matrix */}
      {compareHouses.length > 0 && (
        <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#1F2421]">
              <Scale className="h-4.5 w-4.5 text-[#3A5A40]" />
              Bảng so sánh song song ({compareHouses.length} mẫu)
            </h2>
            {compareHouses.length < 3 && (
              <span className="text-[12px] text-[#5C635E]">
                Bạn có thể chọn thêm {3 - compareHouses.length} mẫu bên dưới
              </span>
            )}
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#E4E1D8]">
                  <th className="w-[180px] py-3 pr-4 text-[12px] font-semibold uppercase tracking-wider text-[#5C635E]">
                    Tiêu chí
                  </th>
                  {compareHouses.map((h) => (
                    <th key={h.id} className="px-4 py-3 align-bottom">
                      <div className="overflow-hidden rounded-xl aspect-[16/10] w-full max-w-[240px] mb-2 bg-[#EAE6DC]">
                        <img
                          src={h.image}
                          alt={h.name}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p className="text-[14.5px] font-bold text-[#1F2421]">{h.name}</p>
                      <p className="text-[12px] font-medium text-[#5C635E]">{h.style}</p>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1EFE9]">
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-[#5C635E]">Diện tích phù hợp</td>
                  {compareHouses.map((h) => (
                    <td key={h.id} className="px-4 py-3.5 font-semibold text-[#1F2421]">
                      {h.area} m² ({h.width}×{h.depth}m)
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-[#5C635E]">Ngân sách dự kiến</td>
                  {compareHouses.map((h) => (
                    <td key={h.id} className="px-4 py-3.5 font-bold text-[#3A5A40]">
                      {formatBudgetRange(h.budgetMin, h.budgetMax)}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-[#5C635E]">Số tầng / Phòng ngủ</td>
                  {compareHouses.map((h) => (
                    <td key={h.id} className="px-4 py-3.5 text-[#1F2421]">
                      {h.floors} tầng • {h.bedrooms} phòng ngủ •{' '}
                      {h.hasParking ? 'Có gara' : 'Không gara'}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3.5 pr-4 font-semibold text-[#5C635E]">Vật liệu chủ đạo</td>
                  {compareHouses.map((h) => (
                    <td key={h.id} className="px-4 py-3.5 text-[#1F2421]">
                      {h.materials.join(' • ')}
                    </td>
                  ))}
                </tr>
                <tr className="align-top">
                  <td className="py-3.5 pr-4 font-semibold text-[#5C635E]">Nội thất &amp; thiết bị</td>
                  {compareHouses.map((h) => (
                    <td key={h.id} className="px-4 py-3.5 text-[12.5px] text-[#1F2421]">
                      {h.interior ? (
                        <div className="space-y-1">
                          <p className="font-semibold text-[#3A5A40]">
                            Dự toán: {h.interior.totalBudget}
                          </p>
                          <p><strong>Bếp:</strong> {h.interior.kitchen?.title}</p>
                          <p><strong>Tủ áo:</strong> {h.interior.wardrobe?.title}</p>
                          <p><strong>P. tắm:</strong> {h.interior.bathroom?.title}</p>
                        </div>
                      ) : (
                        'Đang cập nhật'
                      )}
                    </td>
                  ))}
                </tr>
                <tr className="align-top">
                  <td className="py-3.5 pr-4 font-semibold text-[#2D4632]">Ưu điểm</td>
                  {compareHouses.map((h) => (
                    <td key={h.id} className="px-4 py-3.5 text-[#1F2421]">
                      <ul className="space-y-1">
                        {h.pros.map((p, i) => (
                          <li key={i} className="flex gap-1.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#3A5A40]" />
                            <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
                <tr className="align-top">
                  <td className="py-3.5 pr-4 font-semibold text-[#8F6C4E]">Nhược điểm</td>
                  {compareHouses.map((h) => (
                    <td key={h.id} className="px-4 py-3.5 text-[#5C635E]">
                      <ul className="space-y-1">
                        {h.cons.map((c, i) => (
                          <li key={i} className="flex gap-1.5">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B08968]" />
                            <span>{c}</span>
                          </li>
                        ))}
                      </ul>
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Saved List with Personal Notes */}
      <section className="grid gap-5 md:grid-cols-2">
        {savedHouses.map((house) => {
          const isCompared = compareIds.includes(house.id);
          return (
            <article
              key={house.id}
              className={`flex flex-col gap-4 rounded-3xl border bg-white p-4 studio-shadow transition sm:p-5 ${
                isCompared ? 'border-[#3A5A40]' : 'border-[#E4E1D8]'
              }`}
            >
              <div className="flex gap-4">
                <img
                  src={house.image}
                  alt={house.name}
                  className="h-24 w-28 shrink-0 rounded-2xl object-cover bg-[#EAE6DC] sm:h-28 sm:w-36"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B08968]">
                        {house.style}
                      </span>
                      <h3 className="text-[16.5px] font-bold text-[#1F2421] leading-snug">
                        {house.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToggleSave(house.id)}
                      title="Xóa khỏi Bộ sưu tập"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#5C635E] transition hover:bg-[#F7E8E5] hover:text-[#8A3B2D] cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="mt-1 text-[12.5px] text-[#5C635E]">
                    {house.area} m² • {house.floors} tầng • {house.bedrooms} PN
                  </p>
                  <p className="mt-1 text-[14px] font-bold text-[#3A5A40]">
                    {formatBudgetRange(house.budgetMin, house.budgetMax)}
                  </p>
                </div>
              </div>

              {/* Personal Note */}
              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-[12px] font-medium text-[#5C635E]">
                  <NotebookPen className="h-3.5 w-3.5 text-[#B08968]" />
                  Ghi chú cá nhân
                </label>
                <textarea
                  rows={2}
                  value={notes[house.id] || ''}
                  onChange={(e) => onUpdateNote(house.id, e.target.value)}
                  placeholder="VD: Thích mặt tiền gỗ này, muốn bàn lại với KTS về hướng bếp..."
                  className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[12.5px] text-[#1F2421] outline-none transition focus:border-[#3A5A40] focus:bg-white"
                />
              </div>

              {/* Card Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#F1EFE9] pt-3">
                <button
                  type="button"
                  onClick={() => onToggleCompare(house.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold transition cursor-pointer ${
                    isCompared
                      ? 'border-[#3A5A40] bg-[#3A5A40] text-white'
                      : 'border-[#E4E1D8] bg-white text-[#1F2421] hover:border-[#3A5A40]'
                  }`}
                >
                  {isCompared ? <Check className="h-3.5 w-3.5" /> : <Scale className="h-3.5 w-3.5" />}
                  {isCompared ? 'Đang so sánh' : 'Chọn so sánh'}
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onViewDetail(house)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[12.5px] font-medium text-[#5C635E] hover:bg-[#F1EFE9] hover:text-[#1F2421] cursor-pointer"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Chi tiết
                  </button>
                  <button
                    type="button"
                    onClick={() => onSendToStudio(house)}
                    className="inline-flex items-center gap-1 rounded-full bg-[#E8EFE9] px-3 py-1.5 text-[12.5px] font-semibold text-[#2D4632] hover:bg-[#3A5A40] hover:text-white transition cursor-pointer"
                  >
                    <PenTool className="h-3.5 w-3.5" />
                    Studio 2D/3D
                  </button>
                </div>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
}
