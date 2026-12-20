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
  RefreshCw,
  Upload,
  FileText,
  Sliders,
} from 'lucide-react';
import FloorPlanSVG from './FloorPlanSVG';
import { HOUSE_STYLES } from '../data/constants';
import {
  CAMERA_ANGLES,
  GEMINI_IMAGE_MODELS,
  generateEnhanced3DPrompt,
  generateImageWithGemini,
  editImageWithGemini,
} from '../services/gemini';

const QUICK_EDITS = [
  'Đổi màu sơn mặt tiền sang xám xi măng ấm',
  'Thêm giàn hoa giấy rủ trên ban công tầng 2',
  'Chuyển sang ánh sáng hoàng hôn đèn vàng ấm',
  'Mở rộng cửa kính nhôm mảnh và thêm cây xanh',
];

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
  onOpenBrief,
  renderedImages,
  onUpdateRenderedImages,
  onNotify,
}) {
  const [activeFloor, setActiveFloor] = useState(1);
  const [activeAngleId, setActiveAngleId] = useState('front');
  const [viewMode, setViewMode] = useState('single'); // 'single' | 'grid'
  const [lightboxAngle, setLightboxAngle] = useState(null);
  const [copiedLang, setCopiedLang] = useState(null);
  const [aiAnglePrompts, setAiAnglePrompts] = useState(null);
  const [imageModel, setImageModel] = useState(GEMINI_IMAGE_MODELS[0].id);
  const [isGenerating, setIsGenerating] = useState(false);
  const [renderingAngleId, setRenderingAngleId] = useState(null);
  const [renderStatus, setRenderStatus] = useState('');
  const [referencePhoto, setReferencePhoto] = useState(null); // { dataUrl, name }
  const [editPrompt, setEditPrompt] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const svgRef = useRef(null);
  const fileInputRef = useRef(null);

  const floorOptions = useMemo(
    () => Array.from({ length: Math.min(3, Math.max(1, studioSpec.floors)) }, (_, i) => i + 1),
    [studioSpec.floors]
  );

  const safeFloor = Math.min(activeFloor, floorOptions[floorOptions.length - 1]);
  const frontPreviewImage = studioSpec.previewImage || getPreviewImage(studioSpec.style);
  const hasApiKey = Boolean(apiKey && apiKey.trim().length > 8);

  const angleViews = useMemo(() => {
    const parkingVi = studioSpec.hasParking
      ? 'có khoảng sân trước hoặc gara đậu ô tô gọn gàng'
      : 'khoảng sân vườn xanh mát phía trước';
    const parkingEn = studioSpec.hasParking
      ? 'with integrated ground-floor car parking courtyard'
      : 'with serene front pebble garden';

    const fallbackMap = {
      front: frontPreviewImage,
      three_quarter: '/images/angle-34-perspective.jpg',
      aerial: '/images/angle-aerial-birdseye.jpg',
      courtyard: '/images/angle-courtyard-rear.jpg',
    };

    return CAMERA_ANGLES.map((angle) => {
      const localVi = `${angle.viTag} của ngôi nhà Việt Nam ${studioSpec.floors} tầng phong cách ${studioSpec.style}, mặt tiền ${studioSpec.width}m × chiều sâu ${studioSpec.depth}m, ${parkingVi}. Vật liệu chủ đạo đồng nhất: ${studioSpec.material}. Ánh sáng tự nhiên dịu ấm, cây xanh nhiệt đới, phong cách Architectural Digest, siêu thực tế, sắc nét.`;
      const localEn = `Photorealistic architectural photography, ${angle.enTag} of a ${studioSpec.floors}-story modern Vietnamese house in ${studioSpec.style} style, ${studioSpec.width}m wide by ${studioSpec.depth}m deep, ${parkingEn}, consistent materials: ${studioSpec.material}, warm golden afternoon light, Architectural Digest aesthetic, 8k resolution, no text, no watermark.`;

      const aiSet = aiAnglePrompts?.[angle.id];
      const rendered = renderedImages[angle.id];
      return {
        ...angle,
        image: rendered?.dataUrl || fallbackMap[angle.id] || frontPreviewImage,
        isAiImage: Boolean(rendered?.dataUrl),
        modelUsed: rendered?.modelUsed || null,
        promptVi: aiSet?.vi || localVi,
        promptEn: aiSet?.en || localEn,
        isAiEnhanced: Boolean(aiSet?.vi || aiSet?.en),
      };
    });
  }, [studioSpec, frontPreviewImage, aiAnglePrompts, renderedImages]);

  const currentView = angleViews.find((v) => v.id === activeAngleId) || angleViews[0];

  const handleUploadReference = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify?.('Vui lòng chọn tệp ảnh (JPG, PNG, WebP).', 'info');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      onNotify?.('Ảnh quá lớn (>8MB), vui lòng chọn ảnh nhẹ hơn.', 'info');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferencePhoto({ dataUrl: reader.result, name: file.name });
        onNotify?.(`Đã tải ảnh tham chiếu "${file.name}" cho Image-to-Render!`);
      }
    };
    reader.readAsDataURL(file);
  };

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

  const handleDownloadImage = (angle) => {
    const a = document.createElement('a');
    a.href = angle.image;
    a.download = `homevision-3d-${angle.id}.png`;
    a.click();
    onNotify?.(`Đã tải ảnh phối cảnh góc “${angle.label}”!`);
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

  // Render 1 góc nhìn trực tiếp bằng Gemini Image API (có hỗ trợ ảnh tham chiếu khu đất thật)
  const handleRenderSingleAngle = async (targetAngle) => {
    if (!hasApiKey) {
      onOpenSettings?.();
      onNotify?.('Vui lòng nhập Gemini API Key để render ảnh 3D trực tiếp trong app.', 'info');
      return;
    }

    setRenderingAngleId(targetAngle.id);
    setRenderStatus(`Đang render AI góc “${targetAngle.label}”...`);
    try {
      // Ưu tiên ảnh khu đất/mẫu thật của người dùng cho góc Chính diện; các góc sau tham chiếu ảnh Chính diện
      const refUrl =
        targetAngle.id === 'front'
          ? referencePhoto?.dataUrl || null
          : renderedImages.front?.dataUrl || referencePhoto?.dataUrl || null;

      const result = await generateImageWithGemini(apiKey, targetAngle.promptEn, {
        preferredModel: imageModel,
        aspectRatio: '4:3',
        referenceImageDataUrl: refUrl,
      });
      onUpdateRenderedImages((prev) => ({
        ...prev,
        [targetAngle.id]: result,
      }));
      onNotify?.(`Đã render xong góc “${targetAngle.label}” bằng ${result.modelUsed}!`);
    } catch (err) {
      onNotify?.(err.message, 'info');
    } finally {
      setRenderingAngleId(null);
      setRenderStatus('');
    }
  };

  // Render đồng bộ cả 4 góc nhìn trực tiếp trên app
  const handleRenderAllAngles = async () => {
    setViewMode('grid');
    if (!hasApiKey) {
      onNotify?.(
        'Đang hiển thị ngay 4 góc phối cảnh tham chiếu. Bấm "Nhập API Key" để Gemini AI vẽ lại ảnh mới theo đúng mô tả của bạn!',
        'info'
      );
      return;
    }

    setIsGenerating(true);

    try {
      let promptsForRender = null;
      setRenderStatus('Bước 1/5: Đang tối ưu kịch bản 4 góc nhìn...');
      try {
        promptsForRender = await generateEnhanced3DPrompt(apiKey, studioSpec);
        setAiAnglePrompts(promptsForRender);
      } catch {
        promptsForRender = null;
      }

      let frontRefDataUrl = renderedImages.front?.dataUrl || referencePhoto?.dataUrl || null;
      let successCount = 0;

      for (let i = 0; i < CAMERA_ANGLES.length; i++) {
        const angle = CAMERA_ANGLES[i];
        const fallbackView = angleViews.find((v) => v.id === angle.id);
        const promptToUse = promptsForRender?.[angle.id]?.en || fallbackView?.promptEn;

        setRenderingAngleId(angle.id);
        setRenderStatus(`Đang render ${i + 1}/4: ${angle.label}...`);

        const result = await generateImageWithGemini(apiKey, promptToUse, {
          preferredModel: imageModel,
          aspectRatio: '4:3',
          referenceImageDataUrl:
            angle.id === 'front' ? referencePhoto?.dataUrl || null : frontRefDataUrl,
        });

        if (angle.id === 'front') {
          frontRefDataUrl = result.dataUrl;
        }

        onUpdateRenderedImages((prev) => ({
          ...prev,
          [angle.id]: result,
        }));
        successCount += 1;

        if (i < CAMERA_ANGLES.length - 1) {
          await new Promise((r) => setTimeout(r, 1200));
        }
      }

      onNotify?.(`Hoàn tất render AI đồng bộ ${successCount}/4 góc nhìn trực tiếp trên app!`);
    } catch (err) {
      onNotify?.(`Render gián đoạn: ${err.message}`, 'info');
    } finally {
      setIsGenerating(false);
      setRenderingAngleId(null);
      setRenderStatus('');
    }
  };

  // Chỉnh sửa trực tiếp ảnh hiện tại bằng câu lệnh ngắn (Multi-turn Edit)
  const handleEditCurrentImage = async (instructionOverride) => {
    const instruction = (instructionOverride ?? editPrompt).trim();
    if (!instruction) {
      onNotify?.('Hãy nhập yêu cầu chỉnh sửa (VD: đổi màu sơn sang xám xi măng).', 'info');
      return;
    }
    if (!hasApiKey) {
      onOpenSettings?.();
      onNotify?.('Vui lòng nhập Gemini API Key để chỉnh sửa trực tiếp trên ảnh bằng AI.', 'info');
      return;
    }

    setIsEditing(true);
    setRenderingAngleId(currentView.id);
    setRenderStatus(`Đang chỉnh sửa góc “${currentView.label}”...`);
    setViewMode('single');
    try {
      const result = await editImageWithGemini(apiKey, currentView.image, instruction, {
        preferredModel: imageModel,
        aspectRatio: '4:3',
      });
      onUpdateRenderedImages((prev) => ({
        ...prev,
        [currentView.id]: result,
      }));
      setEditPrompt('');
      onNotify?.(`Đã chỉnh sửa trực tiếp ảnh “${currentView.label}” bằng ${result.modelUsed}!`);
    } catch (err) {
      onNotify?.(err.message, 'info');
    } finally {
      setIsEditing(false);
      setRenderingAngleId(null);
      setRenderStatus('');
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
            Phác thảo 2D, tải ảnh khu đất thật, render 4 góc &amp; chỉnh sửa trực tiếp bằng{' '}
            <span className="font-semibold text-[#3A5A40]">Gemini Nano Banana 3</span>.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="rounded-2xl border border-[#E4E1D8] bg-white px-4 py-2 text-[13px] text-[#5C635E] studio-shadow">
            Mẫu:{' '}
            <span className="font-semibold text-[#1F2421]">
              {studioSpec.sourceName || 'Tùy chỉnh mới'}
            </span>
          </div>
          <button
            id="btn-export-pdf-brief"
            type="button"
            onClick={onOpenBrief}
            className="inline-flex items-center gap-2 rounded-full bg-[#1F2421] px-4 py-2.5 text-[13px] font-semibold text-white shadow-sm transition hover:bg-[#3A5A40] cursor-pointer"
          >
            <FileText className="h-4 w-4" />
            Xuất hồ sơ PDF (KTS)
          </button>
        </div>
      </section>

      {/* Description, Specs & Reference Photo Upload */}
      <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6">
        <div className="grid gap-5 lg:grid-cols-12">
          {/* Left: Description + Image-to-Render Upload */}
          <div className="lg:col-span-6 space-y-3">
            <div>
              <label
                htmlFor="studio-description"
                className="mb-1.5 flex items-center gap-2 text-[13.5px] font-semibold text-[#1F2421]"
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

            {/* Image-to-Render Upload */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-[#CFCBC0] bg-[#F7F6F2]/70 px-3.5 py-2.5">
              <div className="flex items-center gap-3 min-w-0">
                {referencePhoto ? (
                  <img
                    src={referencePhoto.dataUrl}
                    alt="Ảnh khu đất / mẫu tham chiếu"
                    className="h-11 w-14 shrink-0 rounded-lg object-cover border border-[#E4E1D8]"
                  />
                ) : (
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E8EFE9] text-[#3A5A40]">
                    <Upload className="h-4 w-4" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[12.5px] font-semibold text-[#1F2421] truncate">
                    {referencePhoto
                      ? `Tham chiếu: ${referencePhoto.name}`
                      : 'Ảnh khu đất thật / mẫu tham khảo (Image-to-Render)'}
                  </p>
                  <p className="text-[11px] text-[#5C635E]">
                    Tải ảnh chụp lô đất trống hoặc nhà mẫu để AI phối cảnh bám sát thực tế
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleUploadReference}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-full border border-[#3A5A40]/30 bg-white px-3 py-1.5 text-[12px] font-semibold text-[#2D4632] transition hover:bg-[#3A5A40] hover:text-white cursor-pointer"
                >
                  {referencePhoto ? 'Đổi ảnh' : 'Tải ảnh'}
                </button>
                {referencePhoto && (
                  <button
                    type="button"
                    onClick={() => setReferencePhoto(null)}
                    aria-label="Xóa ảnh tham chiếu"
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[#5C635E] hover:bg-[#F7E8E5] hover:text-[#8A3B2D] cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Right: Specs Grid */}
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
          <div className="flex flex-wrap items-start justify-between gap-2.5">
            <div>
              <h2 className="flex items-center gap-2 text-[16px] font-semibold text-[#1F2421]">
                <Camera className="h-4.5 w-4.5 text-[#3A5A40]" />
                Render AI 3D đa góc nhìn (trực tiếp)
              </h2>
              <p className="text-[12.5px] text-[#5C635E]">
                Chính diện • Nghiêng 3/4 • Trên cao • Sân trong
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="flex rounded-full bg-[#F7F6F2] p-0.5 border border-[#E4E1D8]">
                <button
                  type="button"
                  onClick={() => setViewMode('single')}
                  className={`rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition cursor-pointer ${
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
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-semibold transition cursor-pointer ${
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
                onClick={handleRenderAllAngles}
                disabled={isGenerating || Boolean(renderingAngleId)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#3A5A40] px-3.5 py-1.5 text-[12.5px] font-semibold text-white transition hover:bg-[#2D4632] disabled:opacity-60 cursor-pointer"
              >
                {isGenerating ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Wand2 className="h-3.5 w-3.5" />
                )}
                {isGenerating ? 'Đang render...' : 'Render AI 4 góc'}
              </button>
            </div>
          </div>

          {/* Model Selector Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[12px]">
            <div className="flex items-center gap-2 min-w-0">
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#3A5A40]" />
              <span className="font-medium text-[#5C635E] shrink-0">Model:</span>
              <select
                value={imageModel}
                onChange={(e) => setImageModel(e.target.value)}
                className="bg-transparent font-semibold text-[#1F2421] outline-none cursor-pointer truncate"
              >
                {GEMINI_IMAGE_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>

            {renderStatus ? (
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#3A5A40]">
                <Loader2 className="h-3 w-3 animate-spin" />
                {renderStatus}
              </span>
            ) : !hasApiKey ? (
              <button
                type="button"
                onClick={onOpenSettings}
                className="font-semibold text-[#8F6C4E] underline decoration-[#B08968]/60 hover:text-[#1F2421] cursor-pointer"
              >
                Nhập API Key
              </button>
            ) : (
              <span className="text-[11px] font-medium text-[#2D4632]">
                {referencePhoto ? 'Dùng ảnh khu đất thật' : 'Đồng bộ 4 góc'}
              </span>
            )}
          </div>

          {/* Gallery Area */}
          {viewMode === 'grid' ? (
            <div className="grid grid-cols-2 gap-3">
              {angleViews.map((angle) => {
                const isSelected = angle.id === currentView.id;
                const isBusy = renderingAngleId === angle.id;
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
                        isBusy ? 'opacity-55 blur-[1.5px]' : ''
                      }`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/82 via-transparent to-transparent" />

                    {angle.isAiImage && (
                      <span className="absolute left-2 top-2 rounded-full bg-[#3A5A40] px-2 py-0.5 text-[10px] font-semibold text-white shadow">
                        Ảnh AI
                      </span>
                    )}

                    {isBusy && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1F2421]/35 text-white">
                        <Loader2 className="h-6 w-6 animate-spin" />
                        <span className="mt-1 text-[11px] font-semibold">Đang vẽ...</span>
                      </div>
                    )}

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
                    renderingAngleId === currentView.id ? 'scale-105 opacity-60 blur-[2px]' : 'opacity-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#1F2421]/82 via-transparent to-transparent" />

                {renderingAngleId === currentView.id && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                    <Loader2 className="h-8 w-8 animate-spin" />
                    <span className="mt-2 text-[13px] font-semibold">
                      {isEditing ? 'Đang chỉnh sửa ảnh...' : 'Đang render AI bằng Gemini...'}
                    </span>
                  </div>
                )}

                <div className="absolute right-3 top-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDownloadImage(currentView)}
                    title="Tải ảnh này"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/88 text-[#1F2421] shadow backdrop-blur transition hover:bg-white cursor-pointer"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setLightboxAngle(currentView)}
                    aria-label="Phóng to ảnh"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-white/88 text-[#1F2421] shadow backdrop-blur transition hover:bg-white cursor-pointer"
                  >
                    <Maximize2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="absolute bottom-3 left-3.5 right-3.5 flex items-end justify-between gap-2 text-white">
                  <div>
                    <div className="mb-1 flex items-center gap-1.5">
                      <span className="inline-block rounded-full bg-[#3A5A40]/90 px-2.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wider">
                        Góc: {currentView.label}
                      </span>
                      {currentView.isAiImage && (
                        <span className="inline-block rounded-full bg-[#B08968] px-2 py-0.5 text-[10px] font-semibold">
                          AI • {currentView.modelUsed}
                        </span>
                      )}
                    </div>
                    <p className="text-[12.5px] font-medium text-white/90">
                      {currentView.shortDesc} • {studioSpec.style} ({studioSpec.width}×{studioSpec.depth}m)
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRenderSingleAngle(currentView)}
                    disabled={isGenerating || Boolean(renderingAngleId)}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[11.5px] font-semibold text-[#1F2421] shadow backdrop-blur transition hover:bg-white disabled:opacity-60 cursor-pointer"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${
                        renderingAngleId === currentView.id && !isEditing ? 'animate-spin' : ''
                      }`}
                    />
                    Render góc này
                  </button>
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
                      className={`relative overflow-hidden rounded-xl border-2 text-left transition cursor-pointer ${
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
                      {angle.isAiImage && (
                        <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-[#3A5A40] ring-2 ring-white" />
                      )}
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

          {/* Direct Multi-Turn AI Image Edit Bar */}
          <div className="rounded-2xl border border-[#3A5A40]/20 bg-[#E8EFE9]/55 p-3 space-y-2">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-[#2D4632]">
              <Sliders className="h-3.5 w-3.5" />
              Chỉnh sửa trực tiếp ảnh góc “{currentView.label}” bằng AI
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleEditCurrentImage();
                }}
                placeholder="VD: đổi màu sơn sang xám xi măng, thêm giàn hoa giấy..."
                className="flex-1 rounded-xl border border-[#E4E1D8] bg-white px-3 py-2 text-[12.5px] text-[#1F2421] outline-none focus:border-[#3A5A40]"
              />
              <button
                type="button"
                onClick={() => handleEditCurrentImage()}
                disabled={isGenerating || isEditing}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#3A5A40] px-3.5 py-2 text-[12.5px] font-semibold text-white transition hover:bg-[#2D4632] disabled:opacity-60 cursor-pointer"
              >
                {isEditing ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                Sửa ảnh
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_EDITS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => setEditPrompt(chip)}
                  className="rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-medium text-[#5C635E] border border-[#E4E1D8] transition hover:border-[#3A5A40] hover:text-[#2D4632] cursor-pointer"
                >
                  + {chip}
                </button>
              ))}
            </div>
          </div>

          {/* Selected Angle Prompts */}
          <div className="space-y-2 border-t border-[#F1EFE9] pt-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[12px] font-semibold text-[#1F2421]">
                Prompt góc “{currentView.label}”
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
                  {copiedLang === 'en' ? 'Copied' : 'Copy'}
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
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#1F2421]/80 p-4 backdrop-blur-sm no-print"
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
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleDownloadImage(lightboxAngle)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-2 text-[12.5px] font-semibold text-white hover:bg-white/25 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  Tải ảnh
                </button>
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
        </div>
      )}
    </div>
  );
}
