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
  depth: 20,
  budget: 2800, // triệu VNĐ (2,8 tỷ)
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

  const [extraHouses, setExtraHouses] = useState(() =>
    readStorage(STORAGE_KEYS.extraHouses, [])
  );
  const houses = [...extraHouses, ...INITIAL_HOUSES];

  // Seed 2 saved items initially so Collection tab feels alive out of the box if untouched
  const [savedIds, setSavedIds] = useState(() =>
    readStorage(STORAGE_KEYS.savedIds, ['hv-01', 'hv-02'])
  );
  const [notes, setNotes] = useState(() =>
    readStorage(STORAGE_KEYS.notes, {
      'hv-01': 'Rất hợp lô đất 5×20m. Cần hỏi thêm báo giá lam nhôm giả gỗ để tối ưu bảo dưỡng.',
    })
  );
  const [compareIds, setCompareIds] = useState(() =>
    readStorage(STORAGE_KEYS.compareIds, ['hv-01', 'hv-02'])
  );

  const [selectedHouse, setSelectedHouse] = useState(null);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isBriefOpen, setIsBriefOpen] = useState(false);
  const [renderedImages, setRenderedImages] = useState({});
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdatedNote, setLastUpdatedNote] = useState('');
  const [toast, setToast] = useState(null);

  const [studioSpec, setStudioSpec] = useState({
    sourceName: 'Nhà phố Lam Gỗ An Phú',
    description:
      'Nhà 5x20m, 2 tầng, có sân trước đậu ô tô, phòng khách thông thoáng liên thông bếp, 3 phòng ngủ có giếng trời.',
    width: 5,
    depth: 20,
    floors: 2,
    bedrooms: 3,
    hasParking: true,
    style: 'Hiện đại',
    material: 'Lam gỗ Teak, bê tông mờ & kính nhôm mảnh',
    previewImage: '/images/modern-townhouse.jpg',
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
