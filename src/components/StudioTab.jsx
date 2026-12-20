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
  Grid2x2,
  Maximize2,
  X,
  Camera,
} from 'lucide-react';
import FloorPlanSVG from './FloorPlanSVG';
import { HOUSE_STYLES } from '../data/constants';
import { CAMERA_ANGLES, generateEnhanced3DPrompt } from '../services/gemini';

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
  const [activeAngleId, setActiveAngleId] = useState('front');
  const [viewMode, setViewMode] = useState('single'); // 'single' | 'grid'
  const [lightboxAngle, setLightboxAngle] = useState(null);
  const [copiedLang, setCopiedLang] = useState(null);
  const [aiAnglePrompts, setAiAnglePrompts] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const svgRef = useRef(null);

  const floorOptions = useMemo(
    () => Array.from({ length: Math.min(3, Math.max(1, studioSpec.floors)) }, (_, i) => i + 1),
    [studioSpec.floors]
  );

  const safeFloor = Math.min(activeFloor, floorOptions[floorOptions.length - 1]);
  const frontPreviewImage = studioSpec.previewImage || getPreviewImage(studioSpec.style);

  // Build 4 distinct camera views with matching images and angle-specific VI/EN prompts
  const angleViews = useMemo(() => {
    const parkingVi = studioSpec.hasParking
      ? 'có khoảng sân trước hoặc gara đậu ô tô gọn gàng'
      : 'khoảng sân vườn xanh mát phía trước';
    const parkingEn = studioSpec.hasParking
      ? 'with integrated ground-floor car parking courtyard'
      : 'with serene front pebble garden';

    const imageMap = {
      front: frontPreviewImage,
      three_quarter: '/images/angle-34-perspective.jpg',
      aerial: '/images/angle-aerial-birdseye.jpg',
      courtyard: '/images/angle-courtyard-rear.jpg',
    };

    return CAMERA_ANGLES.map((angle) => {
      const localVi = `${angle.viTag} của ngôi nhà Việt Nam ${studioSpec.floors} tầng phong cách ${studioSpec.style}, mặt tiền ${studioSpec.width}m × chiều sâu ${studioSpec.depth}m, ${parkingVi}. Vật liệu chủ đạo đồng nhất: ${studioSpec.material}. Ánh sáng tự nhiên dịu ấm, cây xanh nhiệt đới, phong cách Architectural Digest, siêu thực tế, sắc nét.`;
      const localEn = `Photorealistic architectural photography, ${angle.enTag} of a ${studioSpec.floors}-story modern Vietnamese house in ${studioSpec.style} style, ${studioSpec.width}m wide by ${studioSpec.depth}m deep, ${parkingEn}, consistent materials: ${studioSpec.material}, warm golden afternoon light, Architectural Digest aesthetic, 8k resolution, no text, no watermark.`;

      const aiSet = aiAnglePrompts?.[angle.id];
      return {
        ...angle,
        image: imageMap[angle.id] || frontPreviewImage,
        promptVi: aiSet?.vi || localVi,
        promptEn: aiSet?.en || localEn,
        isAiEnhanced: Boolean(aiSet?.vi || aiSet?.en),
      };
    });
  }, [studioSpec, frontPreviewImage, aiAnglePrompts]);

  const currentView = angleViews.find((v) => v.id === activeAngleId) || angleViews[0];

  const handleCopy = async (text, langKey, label) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedLang(langKey);
      onNotify?.(`Đã sao chép ${label}!`);
      setTimeout(() => setCopiedLang(null), 2000);
    } catch {
      onNotify?.('Không thể tự động sao chép, vui lòng chọn và nhấn Ctrl+C.', 'info');
    }
  };

  const handleCopyAllAngles = () => {
    const bundle = angleViews
      .map(
        (v, idx) =>
          `[${idx + 1}. ${v.label.toUpperCase()} - ${v.shortDesc}]\nEN: ${v.promptEn}\nVI: ${v.promptVi}`
      )
      .join('\n\n');
    handleCopy(bundle, 'all', 'trọn bộ Prompt 4 góc nhìn');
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
      canvas.height = 820;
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
    try {
      if (apiKey && apiKey.trim().length > 8) {
        const result = await generateEnhanced3DPrompt(apiKey, studioSpec);
        setAiAnglePrompts(result);
        setViewMode('grid');
        onNotify?.('AI đã tối ưu trọn bộ 4 góc nhìn phối cảnh 3D (VI & EN)!');
      } else {
        await new Promise((r) => setTimeout(r, 650));
        setAiAnglePrompts(null);
        setViewMode('grid');
        onNotify?.(
          'Đã mở lưới 4 góc nhìn tham chiếu! Nhập Gemini API Key để AI cá nhân hóa chi tiết từng góc.'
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
            Phác thảo nhanh mặt bằng 2D tương tác, xem phối cảnh 3D đa góc nhìn (Chính diện, 3/4, Trên cao, Sân trong) và xuất Prompt AI.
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

      {/* Main Workspace: 2D Floor Plan & Multi-Angle 3D Render */}
      <div className="grid gap-6 xl:grid-cols-12">
        {/* 2D Interactive Blueprint */}
        <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6 xl:col-span-6 flex flex-col">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#1F2421]">
                Bản vẽ sơ đồ công năng 2D (SVG)
              </h2>
              <p className="text-[12.5px] text-[#5C635E]">
                Sân/Gara, Khách, Bếp, Phòng ngủ, WC, Cầu thang &amp; Giếng trời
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

        {/* Multi-Angle 3D Perspective Studio */}
        <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6 xl:col-span-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#1F2421]">
                <Camera className="h-4.5 w-4.5 text-[#3A5A40]" />
                Phối cảnh 3D đa góc nhìn (4 góc)
              </h2>
              <p className="text-[12.5px] text-[#5C635E]">
                Chính diện • Nghiêng 3/4 • Trên cao • Sân trong
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex rounded-full bg-[#F7F6F2] p-0.5 border border-[#E4E1D8]">
                <button
                  type="button"
                  onClick={() => setViewMode('single')}
                  title="Xem từng góc lớn"
                  className={`rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold transition cursor-pointer ${
                    viewMode === 'single'
                      ? 'bg-white text-[#1F2421] shadow-sm'
                      : 'text-[#5C635E] hover:text-[#1F2421]'
                  }`}
                >
                  Xem lớn
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  title="Xem lưới 4 góc nhìn"
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11.5px] font-semibold transition cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white text-[#1F2421] shadow-sm'
                      : 'text-[#5C635E] hover:text-[#1F2421]'
                  }`}
                >
                  <Grid2x2 className="h-3.5 w-3.5" />
                  4 góc
                </button>
              </div>

              <button
                type="button"
                onClick={handleRender3D}
                disabled={isGenerating}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3A5A40] px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#2D4632] disabled:opacity-60 cursor-pointer"
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                {isGenerating ? 'Đang tạo...' : 'Render 4 góc'}
              </button>
            </div>
          </div>

          {/* Gallery Area */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 gap-3">
              {angleViews.map((angle) => {
                const isSelected = angle.id === currentView.id;
                return (
                  <button
                    key={angle.id}
                    type="button"
                    onClick={() => setActiveAngleId(angle.id)}
                    className={`group relative aspect-[4/3] overflow-hidden rounded-2xl border-2 text-left transition cursor-pointer ${
                      isSelected
                        ? 'border-[#3A5A40] shadow-md'
                        : 'border-[#E4E1D8] hover:border-[#B08968]'
                    }`}
                  >
                    <img
                      src={angle.image}
                      alt={angle.label}
                      className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.04] ${
                        isGenerating ? 'opacity-65 blur-[1px]' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/80 via-transparent to-transparent" />
                    <span
                      onClick={(e) => {
                        e.stopPropagation();
                        setLightboxAngle(angle);
                      }}
                      title="Phóng to góc nhìn này"
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/85 text-[#1F2421] opacity-0 transition group-hover:opacity-100 hover:bg-white"
                    >
                      <Maximize2 className="h-3.5 w-3.5" />
                    </span>
                    <div className="absolute bottom-2 left-2.5 right-2.5 text-white">
                      <p className="text-[12.5px] font-bold leading-tight">{angle.label}</p>
                      <p className="text-[10.5px] text-white/80">{angle.shortDesc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-2.5">
              {/* Large Active Render */}
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E4E1D8] bg-[#1F2421]">
                <img
                  src={currentView.image}
                  alt={currentView.label}
                  className={`h-full w-full object-cover transition duration-500 ${
                    isGenerating ? 'scale-105 opacity-70 blur-[1px]' : 'opacity-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/80 via-transparent to-transparent" />

                <button
                  type="button"
                  onClick={() => setLightboxAngle(currentView)}
                  aria-label="Phóng to ảnh"
                  className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/88 text-[#1F2421] shadow backdrop-blur transition hover:bg-white cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4" />
                </button>

                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                  <div>
                    <span className="inline-block rounded-full bg-[#3A5A40]/90 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider mb-1">
                      Góc: {currentView.label}
                    </span>
                    <p className="text-[12.5px] font-medium text-white/90">
                      {currentView.shortDesc} • {studioSpec.style} ({studioSpec.width}×{studioSpec.depth}m)
                    </p>
                  </div>
                  {!apiKey && (
                    <button
                      type="button"
                      onClick={onOpenSettings}
                      className="rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-medium backdrop-blur hover:bg-white/30 cursor-pointer shrink-0"
                    >
                      Kết nối AI
                    </button>
                  )}
                </div>
              </div>

              {/* 4-Angle Thumbnail Strip */}
              <div className="grid grid-cols-4 gap-2">
                {angleViews.map((angle) => {
                  const active = angle.id === currentView.id;
                  return (
                    <button
                      key={angle.id}
                      type="button"
                      onClick={() => setActiveAngleId(angle.id)}
                      className={`group overflow-hidden rounded-xl border-2 text-left transition cursor-pointer ${
                        active
                          ? 'border-[#3A5A40] bg-[#E8EFE9]/60'
                          : 'border-[#E4E1D8] bg-[#F7F6F2] hover:border-[#B08968]'
                      }`}
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={angle.image}
                          alt={angle.label}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <p
                        className={`px-1.5 py-1 text-center text-[11px] font-semibold truncate ${
                          active ? 'text-[#2D4632]' : 'text-[#5C635E]'
                        }`}
                      >
                        {angle.label}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Selected Angle Prompts */}
          <div className="space-y-2.5 border-t border-[#F1EFE9] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#1F2421]">
                <Sparkles className="h-3.5 w-3.5 text-[#3A5A40]" />
                Prompt góc “{currentView.label}”
                {currentView.isAiEnhanced && (
                  <span className="rounded-full bg-[#E8EFE9] px-2 py-0.5 text-[10px] font-semibold text-[#2D4632]">
                    AI Tối ưu
                  </span>
                )}
              </span>

              <button
                type="button"
                onClick={handleCopyAllAngles}
                className="inline-flex items-center gap-1 rounded-full border border-[#E4E1D8] bg-[#F7F6F2] px-2.5 py-1 text-[11.5px] font-semibold text-[#1F2421] transition hover:border-[#3A5A40] hover:text-[#3A5A40] cursor-pointer"
              >
                {copiedLang === 'all' ? (
                  <>
                    <Check className="h-3 w-3 text-[#3A5A40]" />
                    Đã copy 4 góc
                  </>
                ) : (
                  <>
                    <Copy className="h-3 w-3" />
                    Copy cả 4 góc
                  </>
                )}
              </button>
            </div>

            <div className="rounded-2xl bg-[#F7F6F2] p-3">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#3A5A40]">
                  Tiếng Việt
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(currentView.promptVi, 'vi', `Prompt góc ${currentView.label} (VI)`)
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#1F2421] shadow-sm transition hover:text-[#3A5A40] cursor-pointer"
                >
                  {copiedLang === 'vi' ? <Check className="h-3 w-3 text-[#3A5A40]" /> : <Copy className="h-3 w-3" />}
                  {copiedLang === 'vi' ? 'Đã copy' : 'Copy'}
                </button>
              </div>
              <p className="text-[12px] leading-relaxed text-[#5C635E]">{currentView.promptVi}</p>
            </div>

            <div className="rounded-2xl bg-[#F4EDE6]/70 p-3">
              <div className="mb-1 flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#7D5838]">
                  Tiếng Anh (Imagen / Midjourney)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    handleCopy(currentView.promptEn, 'en', `Prompt góc ${currentView.label} (EN)`)
                  }
                  className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-0.5 text-[11px] font-medium text-[#1F2421] shadow-sm transition hover:text-[#7D5838] cursor-pointer"
                >
                  {copiedLang === 'en' ? <Check className="h-3 w-3 text-[#3A5A40]" /> : <Copy className="h-3 w-3" />}
                  {copiedLang === 'en' ? 'Copied' : 'Copy Prompt 3D'}
                </button>
              </div>
              <p className="text-[12px] leading-relaxed text-[#5C635E]">{currentView.promptEn}</p>
            </div>
          </div>
        </section>
      </div>

      {/* Lightbox Zoom Modal */}
      {lightboxAngle && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxAngle(null)}
        >
          <div
            className="relative w-full max-w-4xl overflow-hidden rounded-3xl bg-[#1F2421] shadow-2xl animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setLightboxAngle(null)}
              aria-label="Đóng ảnh phóng to"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#1F2421] shadow hover:bg-white cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={lightboxAngle.image}
              alt={lightboxAngle.label}
              className="max-h-[78vh] w-full object-contain bg-[#111513]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 text-white border-t border-white/10">
              <div>
                <p className="text-[15px] font-bold">
                  Góc nhìn: {lightboxAngle.label} — {lightboxAngle.shortDesc}
                </p>
                <p className="text-[12px] text-white/70">
                  {studioSpec.style} • {studioSpec.floors} tầng ({studioSpec.width}×{studioSpec.depth}m)
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopy(lightboxAngle.promptEn, 'lb', `Prompt góc ${lightboxAngle.label} (EN)`)
                }
                className="inline-flex items-center gap-1.5 rounded-full bg-[#3A5A40] px-4 py-2 text-[12.5px] font-semibold text-white hover:bg-[#2D4632] cursor-pointer"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy Prompt 3D
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
