import React, { useMemo, useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from 'recharts';
import {
  Calculator,
  Layers,
  MapPin,
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { REGIONS, MATERIAL_TIERS } from '../data/constants';
import {
  calculateEstimate,
  formatVND,
  formatUnitPrice,
} from '../data/format';

const CHART_COLORS = ['#3A5A40', '#B08968', '#6B8E71', '#D4C3AE'];

export default function BudgetTab({ filters, onUpdateFilter }) {
  const [regionId, setRegionId] = useState('hcm');
  const [roughRate, setRoughRate] = useState(3.8);
  const [finishingRate, setFinishingRate] = useState(2.9);
  const [foundationType, setFoundationType] = useState('bang');
  const [roofType, setRoofType] = useState('betong');
  const [furnitureLevel, setFurnitureLevel] = useState('tieuchuan');
  const [floorCount, setFloorCount] = useState(
    filters.floors === 'all' ? 1 : filters.floors === '4+' ? 4 : Number(filters.floors)
  );

  const selectedRegion = REGIONS.find((r) => r.id === regionId) || REGIONS[0];

  const handleRegionChange = (newRegionId) => {
    setRegionId(newRegionId);
    const region = REGIONS.find((r) => r.id === newRegionId);
    if (region) {
      setRoughRate(region.roughDefault);
      setFinishingRate(region.finishDefault);
    }
  };

  const estimate = useMemo(
    () =>
      calculateEstimate({
        width: filters.width,
        depth: filters.depth,
        floors: floorCount,
        hasParking: filters.hasParking,
        region: selectedRegion,
        roughRate,
        finishingRate,
        furnitureLevel,
        roofType,
        foundationType,
      }),
    [
      filters.width,
      filters.depth,
      filters.hasParking,
      floorCount,
      selectedRegion,
      roughRate,
      finishingRate,
      furnitureLevel,
      roofType,
      foundationType,
    ]
  );

  const chartData = [
    { name: 'Móng & Phần thô', value: Math.round(estimate.roughCost) },
    { name: 'Hoàn thiện cơ bản', value: Math.round(estimate.finishingCost) },
    { name: 'Nội thất cơ bản', value: Math.round(estimate.furnitureCost) },
    { name: 'Dự phòng (10%)', value: Math.round(estimate.contingencyCost) },
  ];

  const budgetDiff = filters.budget - estimate.grandTotal;
  const isOverBudget = budgetDiff < 0;

  return (
    <div className="space-y-8 animate-fade-up">
      {/* Header */}
      <section className="flex flex-col justify-between gap-4 border-b border-[#E4E1D8] pb-6 md:flex-row md:items-end">
        <div>
          <h1 className="text-[28px] font-bold tracking-tight text-[#1F2421] sm:text-[32px]">
            Dự toán Chi phí &amp; Đề xuất Vật liệu
          </h1>
          <p className="mt-1.5 text-[14.5px] text-[#5C635E]">
            Tính toán tự động theo hệ số diện tích xây dựng thực tế tại Việt Nam và so sánh 3 phân khúc vật liệu.
          </p>
        </div>

        <div
          className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${
            isOverBudget
              ? 'border-[#C26554]/30 bg-[#F7E8E5] text-[#8A3B2D]'
              : 'border-[#3A5A40]/25 bg-[#E8EFE9] text-[#2D4632]'
          }`}
        >
          {isOverBudget ? (
            <AlertTriangle className="h-5 w-5 shrink-0" />
          ) : (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          )}
          <div className="text-[13px]">
            <p className="font-semibold">
              {isOverBudget
                ? `Vượt ngân sách ${formatVND(Math.abs(budgetDiff))}`
                : `Dư địa an toàn ${formatVND(budgetDiff)}`}
            </p>
            <p className="opacity-85">
              So với mục tiêu {formatVND(filters.budget)}
            </p>
          </div>
        </div>
      </section>

      {/* Main Estimator Grid */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Parameters */}
        <section className="space-y-5 rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6 lg:col-span-5">
          <div className="flex items-center gap-2 text-[15px] font-semibold text-[#1F2421]">
            <Calculator className="h-4.5 w-4.5 text-[#3A5A40]" />
            Thông số tính toán
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Chiều ngang (m)
              </label>
              <input
                type="number"
                min={3}
                max={30}
                step={0.5}
                value={filters.width}
                onChange={(e) =>
                  onUpdateFilter('width', Math.max(3, Number(e.target.value) || 5))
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
                min={6}
                max={50}
                step={0.5}
                value={filters.depth}
                onChange={(e) =>
                  onUpdateFilter('depth', Math.max(6, Number(e.target.value) || 20))
                }
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13.5px] font-semibold outline-none focus:border-[#3A5A40] focus:bg-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Số tầng
              </label>
              <select
                value={floorCount}
                onChange={(e) => setFloorCount(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13.5px] font-semibold outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
              >
                <option value={1}>1 tầng</option>
                <option value={2}>2 tầng</option>
                <option value={3}>3 tầng</option>
                <option value={4}>4 tầng</option>
              </select>
            </div>
          </div>

          {/* Region */}
          <div>
            <label className="mb-1.5 flex items-center gap-1.5 text-[12.5px] font-semibold text-[#1F2421]">
              <MapPin className="h-3.5 w-3.5 text-[#3A5A40]" />
              Khu vực thi công
            </label>
            <select
              value={regionId}
              onChange={(e) => handleRegionChange(e.target.value)}
              className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3.5 py-2.5 text-[13.5px] font-medium outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
            >
              {REGIONS.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <p className="mt-1.5 text-[12px] text-[#5C635E]">
              {selectedRegion.note}
            </p>
          </div>

          {/* Foundation & Roof */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Hệ móng
              </label>
              <select
                value={foundationType}
                onChange={(e) => setFoundationType(e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13px] font-medium outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
              >
                <option value="don">Móng đơn (30%)</option>
                <option value="bang">Móng băng (40%)</option>
                <option value="coc">Móng cọc (50%)</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[12px] font-medium text-[#5C635E]">
                Hệ mái
              </label>
              <select
                value={roofType}
                onChange={(e) => setRoofType(e.target.value)}
                className="w-full rounded-xl border border-[#E4E1D8] bg-[#F7F6F2] px-3 py-2 text-[13px] font-medium outline-none focus:border-[#3A5A40] focus:bg-white cursor-pointer"
              >
                <option value="ton">Mái tôn (30%)</option>
                <option value="betong">Mái BTCT (50%)</option>
                <option value="thai">Mái Thái (60%)</option>
                <option value="nhat">Mái Nhật (70%)</option>
              </select>
            </div>
          </div>

          {/* Editable Unit Prices */}
          <div className="space-y-4 rounded-2xl bg-[#F7F6F2] p-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-[#1F2421]">Đơn giá Phần thô</span>
                <span className="font-bold text-[#3A5A40]">
                  {formatUnitPrice(roughRate)}
                </span>
              </div>
              <input
                type="range"
                min={2.8}
                max={5.2}
                step={0.1}
                value={roughRate}
                onChange={(e) => setRoughRate(Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-[#1F2421]">Đơn giá Hoàn thiện</span>
                <span className="font-bold text-[#B08968]">
                  {formatUnitPrice(finishingRate)}
                </span>
              </div>
              <input
                type="range"
                min={1.8}
                max={5.0}
                step={0.1}
                value={finishingRate}
                onChange={(e) => setFinishingRate(Number(e.target.value))}
                className="studio-slider w-full"
              />
            </div>
          </div>

          {/* Furniture Level */}
          <div>
            <label className="mb-2 block text-[12.5px] font-semibold text-[#1F2421]">
              Gói nội thất cơ bản
            </label>
            <div className="grid grid-cols-3 gap-2">
              {[
                { id: 'tietkiem', label: 'Tiết kiệm' },
                { id: 'tieuchuan', label: 'Tiêu chuẩn' },
                { id: 'caocap', label: 'Cao cấp' },
              ].map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => setFurnitureLevel(tier.id)}
                  className={`rounded-xl border px-3 py-2 text-[12.5px] font-medium transition cursor-pointer ${
                    furnitureLevel === tier.id
                      ? 'border-[#3A5A40] bg-[#3A5A40] text-white'
                      : 'border-[#E4E1D8] bg-[#F7F6F2] text-[#5C635E] hover:bg-[#EAE6DC]'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right: Summary & Charts */}
        <section className="space-y-6 lg:col-span-7">
          {/* KPI Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-3xl border border-[#3A5A40]/20 bg-[#3A5A40] p-5 text-white studio-shadow">
              <p className="text-[12px] text-white/80">Tổng dự toán dự kiến</p>
              <p className="mt-1 text-[28px] font-bold tracking-tight">
                {formatVND(estimate.grandTotal)}
              </p>
              <p className="mt-1 text-[11.5px] text-white/75">
                Đã bao gồm 10% dự phòng
              </p>
            </div>

            <div className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow">
              <p className="text-[12px] text-[#5C635E]">Tổng diện tích xây dựng</p>
              <p className="mt-1 text-[28px] font-bold tracking-tight text-[#1F2421]">
                {estimate.totalConstructionArea}{' '}
                <span className="text-[16px] font-medium text-[#5C635E]">m²</span>
              </p>
              <p className="mt-1 text-[11.5px] text-[#5C635E]">
                Đất {estimate.landArea} m² • Sàn trệt {estimate.footprint} m²
              </p>
            </div>

            <div className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow">
              <p className="text-[12px] text-[#5C635E]">Suất đầu tư trung bình</p>
              <p className="mt-1 text-[24px] font-bold tracking-tight text-[#B08968]">
                {estimate.avgPerSqm.toFixed(1)}{' '}
                <span className="text-[14px] font-medium text-[#5C635E]">tr/m²</span>
              </p>
              <p className="mt-1 text-[11.5px] text-[#5C635E]">
                Chìa khóa trao tay + nội thất
              </p>
            </div>
          </div>

          {/* Charts Card */}
          <div className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6">
            <h2 className="mb-4 text-[15px] font-semibold text-[#1F2421]">
              Biểu đồ phân bổ ngân sách xây dựng
            </h2>

            <div className="grid gap-6 md:grid-cols-2 items-center">
              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={chartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={58}
                      outerRadius={90}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {chartData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val) => [formatVND(val), 'Chi phí']}
                      contentStyle={{
                        borderRadius: '14px',
                        border: '1px solid #E4E1D8',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                        fontSize: '12.5px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="h-[240px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={chartData}
                    layout="vertical"
                    margin={{ top: 5, right: 18, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#EFECE4" />
                    <XAxis
                      type="number"
                      tickFormatter={(v) => `${Math.round(v / 100) / 10}tỷ`}
                      tick={{ fontSize: 11, fill: '#5C635E' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={110}
                      tick={{ fontSize: 11.5, fill: '#1F2421' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val) => [formatVND(val), 'Dự kiến']}
                      contentStyle={{
                        borderRadius: '14px',
                        border: '1px solid #E4E1D8',
                        fontSize: '12.5px',
                      }}
                    />
                    <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={22}>
                      {chartData.map((entry, idx) => (
                        <Cell
                          key={entry.name}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Area Breakdown & Cost Table */}
            <div className="mt-6 overflow-x-auto border-t border-[#E4E1D8] pt-5">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="border-b border-[#E4E1D8] text-[12px] uppercase tracking-wider text-[#5C635E]">
                    <th className="pb-2.5 font-semibold">Hạng mục dự toán</th>
                    <th className="pb-2.5 font-semibold text-right">Quy đổi / Hệ số</th>
                    <th className="pb-2.5 font-semibold text-right">Chi phí ước tính</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EFE9]">
                  <tr>
                    <td className="py-2.5 font-medium text-[#1F2421]">
                      Móng &amp; Phần thô (kết cấu, xây tô)
                    </td>
                    <td className="py-2.5 text-right text-[#5C635E]">
                      {estimate.totalConstructionArea} m² (móng {estimate.foundationCoef * 100}%, mái {estimate.roofCoef * 100}%)
                    </td>
                    <td className="py-2.5 text-right font-semibold text-[#1F2421]">
                      {formatVND(estimate.roughCost)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium text-[#1F2421]">
                      Hoàn thiện cơ bản (sơn, gạch, cửa, điện nước)
                    </td>
                    <td className="py-2.5 text-right text-[#5C635E]">
                      Sàn chính {estimate.mainFloorsArea} m² + sân/ban công {estimate.balconyAndYardArea} m²
                    </td>
                    <td className="py-2.5 text-right font-semibold text-[#1F2421]">
                      {formatVND(estimate.finishingCost)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium text-[#1F2421]">
                      Nội thất cơ bản (tủ bếp, giường, tủ áo, sofa)
                    </td>
                    <td className="py-2.5 text-right text-[#5C635E]">
                      Gói{' '}
                      {furnitureLevel === 'tietkiem'
                        ? 'Tiết kiệm'
                        : furnitureLevel === 'caocap'
                        ? 'Cao cấp'
                        : 'Tiêu chuẩn'}
                    </td>
                    <td className="py-2.5 text-right font-semibold text-[#1F2421]">
                      {formatVND(estimate.furnitureCost)}
                    </td>
                  </tr>
                  <tr>
                    <td className="py-2.5 font-medium text-[#8F6C4E]">
                      Chi phí dự phòng phát sinh (10%)
                    </td>
                    <td className="py-2.5 text-right text-[#5C635E]">
                      10% tổng trực tiếp
                    </td>
                    <td className="py-2.5 text-right font-semibold text-[#8F6C4E]">
                      {formatVND(estimate.contingencyCost)}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* 3-Tier Material Comparison Table */}
      <section className="rounded-3xl border border-[#E4E1D8] bg-white p-5 studio-shadow sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Layers className="h-4.5 w-4.5 text-[#3A5A40]" />
            <h2 className="text-[16px] font-semibold text-[#1F2421]">
              Bảng gợi ý &amp; so sánh vật liệu theo 3 phân khúc
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-[12px] text-[#5C635E]">
            <ShieldAlert className="h-3.5 w-3.5 text-[#B08968]" />
            Đơn giá tham khảo thị trường Việt Nam 2026
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#E4E1D8]">
                <th className="w-[18%] py-3 pr-4 text-[12px] font-semibold uppercase tracking-wider text-[#5C635E]">
                  Hạng mục
                </th>
                <th className="w-[27%] px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#5C635E]">
                  <span className="rounded-full bg-[#F1EFE9] px-2.5 py-1 text-[#1F2421]">
                    Tiết kiệm
                  </span>
                </th>
                <th className="w-[27%] bg-[#E8EFE9]/45 px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#2D4632] rounded-t-2xl">
                  <span className="rounded-full bg-[#3A5A40] px-2.5 py-1 text-white">
                    Tiêu chuẩn • Đề xuất
                  </span>
                </th>
                <th className="w-[28%] px-4 py-3 text-[12px] font-semibold uppercase tracking-wider text-[#7D5838]">
                  <span className="rounded-full bg-[#F4EDE6] px-2.5 py-1 text-[#7D5838]">
                    Cao cấp
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1EFE9]">
              {MATERIAL_TIERS.map((row) => (
                <tr key={row.category} className="align-top">
                  <td className="py-4 pr-4 font-semibold text-[#1F2421]">
                    {row.category}
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-[#1F2421]">{row.budget.name}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#5C635E]">
                      {row.budget.spec}
                    </p>
                    <p className="mt-1.5 text-[12px] font-semibold text-[#5C635E]">
                      {row.budget.price}
                    </p>
                  </td>
                  <td className="bg-[#E8EFE9]/35 px-4 py-4">
                    <p className="font-semibold text-[#1F2421]">{row.standard.name}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#5C635E]">
                      {row.standard.spec}
                    </p>
                    <p className="mt-1.5 text-[12px] font-semibold text-[#2D4632]">
                      {row.standard.price}
                    </p>
                  </td>
                  <td className="px-4 py-4">
                    <p className="font-semibold text-[#1F2421]">{row.luxury.name}</p>
                    <p className="mt-1 text-[12px] leading-relaxed text-[#5C635E]">
                      {row.luxury.spec}
                    </p>
                    <p className="mt-1.5 text-[12px] font-semibold text-[#8F6C4E]">
                      {row.luxury.price}
                    </p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
