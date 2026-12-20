/**
 * Định dạng tiền tệ VNĐ (tỷ / triệu đồng) dễ đọc cho chủ nhà Việt Nam
 * @param {number} amountInMillion - Giá trị theo đơn vị triệu VNĐ
 */
export function formatVND(amountInMillion) {
  if (!Number.isFinite(amountInMillion)) return '0 triệu';
  const rounded = Math.round(amountInMillion);
  if (rounded >= 1000) {
    const ty = rounded / 1000;
    const formatted = ty % 1 === 0 ? ty.toFixed(0) : ty.toFixed(2).replace(/\.?0+$/, '');
    return `${formatted.replace('.', ',')} tỷ`;
  }
  return `${rounded.toLocaleString('vi-VN')} triệu`;
}

/**
 * Định dạng khoảng ngân sách từ [min, max] triệu VNĐ
 */
export function formatBudgetRange(minMillion, maxMillion) {
  return `${formatVND(minMillion)} – ${formatVND(maxMillion)}`;
}

/**
 * Định dạng đơn giá VNĐ/m² đầy đủ (VD: 3.600.000 đ/m²)
 */
export function formatUnitPrice(priceInMillion) {
  return `${Math.round(priceInMillion * 1_000_000).toLocaleString('vi-VN')} đ/m²`;
}

/**
 * Đánh giá mức độ phù hợp giữa mẫu nhà và ngân sách hiện tại của người dùng
 * @returns {'fit' | 'optimize' | 'over'}
 */
export function evaluateBudgetFit(houseMin, houseMax, userBudgetMillion) {
  const midpoint = (houseMin + houseMax) / 2;
  if (userBudgetMillion >= houseMin * 0.96 && userBudgetMillion >= midpoint * 0.9) {
    return 'fit';
  }
  if (userBudgetMillion >= houseMin * 0.78) {
    return 'optimize';
  }
  return 'over';
}

export const BUDGET_FIT_META = {
  fit: {
    label: 'Vừa ngân sách',
    className: 'bg-[#E8EFE9] text-[#2D4632] border-[#3A5A40]/25',
    dot: 'bg-[#3A5A40]',
  },
  optimize: {
    label: 'Cần tối ưu',
    className: 'bg-[#F4EDE6] text-[#7D5838] border-[#B08968]/35',
    dot: 'bg-[#B08968]',
  },
  over: {
    label: 'Vượt ngân sách',
    className: 'bg-[#F7E8E5] text-[#8A3B2D] border-[#C26554]/30',
    dot: 'bg-[#B54C3A]',
  },
};

/**
 * Tính toán dự toán diện tích xây dựng và chi phí tại Việt Nam
 */
export function calculateEstimate({
  width,
  depth,
  floors,
  hasParking,
  region,
  roughRate,
  finishingRate,
  furnitureLevel,
  roofType,
  foundationType,
}) {
  const landArea = Math.max(20, width * depth);
  // Tỷ lệ xây dựng (để lại sân trước/sau hoặc giếng trời)
  const buildRatio = hasParking ? 0.78 : 0.85;
  const footprint = Math.round(landArea * buildRatio * 10) / 10;

  // Hệ số móng theo loại móng
  const foundationCoef = foundationType === 'coc' ? 0.5 : foundationType === 'bang' ? 0.4 : 0.3;
  // Hệ số mái
  const roofCoef = roofType === 'nhat' ? 0.7 : roofType === 'thai' ? 0.6 : roofType === 'betong' ? 0.5 : 0.3;

  const foundationArea = Math.round(footprint * foundationCoef * 10) / 10;
  const mainFloorsArea = Math.round(footprint * floors * 10) / 10;
  const balconyAndYardArea = Math.round(
    (landArea - footprint) * 0.5 + (floors > 1 ? width * 1.2 * (floors - 1) * 0.7 : 0)
  );
  const roofArea = Math.round(footprint * roofCoef * 10) / 10;

  const totalConstructionArea =
    Math.round((foundationArea + mainFloorsArea + balconyAndYardArea + roofArea) * 10) / 10;

  // Áp dụng hệ số vùng miền
  const regionalFactor = region.factor;
  const effRoughRate = roughRate * regionalFactor;
  const effFinishRate = finishingRate * regionalFactor;

  const roughCost = totalConstructionArea * effRoughRate;
  const finishingCost = (totalConstructionArea - foundationArea * 0.6) * effFinishRate;

  // Nội thất cơ bản theo diện tích sàn sử dụng
  const furnRateMap = {
    tietkiem: 1.4,
    tieuchuan: 2.3,
    caocap: 3.6,
  };
  const furnitureCost = mainFloorsArea * (furnRateMap[furnitureLevel] || 2.3) * regionalFactor;

  const subTotal = roughCost + finishingCost + furnitureCost;
  const contingencyCost = subTotal * 0.1; // 10% dự phòng
  const grandTotal = subTotal + contingencyCost;

  return {
    landArea,
    footprint,
    foundationArea,
    mainFloorsArea,
    balconyAndYardArea,
    roofArea,
    totalConstructionArea,
    foundationCoef,
    roofCoef,
    roughCost,
    finishingCost,
    furnitureCost,
    contingencyCost,
    subTotal,
    grandTotal,
    avgPerSqm: grandTotal / Math.max(1, totalConstructionArea),
  };
}
