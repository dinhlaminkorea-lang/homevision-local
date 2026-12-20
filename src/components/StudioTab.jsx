import React, { useState, useRef, useMemo } from 'react';
import {
  PenTool,
  Download,
  Image as ImageIcon,
  Copy,
  Check,
  Sparkles,
  Wand2,
  Loader2,
} from 'lucide-react';
import FloorPlanSVG from './FloorPlanSVG';
import { HOUSE_STYLES } from '../data/constants';
import { generateEnhanced3DPrompt } from '../services/gemini';

function getPreviewImage(style) {
  if (style === 'Tropical / Nhiệt đới') return '/images/tropical-villa.jpg';
  if (style === 'Indochine') return '/images/indochine-2f.jpg';
  if (style === 'Japandi') return '/images/japandi-2f.jpg';
  if (style === 'Tân cổ điển') return '/images/neoclassic-3f.jpg';
  if (style === 'Tối giản / Minimalism') return '/images/minimal-2f-garage.jpg';
  return '/images/modern-townhouse.jpg';
}

export default function StudioTab({
  studioSpec,
  onUpdateStudioSpec,
  apiKey,
  onOpenSettings,
  onNotify,
}) {
  const [activeFloor, setActiveFloor] = useState(1);
  const [copiedLang, setCopiedLang] = useState(null);
  const [aiPrompts, setAiPrompts] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showRenderOverlay, setShowRenderOverlay] = useState(false);
  const svgRef = useRef(null);

  const floorOptions = useMemo(
    () => Array.from({ length: Math.min(3, Math.max(1, studioSpec.floors)) }, (_, i) => i + 1),
    [studioSpec.floors]
  );

  // Sync activeFloor if user reduces total floors
  const safeFloor = Math.min(activeFloor, floorOptions[floorOptions.length - 1]);

  const localPromptVi = useMemo(() => {
    const parkingText = studioSpec.hasParking
      ? 'có khoảng sân trước hoặc gara đậu ô tô gọn gàng'
      : 'khoảng sân vườn xanh mát phía trước';
    return `Phối cảnh 3D ngoại thất ngôi nhà Việt Nam ${studioSpec.floors} tầng phong cách ${studioSpec.style}, mặt tiền ${studioSpec.width}m × chiều sâu ${studioSpec.depth}m, ${parkingText}. Vật liệu chủ đạo: ${studioSpec.material}. Ban công trồng cây xanh nhiệt đới, cửa kính khung nhôm mảnh đón sáng tự nhiên, ánh sáng hoàng hôn dịu ấm, góc chụp kiến trúc tạp chí Architectural Digest, siêu thực tế, sắc nét.`;
  }, [studioSpec]);

  const localPromptEn = useMemo(() => {
    const parkingEn = studioSpec.hasParking
      ? 'with integrated ground-floor car parking courtyard'
      : 'with serene front pebble garden';
    return `Photorealistic architectural photography of a ${studioSpec.floors}-story modern Vietnamese house in ${studioSpec.style} style, ${studioSpec.width}m wide facade by ${studioSpec.depth}m deep, ${parkingEn}, main materials: ${studioSpec.material}, lush tropical greenery on balconies, slim-frame aluminum sliding glass doors, warm golden afternoon light, quiet clean streetscape, Architectural Digest aesthetic, 8k resolution, crisp detail, no text, no watermark.`;
  }, [studioSpec]);

  const promptVi = aiPrompts?.vi || localPromptVi;
  const promptEn = aiPrompts?.en || localPromptEn;

  const previewImage = studioSpec.previewImage || getPreviewImage(studioSpec.style);

  const handleCopy = async (text, lang) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLang(lang);
      onNotify?.(`Đã sao chép Prompt 3D (${lang === 'vi' ? 'Tiếng Việt' : 'Tiếng Anh'})!`);
      setTimeout(() => setCopiedLang(null), 2000);
    } catch {
      onNotify?.('Không thể tự động sao chép, vui lòng chọn và nhấn Ctrl+C.');
    }
  };

  const handleDownloadSVG = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `homevision-mat-bang-tang-${safeFloor}.svg`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify?.(`Đã tải xuống bản vẽ SVG Tầng ${safeFloor}!`);
  };

  const handleDownloadPNG = () => {
    if (!svgRef.current) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svgRef.current);
    const svgBlob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1520;
      canvas.height = 760;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#FCFBF8';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      const pngUrl = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = pngUrl;
      a.download = `homevision-mat-bang-tang-${safeFloor}.png`;
      a.click();
      onNotify?.(`Đã xuất bản vẽ PNG Tầng ${safeFloor}!`);
    };
    img.src = url;
  };

  const handleRender3D = async () => {
    setIsGenerating(true);
    setShowRenderOverlay(true);
    try {
      if (apiKey && apiKey.trim().length > 8) {
        const result = await generateEnhanced3DPrompt(apiKey, studioSpec);
        setAiPrompts(result);
        onNotify?.('AI đã tối ưu Prompt 3D chuyên sâu và cập nhật bản phối cảnh!');
      } else {
        await new Promise((r) => setTimeout(r, 700));
        setAiPrompts(null);
        onNotify?.(
          'Đang hiển thị phối cảnh 3D mẫu chất lượng cao. Nhập Gemini API Key để kích hoạt AI nâng cấp Prompt!'
        );
      }
    } catch (err) {
      onNotify?.(`Không gọi được Gemini API: ${err.message}. Đang dùng chế độ offline.`, 'info');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E4E1D8] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#1F2421] sm:text-[32px]">
            Studio Thiết kế (Sơ đồ 2D &amp; Phối cảnh 3D)
          </h1>
          <p className="mt-1.5 text-[14.5px] text-[#5C635E]">
            Phác thảo nhanh mặt bằng công năng 2D tương tác, xuất SVG/PNG và tạo bộ Prompt kiến trúc 3D chuẩn studio.
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E1D8] bg-white px-4 py-2.5 text-[13px] text-[#5C635E] studio-shadow">
          Mẫu đang chọn:{' '}
          <span className="font-semibold text-[#1F2421]">
            {studioSpec.sourceName || 'Tùy chỉnh mới'}
          </span>
        </div>
      </section>

      {/* Description & Parameters Input */}
      <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6">
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-2">
            <label
              htmlFor="studio-description"
              className="flex items-center gap-2 text-[13.5px] font-semibold text-[#1F2421]"
            >
              <PenTool className="h-4 w-4 text-[#3A5A40]" />
              Mô tả yêu cầu mặt bằng &amp; không gian
            </label>
            <textarea
              id="studio-description"
              rows={3}
              value={studioSpec.description}
              onChange={(e) => onUpdateStudioSpec({ description: e.target.value })}
              placeholder="Ví dụ: Nhà 5x20m, 2 tầng, có sân trước đậu ô tô, phòng khách thông thoáng liên thông bếp, 3 phòng ngủ có giếng trời..."
              className="w-full rounded-2xl border border-[#E4E1D8] bg-[#F7F6F2] p-3.5 text-[13.5px] leading-relaxed text-[#1F2421] outline-none transition focus:border-[#3A5A40] focus:bg-white"
            />
          </div>

          <div className="lg:col-span-6 grid grid-cols-2 gap-3 sm:grid-cols-4 items-end">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Mặt tiền (m)
              </label>
              <input
                type="number"
                min={3.5}
                max={20}
                step={0.5}
                value={studioSpec.width}
                onChange={(e) =>
                  onUpdateStudioSpec({ width: Math.max(3.5, Number(e.target.value) || 5) })
                }
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13.5px] font-semibold outline-none focus:border-[#3A5A40] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Chiều sâu (m)
              </label>
              <input
                type="number"
                min={10}
                max={35}
                step={0.5}
                value={studioSpec.depth}
                onChange={(e) =>
                  onUpdateStudioSpec({ depth: Math.max(10, Number(e.target.value) || 20) })
                }
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13.5px] font-semibold outline-none focus:border-[#3A5A40] focus:bg-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Số tầng
              </label>
              <select
                value={studioSpec.floors}
                onChange={(e) => onUpdateStudioSpec({ floors: Number(e.target.value) })}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13.5px] font-semibold outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
              >
                <option value={1}>1 tầng</option>
                <option value={2}>2 tầng</option>
                <option value={3}>3 tầng</option>
                <option value={4}>4 tầng</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Gara ô tô
              </label>
              <button
                type="button"
                onClick={() => onUpdateStudioSpec({ hasParking: !studioSpec.hasParking })}
                className={`w-full rounded-xl border px-3 py-2 text-[13px] font-semibold transition cursor-pointer ${
                  studioSpec.hasParking
                    ? 'border-[#3A5A40] bg-[#E8EFE9] text-[#2D4632]'
                    : 'border-[#E4E1D8] bg-[#F7F6F2] text-[#5C635E]'
                }`}
              >
                {studioSpec.hasParking ? 'Có gara' : 'Không'}
              </button>
            </div>

            <div className="col-span-2">
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Phong cách phối cảnh
              </label>
              <select
                value={studioSpec.style}
                onChange={(e) =>
                  onUpdateStudioSpec({
                    style: e.target.value,
                    previewImage: getPreviewImage(e.target.value),
                  })
                }
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13px] font-medium outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
              >
                {HOUSE_STYLES.filter((s) => s !== 'Tất cả').map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="col-span-2">
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Vật liệu nhấn mặt tiền
              </label>
              <input
                type="text"
                value={studioSpec.material}
                onChange={(e) => onUpdateStudioSpec({ material: e.target.value })}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13px] font-medium outline-none focus:border-[#3A5A40] focus:bg-white"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Main Workspace: 2D Floor Plan & 3D Render */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* 2D Interactive Blueprint */}
        <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6 xl:col-span-7 flex flex-col">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#1F2421]">
                Bản vẽ sơ đồ công năng 2D (SVG tương tác)
              </h2>
              <p className="text-[12.5px] text-[#5C635E]">
                Tự động bố trí Sân/Gara, Khách, Bếp, Phòng ngủ, WC, Cầu thang &amp; Giếng trời
              </p>
            </div>

            <div className="flex items-center gap-1.5 rounded-full bg-[#F7F6F2] p-1">
              {floorOptions.map((fl) => (
                <button
                  key={fl}
                  type="button"
                  onClick={() => setActiveFloor(fl)}
                  className={`rounded-full px-3.5 py-1.5 text-[12.5px] font-semibold transition cursor-pointer ${
                    safeFloor === fl
                      ? 'bg-[#3A5A40] text-white'
                      : 'text-[#5C635E] hover:text-[#1F2421]'
                  }`}
                >
                  Tầng {fl}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-[#E4E1D8] bg-[#FCFBF8] p-2">
            <FloorPlanSVG
              ref={svgRef}
              width={studioSpec.width}
              depth={studioSpec.depth}
              floor={safeFloor}
              totalFloors={studioSpec.floors}
              hasParking={studioSpec.hasParking}
              bedrooms={studioSpec.bedrooms}
            />
          </div>

          {/* Export Actions */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap gap-3 text-[11.5px] text-[#5C635E]">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-[#1F2421]/30 bg-[#E8EFE9]" />
                Phòng ngủ
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-[#1F2421]/30 bg-[#DDE7DF]" />
                Cây xanh / Giếng trời
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded border border-[#1F2421]/30 bg-[#F4EDE6]" />
                Cầu thang
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadSVG}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#E4E1D8] bg-white px-3.5 py-2 text-[12.5px] font-medium text-[#1F2421] transition hover:border-[#3A5A40] hover:text-[#3A5A40] cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Tải SVG
              </button>
              <button
                type="button"
                onClick={handleDownloadPNG}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1F2421] px-3.5 py-2 text-[12.5px] font-medium text-white transition hover:bg-[#3A5A40] cursor-pointer"
              >
                <ImageIcon className="h-3.5 w-3.5" />
                Tải PNG
              </button>
            </div>
          </div>
        </section>

        {/* 3D AI Render & Prompt Generator */}
        <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6 xl:col-span-5 flex flex-col gap-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[16px] font-semibold text-[#1F2421]">
                Phối cảnh 3D &amp; AI Prompt Generator
              </h2>
              <p className="text-[12.5px] text-[#5C635E]">
                Tối ưu cho Imagen / Midjourney / Nano Banana
              </p>
            </div>
            <button
              type="button"
              onClick={handleRender3D}
              disabled={isGenerating}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3A5A40] px-4 py-2 text-[13px] font-semibold text-white transition hover:bg-[#2D4632] disabled:opacity-60 cursor-pointer"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Wand2 className="h-4 w-4" />
              )}
              {isGenerating ? 'Đang xử lý...' : 'Render phối cảnh 3D'}
            </button>
          </div>

          {/* 3D Preview Box */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E4E1D8] bg-[#1F2421]">
            <img
              src={previewImage}
              alt="Phối cảnh 3D ngoại thất"
              className={`h-full w-full object-cover transition duration-500 ${
                isGenerating ? 'scale-105 opacity-70 blur-[1px]' : 'opacity-100'
              }`}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/75 via-transparent to-transparent" />
            <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2 text-white">
              <div className="text-[12px]">
                <p className="font-semibold">
                  {studioSpec.style} • {studioSpec.floors} tầng ({studioSpec.width}×{studioSpec.depth}m)
                </p>
                <p className="text-white/75 text-[11px]">
                  {showRenderOverlay && aiPrompts
                    ? 'Prompt đã tối ưu bằng Gemini AI'
                    : 'Ảnh phối cảnh tham chiếu chất lượng cao'}
                </p>
              </div>
              {!apiKey && (
                <button
                  type="button"
                  onClick={onOpenSettings}
                  className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-medium backdrop-blur hover:bg-white/30 cursor-pointer"
                >
                  Kết nối AI
                </button>
              )}
            </div>
          </div>

          {/* VI Prompt */}
          <div className="rounded-2xl bg-[#F7F6F2] p-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-wider text-[#3A5A40]">
                <Sparkles className="h-3.5 w-3.5" />
                Prompt Tiếng Việt
              </span>
              <button
                type="button"
                onClick={() => handleCopy(promptVi, 'vi')}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#1F2421] shadow-sm transition hover:text-[#3A5A40] cursor-pointer"
              >
                {copiedLang === 'vi' ? (
                  <>
                    <Check className="h-3 w-3 text-[#3A5A40]" />
                    Đã copy
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy
                  </>
                )}
              </button>
            </div>
            <p className="text-[12.5px] leading-relaxed text-[#5C635E]">{promptVi}</p>
          </div>

          {/* EN Prompt */}
          <div className="rounded-2xl bg-[#F4EDE6]/70 p-3.5">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-[11.5px] font-semibold uppercase tracking-wider text-[#7D5838]">
                Prompt Tiếng Anh (Midjourney / Imagen)
              </span>
              <button
                type="button"
                onClick={() => handleCopy(promptEn, 'en')}
                className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11.5px] font-medium text-[#1F2421] shadow-sm transition hover:text-[#7D5838] cursor-pointer"
              >
                {copiedLang === 'en' ? (
                  <>
                    <Check className="h-3 w-3 text-[#3A5A40]" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy Prompt 3D
                  </>
                )}
              </button>
            </div>
            <p className="text-[12.5px] leading-relaxed text-[#5C635E]">{promptEn}</p>
          </div>
        </section>
      </div>
    </div>
  );
}
