import { useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  WifiOff,
  Wind,
} from 'lucide-react';
import { ATMOSPHERES, SCENE_PRESETS } from '../data/fixtures';
import type {
  AppViewState,
  AtmosphereId,
  AtmosphereTheme,
  FanMode,
  SceneId,
  SmartRoom,
} from '../types/luma';
import { kelvinToHex } from '../utils/contrast';
import {
  Button,
  Collapsible,
  Combobox,
  CopyableValue,
  Input,
  OdometerNumber,
  PageTransition,
  RangeSlider,
  RevealItem,
  RevealRegion,
  SectionHeader,
  SegmentedTabs,
  Skeleton,
  smoothScrollTo,
  StatePanel,
  StatusBadge,
  SurfaceCard,
  Switch,
} from './ui';

type RoomFilter = 'all' | 'alert' | 'offline';

export interface SmartSpaceViewProps {
  atmosphere: AtmosphereTheme;
  onAtmosphereChange: (id: AtmosphereId) => void;
  viewState: AppViewState;
  onViewStateChange: (state: AppViewState) => void;
  rooms: SmartRoom[];
  selectedRoomId: string;
  onSelectRoom: (id: string) => void;
  activeScene: SceneId | null;
  onApplyScene: (sceneId: SceneId) => void;
  onUpdateRoom: (roomId: string, patch: Partial<SmartRoom>, announce?: string) => void;
  onReconnectRoom: (roomId: string) => Promise<void>;
  onResetRoom: (roomId: string) => void;
  onRestoreDemoData: () => void;
  onRetryConnection: () => void;
  retryingConnection: boolean;
}

const FILTER_OPTIONS: Array<{ value: RoomFilter; label: string }> = [
  { value: 'all', label: 'Tất cả' },
  { value: 'alert', label: 'Cảnh báo' },
  { value: 'offline', label: 'Ngoại tuyến' },
];

const FAN_OPTIONS: Array<{ value: FanMode; label: string }> = [
  { value: 'auto', label: 'Tự động' },
  { value: 'quiet', label: 'Êm' },
  { value: 'boost', label: 'Mạnh' },
];

const VIEW_STATE_OPTIONS: Array<{ value: AppViewState; label: string; hint: string }> = [
  { value: 'populated', label: 'Hoạt động', hint: 'Dữ liệu thực' },
  { value: 'loading', label: 'Đang tải', hint: 'Skeleton shimmer' },
  { value: 'empty', label: 'Trống', hint: 'Chưa ghép nối' },
  { value: 'error', label: 'Lỗi mạng', hint: 'Thử kết nối lại' },
  { value: 'locked', label: 'Chỉ xem', hint: 'Quyền khách' },
];

const KELVIN_GRADIENT =
  'linear-gradient(90deg, #ffbd76 0%, #ffe2bd 42%, #f5f7fa 74%, #cfe4ff 100%)';

const SCENE_CODES: Record<SceneId, string> = {
  work: 'SCENE-WORK',
  guest: 'SCENE-GUEST',
  night: 'SCENE-NIGHT',
};

function groupLabelOfZone(zone: string): string {
  if (zone.startsWith('Tầng 1')) return 'Tầng 1 · Không gian chung';
  if (zone.startsWith('Tầng 2')) return 'Tầng 2 · Làm việc & Nghỉ ngơi';
  return 'Tầng hầm · Bảo quản';
}

function SpaceSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4" aria-label="Đang tải dữ liệu phòng">
      <SurfaceCard className="lg:col-span-8 overflow-hidden">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[var(--border-hairline)]">
          <div className="space-y-2">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-32" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 px-4 sm:px-5 py-3 border-b border-[var(--border-hairline)]">
          <Skeleton className="h-9 w-full sm:w-56 rounded-input" />
          <Skeleton className="h-9 w-52 rounded-input" />
        </div>
        <div className="divide-y divide-[var(--border-hairline)]">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-4 px-4 sm:px-5 py-3 min-h-[56px]"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <Skeleton className="h-4 w-3/5" />
                <Skeleton className="h-3 w-2/5" />
              </div>
              <div className="hidden sm:flex items-center gap-4 shrink-0">
                <Skeleton className="h-4 w-[60px]" />
                <Skeleton className="h-4 w-[94px]" />
              </div>
              <Skeleton className="h-6 w-[88px] rounded-full shrink-0" />
              <Skeleton className="h-6 w-11 rounded-full shrink-0" />
            </div>
          ))}
        </div>
      </SurfaceCard>

      <SurfaceCard className="lg:col-span-4 p-4 sm:p-5 space-y-4">
        <div className="space-y-2 pb-3 border-b border-[var(--border-hairline)]">
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-3 w-2/5" />
        </div>
        <Skeleton className="h-14 w-full rounded-input" />
        <div className="space-y-3">
          <Skeleton className="h-3 w-28" />
          <Skeleton className="h-5 w-full rounded-full" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-3 w-36" />
          <Skeleton className="h-5 w-full rounded-full" />
        </div>
        <div className="pt-3 border-t border-[var(--border-hairline)] grid grid-cols-2 gap-3">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      </SurfaceCard>
    </div>
  );
}

