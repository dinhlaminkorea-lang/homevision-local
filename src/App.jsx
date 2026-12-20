import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import ExploreTab from './components/ExploreTab';
import BudgetTab from './components/BudgetTab';
import StudioTab from './components/StudioTab';
import CollectionTab from './components/CollectionTab';
import HouseDetailModal from './components/HouseDetailModal';
import SettingsModal from './components/SettingsModal';
import ArchitectBriefModal from './components/ArchitectBriefModal';
import { INITIAL_HOUSES, OFFLINE_TREND_POOL } from './data/houses';
import { fetchTrendingHousesWithGemini } from './services/gemini';
import { CheckCircle2, Info } from 'lucide-react';

const STORAGE_KEYS = {
  apiKey: 'homevision_gemini_api_key',
  savedIds: 'homevision_saved_ids',
  notes: 'homevision_notes',
  compareIds: 'homevision_compare_ids',
  extraHouses: 'homevision_extra_houses',
};

const DEFAULT_FILTERS = {
  width: 5,
  depth: 12,
  budget: 850, // triệu VNĐ (mặc định dưới 1 tỷ)
  floors: 'all',
  bedrooms: 'all',
  orientation: 'Tất cả',
  style: 'Tất cả',
  hasParking: false,
  strictArea: false,
};

function readStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('explore');
  const [filters, setFilters] = useState(DEFAULT_FILTERS);

  const [apiKey, setApiKey] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_KEYS.apiKey) || '';
    } catch {
      return '';
    }
  });

  // Lọc bỏ các mẫu nhà cũ vượt quá 1 tỷ còn lưu trong localStorage
  const [extraHouses, setExtraHouses] = useState(() =>
    readStorage(STORAGE_KEYS.extraHouses, []).filter((h) => Number(h.budgetMax) <= 1000)
  );
  const houses = [...extraHouses, ...INITIAL_HOUSES].filter((h) => Number(h.budgetMax) <= 1000);

  const [savedIds, setSavedIds] = useState(() => {
    const raw = readStorage(STORAGE_KEYS.savedIds, ['hv-u1-01', 'hv-u1-02']);
    const validIds = new Set(INITIAL_HOUSES.map((h) => h.id));
    const filtered = raw.filter((id) => validIds.has(id) || id.startsWith('hv-ai-') || id.startsWith('hv-trend-u1'));
    return filtered.length > 0 ? filtered : ['hv-u1-01', 'hv-u1-02'];
  });
  const [notes, setNotes] = useState(() =>
    readStorage(STORAGE_KEYS.notes, {
      'hv-u1-02': 'Rất ưng mẫu mái bằng 60m² này. Muốn giữ tông tủ bếp gỗ sồi + trắng mờ.',
    })
  );
  const [compareIds, setCompareIds] = useState(() => {
    const raw = readStorage(STORAGE_KEYS.compareIds, ['hv-u1-01', 'hv-u1-02']);
    const validIds = new Set(INITIAL_HOUSES.map((h) => h.id));
    const filtered = raw.filter((id) => validIds.has(id) || id.startsWith('hv-ai-') || id.startsWith('hv-trend-u1'));
    return filtered.length > 0 ? filtered : ['hv-u1-01', 'hv-u1-02'];
  });

  const [selectedHouse, setSelectedHouse] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [renderedImages, setRenderedImages] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdatedNote, setLastUpdatedNote] = useState('');
  const [toast, setToast] = useState(null);

  const [studioSpec, setStudioSpec] = useState({
    sourceName: 'Nhà Cấp 4 Mái Bằng Tối Giản 60m²',
    description:
      'Nhà cấp 4 mái bằng 5x12m, 1 tầng, ngân sách dưới 650 triệu, phòng khách liên thông bếp chữ L, 2 phòng ngủ thoáng sáng.',
    width: 5,
    depth: 12,
    floors: 1,
    bedrooms: 2,
    hasParking: false,
    style: 'Tối giản / Minimalism',
    material: 'Sơn trắng ngà kháng kiềm, cửa nhôm hệ 55 đen mờ & cửa gỗ óc chó',
    previewImage: '/images/budget-c4-flat.jpg',
  });

  // Persist to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.savedIds, JSON.stringify(savedIds));
    } catch {
      /* ignore quota */
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.notes, JSON.stringify(notes));
    } catch {
      /* ignore */
    }
  }, [notes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.compareIds, JSON.stringify(compareIds));
    } catch {
      /* ignore */
    }
  }, [compareIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.extraHouses, JSON.stringify(extraHouses));
    } catch {
      /* ignore */
    }
  }, [extraHouses]);

  const notify = useCallback((message, tone = 'success') => {
    setToast({ message, tone, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3400);
  }, []);

  const handleSaveApiKey = (newKey) => {
    setApiKey(newKey);
    try {
      if (newKey) localStorage.setItem(STORAGE_KEYS.apiKey, newKey);
      else localStorage.removeItem(STORAGE_KEYS.apiKey);
    } catch {
      /* ignore */
    }
    notify(
      newKey
        ? 'Đã lưu Gemini API Key vào trình duyệt!'
        : 'Đã xóa API Key. Ứng dụng chuyển sang chế độ dữ liệu mẫu.'
    );
  };

  const handleUpdateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleResetFilters = () => {
    setFilters(DEFAULT_FILTERS);
    notify('Đã đặt lại bộ lọc về mặc định.');
  };

  const handleToggleSave = (houseId) => {
    setSavedIds((prev) => {
      const exists = prev.includes(houseId);
      if (exists) {
        setCompareIds((cPrev) => cPrev.filter((id) => id !== houseId));
        notify('Đã xóa mẫu nhà khỏi Bộ sưu tập.', 'info');
        return prev.filter((id) => id !== houseId);
      }
      notify('Đã lưu mẫu nhà vào Bộ sưu tập!');
      return [houseId, ...prev];
    });
  };

  const handleUpdateNote = (houseId, text) => {
    setNotes((prev) => ({ ...prev, [houseId]: text }));
  };

  const handleToggleCompare = (houseId) => {
    setCompareIds((prev) => {
      if (prev.includes(houseId)) {
        return prev.filter((id) => id !== houseId);
      }
      if (prev.length >= 3) {
        notify('Chỉ có thể chọn tối đa 3 mẫu nhà để so sánh song song.', 'info');
        return prev;
      }
      return [...prev, houseId];
    });
  };

  const handleSendToStudio = (house) => {
    setStudioSpec({
      sourceName: house.name,
      description: `Nhà ${house.width}x${house.depth}m, ${house.floors} tầng phong cách ${house.style}, ${
        house.hasParking ? 'có chỗ đậu ô tô' : 'ưu tiên sân vườn trước'
      }, ${house.bedrooms} phòng ngủ, phòng khách thông thoáng liên thông bếp và giếng trời.`,
      width: house.width,
      depth: house.depth,
      floors: house.floors,
      bedrooms: house.bedrooms,
      hasParking: house.hasParking,
      style: house.style,
      material: house.materials.join(', '),
      previewImage: house.image,
    });
    setActiveTab('studio');
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(`Đã chuyển "${house.name}" sang Studio 2D/3D!`);
  };

  const handleRefreshTrends = async () => {
    setIsRefreshing(true);
    try {
      if (apiKey && apiKey.trim().length > 8) {
        const aiHouses = await fetchTrendingHousesWithGemini(apiKey, filters);
        setExtraHouses((prev) => [...aiHouses, ...prev]);
        setLastUpdatedNote(`Vừa thêm ${aiHouses.length} mẫu AI 2026`);
        setActiveTab('explore');
        notify(`Gemini AI đã cập nhật ${aiHouses.length} mẫu nhà xu hướng mới!`);
      } else {
        await new Promise((r) => setTimeout(r, 650));
        const existingIds = new Set(extraHouses.map((h) => h.id));
        const nextOffline = OFFLINE_TREND_POOL.filter((h) => !existingIds.has(h.id));
        if (nextOffline.length > 0) {
          setExtraHouses((prev) => [...nextOffline, ...prev]);
          setLastUpdatedNote(`Đã thêm ${nextOffline.length} mẫu xu hướng 2026`);
          notify(
            `Đã bổ sung ${nextOffline.length} mẫu xu hướng mới (chế độ dữ liệu mẫu). Nhập Gemini API Key để AI gợi ý không giới hạn!`
          );
        } else {
          setLastUpdatedNote('Đã cập nhật bộ xu hướng mới nhất');
          notify(
            'Bạn đã có đầy đủ mẫu offline. Hãy nhập Gemini API Key trong Cài đặt để AI sinh thêm mẫu riêng!',
            'info'
          );
        }
        setActiveTab('explore');
      }
    } catch (err) {
      notify(`Lỗi cập nhật AI: ${err.message}`, 'info');
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F6F2] text-[#1F2421]">
      <Header
        activeTab={activeTab}
        onSelectTab={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        savedCount={savedIds.length}
        apiKey={apiKey}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onRefreshTrends={handleRefreshTrends}
        isRefreshing={isRefreshing}
      />

      <main className={`mx-auto w-full max-w-[1400px] flex-1 px-4 py-7 sm:px-6 lg:px-8 ${isBriefOpen ? 'no-print' : ''}`}>
        {activeTab === 'explore' && (
          <ExploreTab
            houses={houses}
            filters={filters}
            onUpdateFilter={handleUpdateFilter}
            onResetFilters={handleResetFilters}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onViewDetail={setSelectedHouse}
            onSendToStudio={handleSendToStudio}
            lastUpdatedNote={lastUpdatedNote}
          />
        )}

        {activeTab === 'budget' && (
          <BudgetTab filters={filters} onUpdateFilter={handleUpdateFilter} />
        )}

        {activeTab === 'studio' && (
          <StudioTab
            studioSpec={studioSpec}
            onUpdateStudioSpec={(patch) =>
              setStudioSpec((prev) => ({ ...prev, ...patch }))
            }
            apiKey={apiKey}
            onOpenSettings={() => setIsSettingsOpen(true)}
            onOpenBrief={() => setIsBriefOpen(true)}
            renderedImages={renderedImages}
            onUpdateRenderedImages={setRenderedImages}
            onNotify={notify}
          />
        )}

        {activeTab === 'collection' && (
          <CollectionTab
            houses={houses}
            savedIds={savedIds}
            notes={notes}
            compareIds={compareIds}
            onToggleSave={handleToggleSave}
            onUpdateNote={handleUpdateNote}
            onToggleCompare={handleToggleCompare}
            onViewDetail={setSelectedHouse}
            onSendToStudio={handleSendToStudio}
            onGoExplore={() => setActiveTab('explore')}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-[#E4E1D8] bg-white/60 py-6 no-print">
        <div className="mx-auto flex max-w-[1400px] flex-col items-center justify-between gap-2 px-4 text-[12.5px] text-[#5C635E] sm:flex-row sm:px-6 lg:px-8">
          <p>
            <span className="font-semibold text-[#1F2421]">HomeVision Local</span> – Trợ lý Kiến trúc &amp; Xây nhà Thông minh (chạy cục bộ trên máy tính).
          </p>
          <p>
            Đơn giá &amp; mặt bằng sơ bộ mang tính tham khảo trước khi triển khai hồ sơ kỹ thuật thi công.
          </p>
        </div>
      </footer>

      {/* Modals */}
      <HouseDetailModal
        house={selectedHouse}
        userBudget={filters.budget}
        isSaved={selectedHouse ? savedIds.includes(selectedHouse.id) : false}
        onClose={() => setSelectedHouse(null)}
        onToggleSave={handleToggleSave}
        onSendToStudio={handleSendToStudio}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        apiKey={apiKey}
        onClose={() => setIsSettingsOpen(false)}
        onSaveKey={handleSaveApiKey}
      />

      <ArchitectBriefModal
        isOpen={isBriefOpen}
        onClose={() => setIsBriefOpen(false)}
        studioSpec={studioSpec}
        filters={filters}
        renderedImages={renderedImages}
        savedHouses={houses.filter((h) => savedIds.includes(h.id))}
        notes={notes}
      />

      {/* Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className="fixed bottom-5 right-5 z-50 flex max-w-sm items-center gap-2.5 rounded-2xl border border-[#E4E1D8] bg-[#1F2421] px-4 py-3 text-[13px] font-medium text-white shadow-xl animate-fade-up"
        >
          {toast.tone === 'info' ? (
            <Info className="h-4 w-4 shrink-0 text-[#B08968]" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7AB887]" />
          )}
          <span>{toast.message}</span>
        </div>
      )}
    </div>
  );
}
