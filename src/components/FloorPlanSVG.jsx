import React, { forwardRef } from 'react';

/**
 * Bản vẽ sơ đồ công năng 2D dạng SVG tương tác
 * Tự động phân chia khu vực hợp lý theo kích thước đất, tầng và số phòng ngủ
 */
const FloorPlanSVG = forwardRef(function FloorPlanSVG(
  { width = 5, depth = 20, floor = 1, totalFloors = 2, hasParking = true, bedrooms = 3 },
  ref
) {
  const safeW = Math.max(3.5, Math.min(20, Number(width) || 5));
  const safeD = Math.max(10, Math.min(35, Number(depth) || 20));
  const totalArea = Math.round(safeW * safeD);

  // Canvas coordinates
  const svgW = 760;
  const svgH = 410;
  const padX = 74;
  const padY = 86;
  const drawW = svgW - padX * 2;
  const drawH = svgH - padY - 56;

  // Helper: map proportional depth (x axis in horizontal blueprint for readability)
  const zones = buildZones({
    floor,
    totalFloors,
    hasParking,
    bedrooms,
    safeW,
    safeD,
  });

  const wallStroke = '#1F2421';
  const accentFill = '#E8EFE9';
  const greenFill = '#DDE7DF';
  const woodFill = '#F4EDE6';

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${svgW} ${svgH}`}
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full rounded-2xl bg-[#FCFBF8]"
    >
      <defs>
        <pattern
          id="gardenHatch"
          width="10"
          height="10"
          patternTransform="rotate(45 0 0)"
          patternUnits="userSpaceOnUse"
        >
          <line x1="0" y1="0" x2="0" y2="10" stroke="#7A9A7E" strokeWidth="1" opacity="0.45" />
        </pattern>
        <pattern id="gridDots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="0.8" fill="#DCD7C9" />
        </pattern>
      </defs>

      {/* Subtle architectural paper background */}
      <rect x="0" y="0" width={svgW} height={svgH} fill="url(#gridDots)" />

      {/* Title block */}
      <text
        x={padX}
        y="32"
        fill="#1F2421"
        fontSize="14"
        fontWeight="700"
        fontFamily="Be Vietnam Pro, sans-serif"
      >
        MẶT BẰNG CÔNG NĂNG TẦNG {floor}
      </text>
      <text
        x={padX}
        y="49"
        fill="#5C635E"
        fontSize="11"
        fontFamily="Be Vietnam Pro, sans-serif"
      >
        Tỷ lệ phác thảo sơ bộ • Đất {safeW}m × {safeD}m ({totalArea} m²/sàn) • {totalFloors} tầng
      </text>

      {/* North arrow */}
      <g transform={`translate(${svgW - 56}, 36)`}>
        <circle cx="0" cy="0" r="14" fill="#FFFFFF" stroke="#CFCBC0" strokeWidth="1" />
        <polygon points="0,-9 4,3 0,0 -4,3" fill="#3A5A40" />
        <text
          x="0"
          y="11"
          textAnchor="middle"
          fontSize="7"
          fontWeight="700"
          fill="#1F2421"
          fontFamily="Be Vietnam Pro, sans-serif"
        >
          B
        </text>
      </g>

      {/* Overall width & depth dimension lines */}
      <line x1={padX} y1={padY + drawH + 22} x2={padX + drawW} y2={padY + drawH + 22} stroke="#8F6C4E" strokeWidth="1" />
      <line x1={padX} y1={padY + drawH + 17} x2={padX} y2={padY + drawH + 27} stroke="#8F6C4E" strokeWidth="1.2" />
      <line x1={padX + drawW} y1={padY + drawH + 17} x2={padX + drawW} y2={padY + drawH + 27} stroke="#8F6C4E" strokeWidth="1.2" />
      <rect x={padX + drawW / 2 - 44} y={padY + drawH + 12} width="88" height="19" rx="4" fill="#FCFBF8" />
      <text
        x={padX + drawW / 2}
        y={padY + drawH + 25}
        textAnchor="middle"
        fill="#8F6C4E"
        fontSize="11"
        fontWeight="600"
        fontFamily="Be Vietnam Pro, sans-serif"
      >
        Chiều sâu {safeD} m
      </text>

      <line x1={padX - 24} y1={padY} x2={padX - 24} y2={padY + drawH} stroke="#8F6C4E" strokeWidth="1" />
      <line x1={padX - 29} y1={padY} x2={padX - 19} y2={padY} stroke="#8F6C4E" strokeWidth="1.2" />
      <line x1={padX - 29} y1={padY + drawH} x2={padX - 19} y2={padY + drawH} stroke="#8F6C4E" strokeWidth="1.2" />
      <text
        x={padX - 30}
        y={padY + drawH / 2}
        textAnchor="middle"
        fill="#8F6C4E"
        fontSize="11"
        fontWeight="600"
        transform={`rotate(-90 ${padX - 30} ${padY + drawH / 2})`}
        fontFamily="Be Vietnam Pro, sans-serif"
      >
        Mặt tiền {safeW} m
      </text>

      {/* Main footprint outer boundary */}
      <rect
        x={padX}
        y={padY}
        width={drawW}
        height={drawH}
        fill="#FFFFFF"
        stroke={wallStroke}
        strokeWidth="3.5"
      />

      {/* Rooms */}
      {zones.map((z) => {
        const x = padX + z.x * drawW;
        const y = padY + z.y * drawH;
        const w = z.w * drawW;
        const h = z.h * drawH;
        const areaSqm = Math.round(z.w * z.h * safeW * safeD * 10) / 10;

        let fill = '#FFFFFF';
        if (z.kind === 'garden') fill = greenFill;
        else if (z.kind === 'parking') fill = '#F1EFE9';
        else if (z.kind === 'wet') fill = '#EFF3F5';
        else if (z.kind === 'stair') fill = woodFill;
        else if (z.kind === 'main') fill = '#FBF9F4';
        else if (z.kind === 'bedroom') fill = accentFill;

        return (
          <g key={z.id}>
            <rect
              x={x}
              y={y}
              width={w}
              height={h}
              fill={fill}
              stroke={wallStroke}
              strokeWidth={z.kind === 'garden' ? '1.5' : '2'}
              strokeDasharray={z.kind === 'garden' ? '5 4' : undefined}
            />

            {z.kind === 'garden' && (
              <rect x={x} y={y} width={w} height={h} fill="url(#gardenHatch)" />
            )}

            {/* Stair treads drawing */}
            {z.kind === 'stair' &&
              Array.from({ length: 8 }).map((_, i) => (
                <line
                  key={i}
                  x1={x + (w / 9) * (i + 1)}
                  y1={y + 6}
                  x2={x + (w / 9) * (i + 1)}
                  y2={y + h - 6}
                  stroke="#8F6C4E"
                  strokeWidth="1.2"
                  opacity="0.7"
                />
              ))}

            {/* Car icon silhouette for parking */}
            {z.kind === 'parking' && w > 70 && (
              <g opacity="0.28">
                <rect
                  x={x + w * 0.16}
                  y={y + h * 0.28}
                  width={w * 0.68}
                  height={h * 0.44}
                  rx="12"
                  fill="#1F2421"
                />
                <rect
                  x={x + w * 0.3}
                  y={y + h * 0.34}
                  width={w * 0.4}
                  height={h * 0.32}
                  rx="5"
                  fill="#FFFFFF"
                />
              </g>
            )}

            {/* Bed silhouette for bedrooms */}
            {z.kind === 'bedroom' && w > 80 && h > 70 && (
              <g opacity="0.2">
                <rect
                  x={x + w * 0.2}
                  y={y + 12}
                  width={w * 0.56}
                  height={Math.min(48, h * 0.36)}
                  rx="4"
                  fill="#3A5A40"
                />
                <rect x={x + w * 0.24} y={y + 16} width={w * 0.22} height="10" rx="2" fill="#FFFFFF" />
                <rect x={x + w * 0.5} y={y + 16} width={w * 0.22} height="10" rx="2" fill="#FFFFFF" />
              </g>
            )}

            {/* Label & Area */}
            <text
              x={x + w / 2}
              y={y + h / 2 - 4}
              textAnchor="middle"
              fill="#1F2421"
              fontSize={w < 70 ? '10' : '12'}
              fontWeight="700"
              fontFamily="Be Vietnam Pro, sans-serif"
            >
              {z.label}
            </text>
            <text
              x={x + w / 2}
              y={y + h / 2 + 12}
              textAnchor="middle"
              fill="#5C635E"
              fontSize={w < 70 ? '9.5' : '10.5'}
              fontWeight="500"
              fontFamily="Be Vietnam Pro, sans-serif"
            >
              ≈ {areaSqm} m²
            </text>
          </g>
        );
      })}

      {/* Entry arrow */}
      <g transform={`translate(${padX - 2}, ${padY + drawH / 2})`}>
        <polygon points="-14,-6 -14,6 -4,0" fill="#3A5A40" />
      </g>
      <text
        x={padX + 10}
        y={padY - 10}
        fill="#3A5A40"
        fontSize="10.5"
        fontWeight="600"
        fontFamily="Be Vietnam Pro, sans-serif"
      >
        ← MẶT TIỀN ĐƯỜNG
      </text>
      <text
        x={padX + drawW - 4}
        y={padY - 10}
        textAnchor="end"
        fill="#5C635E"
        fontSize="10.5"
        fontWeight="500"
        fontFamily="Be Vietnam Pro, sans-serif"
      >
        PHÍA SAU / THÔNG THOÁNG →
      </text>
    </svg>
  );
});

function buildZones({ floor, totalFloors, hasParking, bedrooms }) {
  if (floor === 1) {
    if (totalFloors === 1) {
      // Single-story layout
      const front = hasParking ? 0.2 : 0.12;
      return [
        { id: 'f1-front', label: hasParking ? 'Sân đậu ô tô' : 'Sân vườn trước', x: 0, y: 0, w: front, h: 1, kind: hasParking ? 'parking' : 'garden' },
        { id: 'f1-living', label: 'Phòng khách', x: front, y: 0, w: 0.24, h: 0.56, kind: 'main' },
        { id: 'f1-kitchen', label: 'Bếp & Ăn', x: front, y: 0.56, w: 0.24, h: 0.44, kind: 'main' },
        { id: 'f1-pn1', label: 'PN Master', x: front + 0.24, y: 0, w: 0.24, h: 0.52, kind: 'bedroom' },
        { id: 'f1-pn2', label: 'Phòng ngủ 2', x: front + 0.24, y: 0.52, w: 0.24, h: 0.48, kind: 'bedroom' },
        { id: 'f1-pn3', label: bedrooms >= 3 ? 'Phòng ngủ 3' : 'P. Làm việc', x: front + 0.48, y: 0, w: 0.22, h: 0.56, kind: 'bedroom' },
        { id: 'f1-wc', label: 'WC chung', x: front + 0.48, y: 0.56, w: 0.12, h: 0.44, kind: 'wet' },
        { id: 'f1-yard', label: 'Sân sau', x: front + 0.7, y: 0, w: 1 - (front + 0.7), h: 1, kind: 'garden' },
        { id: 'f1-wc2', label: 'Giặt phơi', x: front + 0.6, y: 0.56, w: 0.1, h: 0.44, kind: 'wet' },
      ];
    }

    const frontW = hasParking ? 0.22 : 0.12;
    return [
      { id: 'f1-front', label: hasParking ? 'Sân / Gara ô tô' : 'Sân trước', x: 0, y: 0, w: frontW, h: 1, kind: hasParking ? 'parking' : 'garden' },
      { id: 'f1-living', label: 'Phòng khách', x: frontW, y: 0, w: 0.26, h: 1, kind: 'main' },
      { id: 'f1-stair', label: 'Cầu thang', x: frontW + 0.26, y: 0, w: 0.12, h: 0.62, kind: 'stair' },
      { id: 'f1-atri', label: 'Giếng trời', x: frontW + 0.26, y: 0.62, w: 0.12, h: 0.38, kind: 'garden' },
      { id: 'f1-kitchen', label: 'Bếp & Phòng ăn', x: frontW + 0.38, y: 0, w: 0.22, h: 0.72, kind: 'main' },
      { id: 'f1-wc', label: 'WC 1', x: frontW + 0.38, y: 0.72, w: 0.22, h: 0.28, kind: 'wet' },
      { id: 'f1-back', label: 'Sân sau', x: frontW + 0.6, y: 0, w: 1 - (frontW + 0.6), h: 1, kind: 'garden' },
    ];
  }

  if (floor === 2) {
    return [
      { id: 'f2-bal', label: 'Ban công', x: 0, y: 0, w: 0.09, h: 1, kind: 'garden' },
      { id: 'f2-master', label: 'PN Master', x: 0.09, y: 0, w: 0.34, h: 0.74, kind: 'bedroom' },
      { id: 'f2-wc1', label: 'WC riêng', x: 0.09, y: 0.74, w: 0.34, h: 0.26, kind: 'wet' },
      { id: 'f2-stair', label: 'Cầu thang', x: 0.43, y: 0, w: 0.14, h: 0.62, kind: 'stair' },
      { id: 'f2-atri', label: 'Thông tầng', x: 0.43, y: 0.62, w: 0.14, h: 0.38, kind: 'garden' },
      { id: 'f2-pn2', label: 'Phòng ngủ 2', x: 0.57, y: 0, w: 0.31, h: 0.72, kind: 'bedroom' },
      { id: 'f2-wc2', label: 'WC 2', x: 0.57, y: 0.72, w: 0.31, h: 0.28, kind: 'wet' },
      { id: 'f2-back', label: 'Loggia sau', x: 0.88, y: 0, w: 0.12, h: 1, kind: 'garden' },
    ];
  }

  // Floor 3 or 4
  return [
    { id: 'f3-terrace', label: 'Sân thượng trước', x: 0, y: 0, w: 0.24, h: 1, kind: 'garden' },
    { id: 'f3-worship', label: 'Phòng thờ', x: 0.24, y: 0, w: 0.2, h: 0.55, kind: 'main' },
    { id: 'f3-work', label: 'P. Làm việc', x: 0.24, y: 0.55, w: 0.2, h: 0.45, kind: 'main' },
    { id: 'f3-stair', label: 'Cầu thang', x: 0.44, y: 0, w: 0.14, h: 0.62, kind: 'stair' },
    { id: 'f3-atri', label: 'Giếng trời', x: 0.44, y: 0.62, w: 0.14, h: 0.38, kind: 'garden' },
    { id: 'f3-pn3', label: floor === 3 ? 'Phòng ngủ 3' : 'Phòng ngủ 4', x: 0.58, y: 0, w: 0.26, h: 0.72, kind: 'bedroom' },
    { id: 'f3-wc3', label: 'WC', x: 0.58, y: 0.72, w: 0.26, h: 0.28, kind: 'wet' },
    { id: 'f3-dry', label: 'Giặt phơi', x: 0.84, y: 0, w: 0.16, h: 1, kind: 'garden' },
  ];
}

export default FloorPlanSVG;