export function SmartSpaceView({
  atmosphere,
  onAtmosphereChange,
  viewState,
  onViewStateChange,
  rooms,
  selectedRoomId,
  onSelectRoom,
  activeScene,
  onApplyScene,
  onUpdateRoom,
  onReconnectRoom,
  onResetRoom,
  onRestoreDemoData,
  onRetryConnection,
  retryingConnection,
}: SmartSpaceViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<RoomFilter>('all');
  const [reconnectingId, setReconnectingId] = useState<string | null>(null);
  const inspectorRef = useRef<HTMLElement>(null);

  const selectedRoom = useMemo(
    () => rooms.find((r) => r.id === selectedRoomId) ?? rooms[0] ?? null,
    [rooms, selectedRoomId]
  );

  const filteredRooms = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rooms.filter((room) => {
      if (filter === 'alert' && room.status !== 'warn' && room.status !== 'bad') return false;
      if (filter === 'offline' && room.status !== 'bad') return false;
      if (!q) return true;
      return (
        room.name.toLowerCase().includes(q) ||
        room.code.toLowerCase().includes(q) ||
        room.zone.toLowerCase().includes(q)
      );
    });
  }, [rooms, search, filter]);

  const groupedRooms = useMemo(() => {
    const order = [
      'Tầng 1 · Không gian chung',
      'Tầng 2 · Làm việc & Nghỉ ngơi',
      'Tầng hầm · Bảo quản',
    ];
    const map = new Map<string, SmartRoom[]>();
    for (const room of filteredRooms) {
      const label = groupLabelOfZone(room.zone);
      const list = map.get(label) ?? [];
      list.push(room);
      map.set(label, list);
    }
    return order
      .map((label) => ({ label, items: map.get(label) ?? [] }))
      .filter((g) => g.items.length > 0);
  }, [filteredRooms]);

  const activeLightsCount = useMemo(
    () => rooms.filter((r) => r.powerOn && r.status !== 'bad').length,
    [rooms]
  );
  const totalFixtures = useMemo(
    () => rooms.reduce((sum, r) => sum + r.fixtureCount, 0),
    [rooms]
  );

  const handleRoomSelect = (id: string) => {
    onSelectRoom(id);
    if (window.innerWidth < 1024 && inspectorRef.current) {
      smoothScrollTo(inspectorRef.current, 500);
    }
  };

  const handleReconnect = async (roomId: string) => {
    setReconnectingId(roomId);
    try {
      await onReconnectRoom(roomId);
    } finally {
      setReconnectingId(null);
    }
  };

  const isLocked = viewState === 'locked';
  const swatchHex = selectedRoom ? kelvinToHex(selectedRoom.kelvin) : '#ffe2bd';
  const estimatedWatts = selectedRoom
    ? Math.round(
        selectedRoom.fixtureCount * 18 * (selectedRoom.powerOn ? selectedRoom.brightness / 100 : 0)
      )
    : 0;

  let globalRowIndex = 0;

  return (
    <main
      id="khong-gian"
      className="relative z-10 mx-auto max-w-[1280px] px-3 sm:px-5 lg:px-7 pt-4 sm:pt-5 main-bottom-clearance space-y-4"
    >
      {/* Open Atmospheric Header Strip */}
      <RevealRegion direction="fade" delayMs={30}>
        <section className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <PageTransition transitionKey={atmosphere.id} className="space-y-1">
            <h1 className="text-2xl sm:text-[26px] font-semibold tracking-tight leading-[1.3] text-[var(--ink-primary)]">
              {atmosphere.name}
            </h1>
            <p className="inline-flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs sm:text-[13px] font-medium text-[var(--ink-primary)] font-mono tabular-nums">
              <span className="font-sans">{atmosphere.weatherLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{atmosphere.lux.toLocaleString('vi-VN')} lux</span>
              <span aria-hidden="true">·</span>
              <span>UV {atmosphere.uvIndex.toFixed(1)}</span>
              <span aria-hidden="true">·</span>
              <span>{atmosphere.pressureHpa} hPa</span>
            </p>
          </PageTransition>

          <div className="flex flex-wrap items-center gap-2">
            <div className="hidden sm:inline-flex">
              <SegmentedTabs
                ariaLabel="Chọn bối cảnh ánh sáng"
                options={ATMOSPHERES.map((a) => ({ value: a.id, label: a.shortName }))}
                value={atmosphere.id}
                onChange={onAtmosphereChange}
              />
            </div>
            <Combobox
              ariaLabel="Chế độ xem trạng thái"
              options={VIEW_STATE_OPTIONS}
              value={viewState}
              onChange={onViewStateChange}
              menuAlign="right"
              className="w-[144px]"
            />
          </div>
        </section>

        {/* Asymmetric Peek Card Scroll-Snap Rail (mobile < sm only, solid opaque) */}
        <div
          aria-label="Dải bối cảnh khí quyển"
          className="sm:hidden mt-3 peek-snap-rail pb-1"
        >
          {ATMOSPHERES.map((item, idx) => {
            const active = item.id === atmosphere.id;
            return (
              <RevealItem key={item.id} index={idx} className="peek-snap-card">
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onAtmosphereChange(item.id)}
                  className={[
                    'w-full flex flex-col justify-between gap-2 rounded-card px-3.5 py-3 text-left',
                    'border transition-colors duration-150 focus-ring touch-manipulation',
                    active
                      ? 'bg-[var(--surface-solid)] border-[var(--accent)] shadow-sm'
                      : 'bg-[var(--surface-solid)] border-[var(--border-hairline)]',
                  ].join(' ')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold leading-[1.4] text-[var(--ink-primary)] truncate">
                      {item.name}
                    </span>
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 rounded-full shrink-0 border border-[var(--border-strong)]"
                      style={{ backgroundColor: item.backdropSampleHex }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 font-mono text-[11px] tabular-nums text-[var(--ink-muted)]">
                    <span>
                      {item.tempC.toFixed(1)}°C · {item.humidityPct}%
                    </span>
                    <span>AQI {item.aqi}</span>
                  </div>
                </button>
              </RevealItem>
            );
          })}
        </div>
      </RevealRegion>

      {/* Main Solid Opaque Control Surface */}
      <PageTransition transitionKey={viewState === 'locked' ? 'populated' : viewState}>
        {viewState === 'loading' ? (
          <SpaceSkeleton />
        ) : viewState === 'error' ? (
          <SurfaceCard>
            <StatePanel
              tone="bad"
              icon={<WifiOff className="h-7 w-7" />}
              title="Mất kết nối tới bộ điều khiển trung tâm"
              description="Không thể đọc trạng thái phòng qua LAN cục bộ. Bản nháp vẫn được giữ."
              actionLabel="Thử kết nối lại"
              actionLoading={retryingConnection}
              onAction={onRetryConnection}
              secondaryLabel="Quay về dữ liệu mẫu"
              onSecondary={() => onViewStateChange('populated')}
            />
          </SurfaceCard>
        ) : viewState === 'empty' ? (
          <SurfaceCard>
            <StatePanel
              icon={<Sparkles className="h-7 w-7" />}
              title="Chưa có không gian nào được ghép nối"
              description="Thêm node đèn hoặc cảm biến để bắt đầu điều khiển từ bảng này."
              actionLabel="Khôi phục dữ liệu mẫu"
              onAction={onRestoreDemoData}
            />
          </SurfaceCard>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Left 8 Cols: Dominant spatial hub enters first */}
            <RevealRegion direction="from-left" delayMs={40} className="lg:col-span-8">
              <SurfaceCard className="overflow-hidden">
                <div className="px-4 sm:px-5 pt-3.5">
                  <SectionHeader
                    title="Không gian điều khiển"
                    context={`${rooms.length} khu vực · ${totalFixtures} đèn · ${activeLightsCount} đang bật`}
                    action={
                      <a
                        href="#hieu-chinh"
                        className="lg:hidden inline-flex items-center gap-1 h-9 px-2.5 text-xs font-medium text-[var(--accent)] rounded-input focus-ring"
                      >
                        <span>Hiệu chỉnh</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    }
                  />
                </div>

                {isLocked && (
                  <div
                    role="status"
                    className="flex items-center justify-between gap-3 px-4 sm:px-5 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--status-neutral-bg)]"
                  >
                    <div className="flex items-center gap-2 text-xs text-[var(--ink-primary)]">
                      <Lock
                        className="h-3.5 w-3.5 shrink-0 text-[var(--ink-secondary)]"
                        aria-hidden="true"
                      />
                      <span>Chế độ khách · Chỉ đọc trạng thái cảm biến</span>
                    </div>
                    <Button variant="secondary" size="sm" onClick={() => onViewStateChange('populated')}>
                      Mở điều khiển
                    </Button>
                  </div>
                )}

                {/* Filter & Scene Strip */}
                <div className="flex flex-col gap-2.5 px-4 sm:px-5 py-3 border-b border-[var(--border-hairline)]">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <div className="relative flex-1 min-w-0">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--ink-muted)]"
                        aria-hidden="true"
                      />
                      <Input
                        type="search"
                        aria-label="Tìm phòng hoặc mã"
                        placeholder="Tìm phòng hoặc mã..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-9"
                      />
                    </div>
                    <SegmentedTabs
                      ariaLabel="Lọc trạng thái phòng"
                      options={FILTER_OPTIONS}
                      value={filter}
                      onChange={setFilter}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-medium text-[var(--ink-muted)] mr-0.5">
                        Cảnh nhanh
                      </span>
                      {SCENE_PRESETS.map((scene) => (
                        <Button
                          key={scene.id}
                          variant="secondary"
                          size="sm"
                          active={activeScene === scene.id}
                          disabled={isLocked}
                          onClick={() => onApplyScene(scene.id)}
                        >
                          <span>{scene.label}</span>
                        </Button>
                      ))}
                    </div>
                    {activeScene && (
                      <CopyableValue
                        variant="token"
                        value={SCENE_CODES[activeScene]}
                        label="mã preset cảnh"
                      />
                    )}
                  </div>
                </div>

                {/* Grouped Collapsible Room Rows with staggered RevealItem & in-frame cue */}
                {groupedRooms.length === 0 ? (
                  <StatePanel
                    icon={<Search className="h-6 w-6" />}
                    title="Không có phòng khớp bộ lọc"
                    description="Thử từ khóa khác hoặc đặt lại bộ lọc trạng thái."
                    actionLabel="Xóa bộ lọc"
                    onAction={() => {
                      setSearch('');
                      setFilter('all');
                    }}
                  />
                ) : (
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {groupedRooms.map((group) => (
                      <Collapsible
                        key={group.label}
                        title={group.label}
                        meta={`${group.items.length} phòng`}
                        defaultOpen
                        headerClassName="px-4 sm:px-5 bg-[var(--surface-solid-subtle)]/70 border-b border-[var(--border-hairline)]"
                        bodyClassName=""
                      >
                        <ul
                          className="ml-4 border-l border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]"
                          role="list"
                        >
                          {group.items.map((room) => {
                            const rowIdx = globalRowIndex++;
                            const isSelected = selectedRoom?.id === room.id;
                            const isOffline = room.status === 'bad';
                            return (
                              <li
                                key={room.id}
                                data-selected={isSelected ? 'true' : 'false'}
                                className={[
                                  'group/room relative transition-colors duration-150',
                                  isSelected
                                    ? 'bg-[var(--accent-soft)]'
                                    : 'hover:bg-[var(--surface-solid-hover)]',
                                ].join(' ')}
                              >
                                {isSelected && (
                                  <span
                                    aria-hidden="true"
                                    className="absolute inset-y-0 left-[-1px] w-[3px] bg-[var(--accent)]"
                                  />
                                )}
                                <RevealItem
                                  index={rowIdx}
                                  className="flex items-center gap-3 pl-3.5 pr-4 sm:pr-5 py-2 min-h-[54px]"
                                >
                                  <div
                                    role="button"
                                    tabIndex={0}
                                    aria-pressed={isSelected}
                                    onClick={() => handleRoomSelect(room.id)}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        handleRoomSelect(room.id);
                                      }
                                    }}
                                    className="flex flex-1 min-w-0 flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-4 text-left cursor-pointer focus-ring rounded-input py-0.5"
                                  >
                                    <div className="flex-1 min-w-0">
                                      <p className="inline-flex items-center gap-1.5 max-w-full text-sm font-medium leading-[1.4] text-[var(--ink-primary)]">
                                        <span className="truncate">{room.name}</span>
                                        <ArrowUpRight
                                          aria-hidden="true"
                                          className="room-row-cue hidden sm:inline-block h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                                        />
                                      </p>
                                      <p className="mt-0.5 text-[11px] text-[var(--ink-muted)] font-mono tabular-nums truncate">
                                        {room.code} · {room.occupancy} người
                                      </p>
                                    </div>

                                    <div className="flex items-center gap-4 font-mono text-xs tabular-nums shrink-0">
                                      <div className="text-right w-[60px]">
                                        <span className="block text-[var(--ink-primary)] font-medium">
                                          {room.tempC.toFixed(1)}°C
                                        </span>
                                        <span className="block text-[11px] text-[var(--ink-muted)]">
                                          {room.humidityPct}% ẩm
                                        </span>
                                      </div>
                                      <div className="text-right w-[94px]">
                                        <span className="block text-[var(--ink-primary)] font-medium">
                                          AQI {room.aqi}
                                        </span>
                                        <span className="block text-[11px] text-[var(--ink-muted)] whitespace-nowrap">
                                          {isOffline
                                            ? 'Mất gói'
                                            : room.powerOn
                                              ? `${room.brightness}% · ${room.kelvin}K`
                                              : 'Đèn tắt'}
                                        </span>
                                      </div>
                                    </div>
                                  </div>

                                  <div className="hidden sm:flex items-center justify-end w-[112px] shrink-0">
                                    <StatusBadge status={room.status} label={room.statusLabel} />
                                  </div>

                                  <Switch
                                    checked={room.powerOn}
                                    disabled={isLocked || isOffline}
                                    ariaLabel={`${room.powerOn ? 'Tắt' : 'Bật'} đèn ${room.name}`}
                                    onChange={() =>
                                      onUpdateRoom(
                                        room.id,
                                        {
                                          powerOn: !room.powerOn,
                                          brightness:
                                            !room.powerOn && room.brightness === 0
                                              ? 60
                                              : room.brightness,
                                        },
                                        `${!room.powerOn ? 'Đã bật' : 'Đã tắt'} đèn ${room.code}`
                                      )
                                    }
                                  />
                                </RevealItem>
                              </li>
                            );
                          })}
                        </ul>
                      </Collapsible>
                    ))}
                  </div>
                )}
              </SurfaceCard>
            </RevealRegion>

            {/* Right 4 Cols: satellite optical inspector enters from-right */}
            <RevealRegion direction="from-right" delayMs={100} className="lg:col-span-4">
              <SurfaceCard
                as="aside"
                id="hieu-chinh"
                ref={inspectorRef as React.RefObject<HTMLElement>}
                aria-label="Hiệu chỉnh không gian đang chọn"
                className="p-4 sm:p-5 scroll-mt-24"
              >
                {selectedRoom ? (
                  <PageTransition transitionKey={selectedRoom.id} className="space-y-3.5">
                    <div className="flex items-start justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                      <div className="min-w-0">
                        <h2 className="text-[15px] font-semibold leading-[1.35] text-[var(--ink-primary)]">
                          {selectedRoom.name}
                        </h2>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-mono tabular-nums text-[var(--ink-muted)]">
                          <CopyableValue
                            variant="token"
                            value={selectedRoom.code}
                            label="mã cảm biến"
                          />
                          <span>
                            {selectedRoom.fixtureCount} đèn · {selectedRoom.lastSynced}
                          </span>
                        </div>
                      </div>
                      <StatusBadge status={selectedRoom.status} label={selectedRoom.statusLabel} />
                    </div>

                    {selectedRoom.status === 'bad' ? (
                      <StatePanel
                        tone="bad"
                        className="!py-6 !px-2"
                        icon={<AlertTriangle className="h-6 w-6" />}
                        title="Cảm biến mất kết nối"
                        description={selectedRoom.note ?? 'Không nhận được gói phản hồi từ node.'}
                        actionLabel="Thử kết nối lại"
                        actionLoading={reconnectingId === selectedRoom.id}
                        onAction={() => handleReconnect(selectedRoom.id)}
                      />
                    ) : (
                      <>
                        {/* Static Optical Light Swatch */}
                        <div className="flex items-center justify-between gap-3 rounded-input border border-[var(--border-hairline)] bg-[var(--surface-solid-subtle)] px-3.5 py-2.5">
                          <div className="flex items-center gap-3 min-w-0">
                            <span
                              aria-hidden="true"
                              className="h-8 w-8 rounded-full border border-[var(--border-strong)] shrink-0"
                              style={{
                                backgroundColor: selectedRoom.powerOn
                                  ? swatchHex
                                  : 'var(--skeleton-base)',
                                opacity: selectedRoom.powerOn
                                  ? Math.max(0.25, selectedRoom.brightness / 100)
                                  : 0.7,
                              }}
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-medium text-[var(--ink-primary)]">
                                {selectedRoom.powerOn ? 'Ánh sáng đang bật' : 'Đang tắt đèn'}
                              </p>
                              <p className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)] inline-flex items-center gap-1">
                                {selectedRoom.powerOn ? (
                                  <>
                                    <OdometerNumber value={`${selectedRoom.brightness}%`} />
                                    <span>·</span>
                                    <OdometerNumber value={`${selectedRoom.kelvin}K`} />
                                    <span>·</span>
                                    <OdometerNumber value={`${estimatedWatts}W`} />
                                  </>
                                ) : (
                                  <span>0W · Sẵn sàng</span>
                                )}
                              </p>
                            </div>
                          </div>
                          <Button
                            variant={selectedRoom.powerOn ? 'primary' : 'secondary'}
                            size="sm"
                            disabled={isLocked}
                            onClick={() =>
                              onUpdateRoom(
                                selectedRoom.id,
                                {
                                  powerOn: !selectedRoom.powerOn,
                                  brightness:
                                    !selectedRoom.powerOn && selectedRoom.brightness === 0
                                      ? 60
                                      : selectedRoom.brightness,
                                },
                                `${!selectedRoom.powerOn ? 'Đã bật' : 'Đã tắt'} đèn ${selectedRoom.code}`
                              )
                            }
                          >
                            {selectedRoom.powerOn ? 'Đang bật' : 'Bật đèn'}
                          </Button>
                        </div>

                        {/* Brightness Slider */}
                        <div className="space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <label
                              htmlFor="room-brightness"
                              className="text-xs font-medium text-[var(--ink-secondary)]"
                            >
                              Cường độ sáng
                            </label>
                            <span className="font-mono text-xs font-semibold tabular-nums text-[var(--ink-primary)]">
                              {selectedRoom.brightness}%
                            </span>
                          </div>
                          <RangeSlider
                            id="room-brightness"
                            min={0}
                            max={100}
                            step={1}
                            disabled={isLocked}
                            value={selectedRoom.brightness}
                            trackBackground={`linear-gradient(90deg, var(--accent) 0%, var(--accent) ${selectedRoom.brightness}%, var(--surface-solid-subtle) ${selectedRoom.brightness}%)`}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              onUpdateRoom(selectedRoom.id, { brightness: val, powerOn: val > 0 });
                            }}
                          />
                        </div>

                        {/* Kelvin Color Temperature Slider */}
                        <div className="space-y-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <label
                              htmlFor="room-kelvin"
                              className="text-xs font-medium text-[var(--ink-secondary)]"
                            >
                              Nhiệt độ màu (Kelvin)
                            </label>
                            <OdometerNumber
                              value={`${selectedRoom.kelvin}K`}
                              className="text-xs font-semibold text-[var(--ink-primary)]"
                            />
                          </div>
                          <RangeSlider
                            id="room-kelvin"
                            min={2700}
                            max={6500}
                            step={100}
                            disabled={isLocked || !selectedRoom.powerOn}
                            value={selectedRoom.kelvin}
                            trackBackground={KELVIN_GRADIENT}
                            onChange={(e) =>
                              onUpdateRoom(selectedRoom.id, { kelvin: Number(e.target.value) })
                            }
                          />
                          <div className="flex justify-between font-mono text-[11px] text-[var(--ink-muted)] tabular-nums">
                            <span>2700K Ấm</span>
                            <span>4600K</span>
                            <span>6500K Lạnh</span>
                          </div>
                        </div>

                        {/* HVAC & Fan */}
                        <div className="pt-3 border-t border-[var(--border-hairline)] space-y-3">
                          <div className="flex items-center justify-between gap-3">
                            <div>
                              <p className="text-xs font-medium text-[var(--ink-secondary)]">
                                Nhiệt độ điều hòa
                              </p>
                              <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums text-[var(--ink-primary)]">
                                {selectedRoom.acTargetC.toFixed(1)}°C
                              </p>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Button
                                variant="secondary"
                                size="icon"
                                aria-label="Giảm nhiệt độ"
                                disabled={isLocked || selectedRoom.acTargetC <= 16}
                                onClick={() =>
                                  onUpdateRoom(selectedRoom.id, {
                                    acTargetC: Math.max(16, selectedRoom.acTargetC - 0.5),
                                  })
                                }
                              >
                                <Minus className="h-4 w-4" aria-hidden="true" />
                              </Button>
                              <Button
                                variant="secondary"
                                size="icon"
                                aria-label="Tăng nhiệt độ"
                                disabled={isLocked || selectedRoom.acTargetC >= 30}
                                onClick={() =>
                                  onUpdateRoom(selectedRoom.id, {
                                    acTargetC: Math.min(30, selectedRoom.acTargetC + 0.5),
                                  })
                                }
                              >
                                <Plus className="h-4 w-4" aria-hidden="true" />
                              </Button>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex items-center gap-1.5 text-xs font-medium text-[var(--ink-secondary)]">
                              <Wind
                                className="h-3.5 w-3.5 text-[var(--ink-muted)]"
                                aria-hidden="true"
                              />
                              <span>Chế độ quạt</span>
                            </div>
                            <SegmentedTabs
                              ariaLabel="Chế độ quạt điều hòa"
                              fullWidth
                              options={FAN_OPTIONS}
                              value={selectedRoom.fanMode}
                              onChange={(fanMode) =>
                                !isLocked && onUpdateRoom(selectedRoom.id, { fanMode })
                              }
                            />
                          </div>
                        </div>

                        {/* Collapsible Contextual Telemetry */}
                        <Collapsible
                          title="Cảm biến & Thông số tức thời"
                          meta={`AQI ${selectedRoom.aqi}`}
                          defaultOpen
                          indent
                          className="pt-2 border-t border-[var(--border-hairline)]"
                          bodyClassName="pt-2 pb-1 grid grid-cols-2 gap-x-4 gap-y-2 font-mono tabular-nums"
                        >
                          <div>
                            <span className="block font-sans text-[11px] text-[var(--ink-muted)]">
                              Nhiệt thực tế
                            </span>
                            <span className="text-sm font-semibold text-[var(--ink-primary)]">
                              {selectedRoom.tempC.toFixed(1)}°C
                            </span>
                          </div>
                          <div>
                            <span className="block font-sans text-[11px] text-[var(--ink-muted)]">
                              Độ ẩm
                            </span>
                            <OdometerNumber
                              value={`${selectedRoom.humidityPct}%`}
                              className="text-sm font-semibold text-[var(--ink-primary)]"
                            />
                          </div>
                          <div>
                            <span className="block font-sans text-[11px] text-[var(--ink-muted)]">
                              Chỉ số AQI
                            </span>
                            <OdometerNumber
                              value={String(selectedRoom.aqi)}
                              className="text-sm font-semibold text-[var(--ink-primary)]"
                            />
                          </div>
                          <div>
                            <span className="block font-sans text-[11px] text-[var(--ink-muted)]">
                              Công suất đèn
                            </span>
                            <OdometerNumber
                              value={`${estimatedWatts}W`}
                              className="text-sm font-semibold text-[var(--ink-primary)]"
                            />
                          </div>
                        </Collapsible>

                        <div className="pt-2.5 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                          <span className="text-xs text-[var(--ink-muted)] truncate">
                            {selectedRoom.note ?? 'Đồng bộ qua LAN'}
                          </span>
                          <Button
                            variant="ghost"
                            size="sm"
                            disabled={isLocked}
                            icon={<RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />}
                            onClick={() => onResetRoom(selectedRoom.id)}
                          >
                            <span>Đặt lại</span>
                          </Button>
                        </div>
                      </>
                    )}
                  </PageTransition>
                ) : null}
              </SurfaceCard>
            </RevealRegion>
          </div>
        )}
      </PageTransition>
    </main>
  );
}
