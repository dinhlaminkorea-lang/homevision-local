const FALLBACK_IMAGES = [
  '/images/modern-townhouse.jpg',
  '/images/tropical-villa.jpg',
  '/images/minimal-single.jpg',
  '/images/indochine-2f.jpg',
  '/images/japandi-2f.jpg',
  '/images/tropical-townhouse.jpg',
  '/images/minimal-2f-garage.jpg',
];

// Danh sách model ưu tiên (tự động chuyển model kế tiếp nếu gặp lỗi 404)
const GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-3.8-flash',
  'gemini-2.5-flash',
];

function getFallbackImageByStyle(style = '') {
  const s = style.toLowerCase();
  if (s.includes('tropical') || s.includes('nhiệt đới')) return '/images/tropical-townhouse.jpg';
  if (s.includes('indochine')) return '/images/indochine-2f.jpg';
  if (s.includes('japandi')) return '/images/japandi-2f.jpg';
  if (s.includes('tân cổ điển')) return '/images/neoclassic-3f.jpg';
  if (s.includes('tối giản') || s.includes('minimal')) return '/images/minimal-2f-garage.jpg';
  return FALLBACK_IMAGES[Math.floor(Math.random() * FALLBACK_IMAGES.length)];
}

/**
 * Gọi Gemini generateContent với cơ chế tự động thử model dự phòng khi gặp 404
 */
async function callGeminiWithFallback(apiKey, payload) {
  const key = apiKey.trim();
  let lastError = null;

  for (const model of GEMINI_MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
      key
    )}`;

    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (response.ok) {
      const data = await response.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
      if (!rawText) {
        throw new Error(`Model ${model} không trả về nội dung hợp lệ.`);
      }
      const cleaned = rawText.replace(/```json|```/g, '').trim();
      return JSON.parse(cleaned);
    }

    let detail = '';
    try {
      const errJson = await response.json();
      detail = errJson?.error?.message || '';
    } catch {
      detail = await response.text().catch(() => '');
    }

    lastError = new Error(
      `Lỗi Gemini API (${response.status} - ${model})${detail ? `: ${detail.slice(0, 140)}` : ''}`
    );

    // Chỉ thử model tiếp theo khi model hiện tại không khả dụng (404) hoặc quá tải tạm thời (503)
    if (response.status !== 404 && response.status !== 503) {
      throw lastError;
    }
  }

  throw lastError || new Error('Không thể kết nối tới bất kỳ model Gemini nào.');
}

/**
 * Gọi Gemini API để gợi ý thêm các mẫu nhà xu hướng mới theo bộ lọc hiện tại
 */
export async function fetchTrendingHousesWithGemini(apiKey, filters) {
  const prompt = `Bạn là kiến trúc sư trưởng chuyên thiết kế nhà ở Việt Nam hiện đại (xu hướng 2026).
Hãy đề xuất ĐÚNG 2 mẫu nhà mới độc đáo, không lỗi thời, phù hợp với yêu cầu sau:
- Diện tích đất: khoảng ${filters.width}x${filters.depth}m (${filters.width * filters.depth}m²)
- Ngân sách mục tiêu: ${filters.budget} triệu VNĐ
- Số tầng ưu tiên: ${filters.floors === 'all' ? '2-3' : filters.floors} tầng
- Số phòng ngủ ưu tiên: ${filters.bedrooms === 'all' ? '3-4' : filters.bedrooms} phòng
- Hướng đất: ${filters.orientation === 'Tất cả' ? 'Đông Nam / đa hướng' : filters.orientation}
- Phong cách: ${filters.style === 'Tất cả' ? 'Hiện đại, Japandi hoặc Tropical' : filters.style}
- Có chỗ đậu ô tô: ${filters.hasParking ? 'Có' : 'Không bắt buộc'}

Chỉ trả về JSON hợp lệ (mảng 2 phần tử), không kèm giải thích ngoài JSON. Mỗi phần tử có cấu trúc:
{
  "name": "Tên mẫu nhà ngắn gọn, sang trọng bằng tiếng Việt",
  "style": "Hiện đại" | "Tối giản / Minimalism" | "Tropical / Nhiệt đới" | "Indochine" | "Japandi" | "Tân cổ điển",
  "floors": number,
  "bedrooms": number,
  "area": number,
  "width": number,
  "depth": number,
  "budgetMin": number (đơn vị triệu VNĐ),
  "budgetMax": number (đơn vị triệu VNĐ),
  "orientations": ["Đông Nam", ...],
  "hasParking": boolean,
  "tagline": "1 câu mô tả ngắn gọn sức hút của mẫu nhà",
  "highlights": ["3 điểm nổi bật công năng"],
  "materials": ["3 vật liệu đề xuất"],
  "pros": ["2-3 ưu điểm"],
  "cons": ["1-2 nhược điểm thực tế"],
  "ventilation": "Giải pháp thông gió & ánh sáng tự nhiên ngắn gọn",
  "savingAlternatives": "Gợi ý vật liệu thay thế tiết kiệm chi phí"
}`;

  const parsed = await callGeminiWithFallback(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.85,
      responseMimeType: 'application/json',
    },
  });

  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('Phản hồi từ Gemini không đúng định dạng danh sách mẫu nhà.');
  }

  return parsed.map((item, idx) => ({
    ...item,
    id: `hv-ai-${Date.now()}-${idx}`,
    image: getFallbackImageByStyle(item.style),
    yearTrend: 'AI 2026',
    isNew: true,
    orientations: Array.isArray(item.orientations) && item.orientations.length ? item.orientations : ['Đông Nam'],
    highlights: Array.isArray(item.highlights) ? item.highlights : [],
    materials: Array.isArray(item.materials) ? item.materials : [],
    pros: Array.isArray(item.pros) ? item.pros : [],
    cons: Array.isArray(item.cons) ? item.cons : [],
  }));
}

/**
 * Gọi Gemini để tạo mô tả & prompt phối cảnh 3D chuyên sâu (VI + EN)
 */
export async function generateEnhanced3DPrompt(apiKey, spec) {
  const prompt = `Bạn là chuyên gia AI Architectural Visualization.
Dựa trên mô tả ngôi nhà Việt Nam sau:
"${spec.description}"
Thông số: Mặt tiền ${spec.width}m x sâu ${spec.depth}m, ${spec.floors} tầng, phong cách ${spec.style}, vật liệu nhấn ${spec.material}.

Trả về JSON gồm đúng 2 trường:
- "vi": Prompt mô tả phối cảnh 3D ngoại thất bằng tiếng Việt cực kỳ giàu hình ảnh (ánh sáng, vật liệu, cây xanh, bối cảnh).
- "en": Prompt tiếng Anh tối ưu cho Imagen / Midjourney / Nano Banana (photorealistic architectural photography, camera angle, lighting, materials, 8k, no text).`;

  return callGeminiWithFallback(apiKey, {
    contents: [{ parts: [{ text: prompt }] }],
    generationConfig: {
      temperature: 0.7,
      responseMimeType: 'application/json',
    },
  });
}
