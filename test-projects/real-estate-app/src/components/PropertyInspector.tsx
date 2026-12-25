import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lock,
  ShieldCheck,
  MapPin,
  Scale,
  Calculator,
  Calendar,
  Phone,
  CheckCircle2,
  Heart,
} from 'lucide-react';
import type { Property } from '../data/properties';
import {
  formatArea,
  formatDistance,
  formatTy,
  formatUnitPrice,
  isValidVnPhone,
} from '../utils/format';
import {
  Button,
  Collapsible,
  Combobox,
  CopyableValue,
  Field,
  Input,
  OverlaySurface,
  PageTransition,
  SegmentedTabs,
  StatePanel,
  StatusBadge,
  Textarea,
  useRetainedValue,
  type ComboboxOption,
} from './ui';
import { saleStatusTone } from './PropertyCard';

export type InspectorTab = 'overview' | 'legal' | 'price' | 'booking';

export interface ViewingBooking {
  id: string;
  propertyId: string;
  propertyCode: string;
  propertyProject: string;
  fullName: string;
  phone: string;
  date: string;
  timeSlot: string;
  method: 'direct' | 'video';
  note: string;
  createdAt: string;
}

export interface PropertyInspectorProps {
  property: Property | null;
  onClose: () => void;
  initialTab?: InspectorTab;
  saved: boolean;
  compared: boolean;
  compareFull: boolean;
  roleLocked: boolean;
  onUnlockRole: () => void;
  onToggleSave: (property: Property) => void;
  onToggleCompare: (property: Property) => void;
  onOpenMortgage: (property: Property) => void;
  existingBooking: ViewingBooking | undefined;
  onCreateBooking: (booking: ViewingBooking) => void;
}

const TIME_SLOTS: ComboboxOption[] = [
  { value: '09:30', label: '09:30 sáng' },
  { value: '11:00', label: '11:00 sáng' },
  { value: '14:30', label: '14:30 chiều' },
  { value: '16:30', label: '16:30 chiều' },
];

function PriceHistoryChart({ property }: { property: Property }) {
  const data = property.priceHistory;
  const [activeIdx, setActiveIdx] = useState(data.length - 1);

  const bounds = useMemo(() => {
    const vals = data.flatMap((d) => [d.pricePerSqm, d.districtAvg]);
    const min = Math.floor((Math.min(...vals) * 0.92) / 5) * 5;
    const max = Math.ceil((Math.max(...vals) * 1.06) / 5) * 5;
    return { min, max: Math.max(max, min + 10) };
  }, [data]);

  const w = 440;
  const h = 180;
  const padL = 44;
  const padR = 16;
  const padT = 14;
  const padB = 28;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  const xOf = (i: number) => padL + (i / Math.max(1, data.length - 1)) * plotW;
  const yOf = (val: number) => padT + ((bounds.max - val) / (bounds.max - bounds.min)) * plotH;

  const propPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(d.pricePerSqm).toFixed(1)}`)
    .join(' ');
  const avgPath = data
    .map((d, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(d.districtAvg).toFixed(1)}`)
    .join(' ');

  const current = data[activeIdx] ?? data[data.length - 1];
  const first = data[0];
  const deltaPct = first ? ((data[data.length - 1].pricePerSqm - first.pricePerSqm) / first.pricePerSqm) * 100 : 0;
  const yTicks = [bounds.min, (bounds.min + bounds.max) / 2, bounds.max];

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2.5 border-b border-hairline">
        <div>
          <span className="text-xs text-ink-muted">Kỳ {current.quarter}</span>
          <p className="text-lg font-bold font-mono text-ink tabular-nums leading-[1.3]">
            {formatUnitPrice(current.pricePerSqm)}
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-ink-muted">TB {property.district}</span>
          <p className="text-sm font-semibold font-mono text-ink-secondary tabular-nums">
            {formatUnitPrice(current.districtAvg)}
          </p>
        </div>
        <StatusBadge
          tone={deltaPct >= 0 ? 'ok' : 'stone'}
          label={`${deltaPct >= 0 ? '+' : ''}${deltaPct.toFixed(1).replace('.', ',')}% / 6 quý`}
        />
      </div>

      <div className="rounded-card border border-hairline bg-canvas p-2.5">
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto block" role="img" aria-label={`Biểu đồ đơn giá 6 quý của ${property.project}`}>
          {yTicks.map((t, idx) => (
            <g key={idx}>
              <line x1={padL} y1={yOf(t)} x2={w - padR} y2={yOf(t)} stroke="#E4E1D8" strokeWidth="1" />
              <text
                x={padL - 8}
                y={yOf(t) + 4}
                textAnchor="end"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
                fill="#635E55"
              >
                {Math.round(t)}
              </text>
            </g>
          ))}
          <path d={avgPath} fill="none" stroke="#635E55" strokeWidth="1.75" strokeDasharray="4 4" />
          <path d={propPath} fill="none" stroke="#1B4332" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
          {data.map((d, i) => {
            const active = i === activeIdx;
            return (
              <g key={d.quarter}>
                {active ? (
                  <line x1={xOf(i)} y1={padT} x2={xOf(i)} y2={h - padB} stroke="#1B4332" strokeOpacity="0.22" strokeWidth="1" />
                ) : null}
                <circle
                  cx={xOf(i)}
                  cy={yOf(d.pricePerSqm)}
                  r={active ? 5.5 : 3.5}
                  fill={active ? '#A85532' : '#1B4332'}
                  stroke="#FFFFFF"
                  strokeWidth="1.5"
                />
                <rect
                  x={xOf(i) - 24}
                  y={padT}
                  width="48"
                  height={plotH + 22}
                  fill="transparent"
                  className="cursor-pointer"
                  onClick={() => setActiveIdx(i)}
                  onMouseEnter={() => setActiveIdx(i)}
                />
                <text
                  x={xOf(i)}
                  y={h - 8}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="JetBrains Mono, monospace"
                  fontWeight={active ? '600' : '400'}
                  fill={active ? '#171614' : '#635E55'}
                >
                  {d.quarter}
                </text>
              </g>
            );
          })}
        </svg>
        <div className="mt-1.5 flex items-center justify-center gap-4 text-[11px] text-ink-secondary">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-forest" aria-hidden="true" />
            Căn này (tr/m²)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t border-dashed border-ink-muted" aria-hidden="true" />
            TB {property.district}
          </span>
        </div>
      </div>

      <Collapsible title="Bảng số liệu theo quý" meta="6 quý" defaultOpen={false}>
        <div className="overflow-x-auto border border-hairline rounded-card">
          <table className="w-full text-sm tabular-nums">
            <thead className="bg-sunken sticky top-0 border-b border-hairline">
              <tr className="text-xs text-ink-secondary">
                <th className="py-2 px-3 text-left font-medium sticky left-0 bg-sunken">Kỳ</th>
                <th className="py-2 px-3 text-right font-medium">Căn này</th>
                <th className="py-2 px-3 text-right font-medium">TB khu vực</th>
                <th className="py-2 px-3 text-right font-medium">Chênh lệch</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline bg-surface">
              {data.map((d, i) => {
                const diff = d.pricePerSqm - d.districtAvg;
                return (
                  <tr
                    key={d.quarter}
                    onClick={() => setActiveIdx(i)}
                    className={i === activeIdx ? 'bg-forest-soft/60 cursor-pointer' : 'hover:bg-canvas cursor-pointer'}
                  >
                    <td className="py-2 px-3 font-mono text-xs text-ink font-medium sticky left-0 bg-inherit">
                      {d.quarter}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-xs text-ink font-semibold">
                      {d.pricePerSqm.toFixed(1).replace('.', ',')}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-xs text-ink-secondary">
                      {d.districtAvg.toFixed(1).replace('.', ',')}
                    </td>
                    <td className="py-2 px-3 text-right font-mono text-xs text-ink-secondary">
                      {diff >= 0 ? '+' : ''}
                      {diff.toFixed(1).replace('.', ',')}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Collapsible>
    </div>
  );
}

export function PropertyInspector({
  property,
  onClose,
  initialTab = 'overview',
  saved,
  compared,
  compareFull,
  roleLocked,
  onUnlockRole,
  onToggleSave,
  onToggleCompare,
  onOpenMortgage,
  existingBooking,
  onCreateBooking,
}: PropertyInspectorProps) {
  const [tab, setTab] = useState<InspectorTab>(initialTab);
  const [slideIdx, setSlideIdx] = useState(0);
  const galleryRef = useRef<HTMLDivElement>(null);

  const todayStr = new Date().toISOString().slice(0, 10);
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [date, setDate] = useState(todayStr);
  const [timeSlot, setTimeSlot] = useState('09:30');
  const [method, setMethod] = useState<'direct' | 'video'>('direct');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const activeProperty = useRetainedValue(property);

  React.useEffect(() => {
    if (property) {
      setTab(initialTab);
      setSlideIdx(0);
      setErrors({});
      if (galleryRef.current) galleryRef.current.scrollLeft = 0;
    }
  }, [property?.id, initialTab]);

  if (!activeProperty) return null;

  const scrollToSlide = (idx: number) => {
    const clamped = (idx + activeProperty.images.length) % activeProperty.images.length;
    setSlideIdx(clamped);
    const el = galleryRef.current;
    if (el) el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
  };

  const handleGalleryScroll = () => {
    const el = galleryRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== slideIdx) setSlideIdx(next);
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (fullName.trim().length < 2) nextErrors.fullName = 'Nhập họ tên tối thiểu 2 ký tự';
    if (!isValidVnPhone(phone)) nextErrors.phone = 'Số điện thoại Việt Nam chưa đúng';
    if (!date || date < todayStr) nextErrors.date = 'Chọn ngày từ hôm nay trở đi';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    window.setTimeout(() => {
      const booking: ViewingBooking = {
        id: `bk-${Date.now()}`,
        propertyId: activeProperty.id,
        propertyCode: activeProperty.code,
        propertyProject: activeProperty.project,
        fullName: fullName.trim(),
        phone: phone.trim(),
        date,
        timeSlot,
        method,
        note: note.trim(),
        createdAt: new Date().toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
      };
      onCreateBooking(booking);
      setSubmitting(false);
      setFullName('');
      setPhone('');
      setNote('');
    }, 380);
  };

  const tabs = [
    { value: 'overview' as InspectorTab, label: 'Tổng quan' },
    { value: 'legal' as InspectorTab, label: 'Pháp lý' },
    { value: 'price' as InspectorTab, label: 'Biểu đồ giá' },
    { value: 'booking' as InspectorTab, label: existingBooking ? 'Đã đặt lịch' : 'Đặt lịch' },
  ];

  return (
    <OverlaySurface
      open={Boolean(property)}
      onClose={onClose}
      placement="modal-center"
      widthClass="sm:max-w-[940px]"
      title={activeProperty.project}
      subtitle={`${activeProperty.code} · ${activeProperty.district}, ${activeProperty.cityLabel}`}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="hidden sm:flex items-center gap-2 h-9 text-xs text-ink-secondary">
            <span>Cố vấn: <strong className="text-ink">{activeProperty.advisor}</strong></span>
            <span className="text-hairline-strong" aria-hidden="true">·</span>
            <CopyableValue
              value={activeProperty.advisorPhone}
              label="SĐT chuyên viên"
              className="font-mono text-xs text-forest"
            />
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <Button
              variant="secondary"
              size="sm"
              disabled={!compared && compareFull}
              onClick={() => onToggleCompare(activeProperty)}
            >
              <Scale className="h-4 w-4" aria-hidden="true" />
              {compared ? 'Đã chọn SS' : 'So sánh'}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => onOpenMortgage(activeProperty)}>
              <Calculator className="h-4 w-4" aria-hidden="true" />
              Tính vay
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1 sm:flex-none min-w-[148px]"
              onClick={() => setTab('booking')}
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {existingBooking ? 'Xem lịch hẹn' : 'Đặt lịch xem nhà'}
            </Button>
          </div>
        </div>
      }
    >
      {/* Centered Wide Architectural 2-Column Layout on Desktop, Stacked Bottom-Sheet on Mobile */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left Media & Identity Column */}
        <div className="lg:col-span-5 space-y-3.5">
          <div className="relative rounded-card overflow-hidden bg-sunken border border-hairline">
            <div
              ref={galleryRef}
              onScroll={handleGalleryScroll}
              className="flex overflow-x-auto snap-x snap-mandatory no-scrollbar"
            >
              {activeProperty.images.map((src, idx) => (
                <div key={src + idx} className="w-full shrink-0 snap-center aspect-[4/3] bg-sunken">
                  <img
                    src={src}
                    alt={activeProperty.imageAlts[idx] ?? activeProperty.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              ))}
            </div>

            <div className="pointer-events-none absolute top-2.5 left-2.5">
              <StatusBadge tone={saleStatusTone(activeProperty.status)} label={activeProperty.statusLabel} />
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(activeProperty)}
              aria-label={saved ? 'Bỏ lưu bất động sản' : 'Lưu bất động sản'}
              aria-pressed={saved}
              className={[
                'absolute top-2 right-2 inline-flex items-center justify-center rounded-full min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] shadow-pin transition-colors',
                saved ? 'bg-surface text-terracotta' : 'bg-surface/90 text-ink hover:bg-surface',
              ].join(' ')}
            >
              <Heart className="h-4 w-4" fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSlide(slideIdx - 1)}
              aria-label="Ảnh trước"
              className="absolute left-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-full bg-surface/90 text-ink min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] shadow-pin hover:bg-surface transition-colors"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSlide(slideIdx + 1)}
              aria-label="Ảnh tiếp theo"
              className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center justify-center rounded-full bg-surface/90 text-ink min-w-[44px] min-h-[44px] sm:min-w-[36px] sm:min-h-[36px] shadow-pin hover:bg-surface transition-colors"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <span className="pointer-events-none absolute bottom-2.5 right-2.5 rounded-[5px] bg-ink/80 px-2 py-0.5 font-mono text-[11px] text-white tabular-nums">
              {slideIdx + 1}/{activeProperty.images.length}
            </span>
          </div>

          {/* Thumbnail selector strip */}
          <div className="grid grid-cols-4 gap-2">
            {activeProperty.images.map((src, idx) => (
              <button
                key={src + idx}
                type="button"
                onClick={() => scrollToSlide(idx)}
                aria-label={`Xem ảnh ${idx + 1}`}
                className={[
                  'aspect-[4/3] rounded-[6px] overflow-hidden border transition-opacity',
                  idx === slideIdx ? 'border-forest ring-1 ring-forest opacity-100' : 'border-hairline opacity-70 hover:opacity-100',
                ].join(' ')}
              >
                <img src={src} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>

          {/* Identity & high-utility copy targets (code, address, advisor phone only) */}
          <div className="space-y-2 pt-1">
            <h3 className="text-base font-semibold text-ink leading-[1.35]">{activeProperty.title}</h3>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-2xl font-bold text-ink tabular-nums tracking-tight leading-[1.2]">
                {formatTy(activeProperty.priceBillion)}
              </span>
              <span className="font-mono text-sm text-ink-secondary tabular-nums">
                {formatUnitPrice(activeProperty.pricePerSqm)}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-secondary">
              <CopyableValue value={activeProperty.code} label="mã tin" className="font-mono text-ink-muted" />
              <span className="text-hairline-strong" aria-hidden="true">·</span>
              <span>{activeProperty.legal}</span>
            </div>
            <div className="flex items-start gap-1.5 text-xs text-ink-secondary min-w-0">
              <MapPin className="h-3.5 w-3.5 text-ink-muted shrink-0 mt-1" aria-hidden="true" />
              <div className="min-w-0 flex-1 pr-1">
                <CopyableValue
                  value={`${activeProperty.address}, ${activeProperty.district}, ${activeProperty.cityLabel}`}
                  label="địa chỉ"
                  className="text-xs text-ink-secondary w-full"
                >
                  <span className="block truncate leading-[1.4]">
                    {activeProperty.address}, {activeProperty.district}, {activeProperty.cityLabel}
                  </span>
                </CopyableValue>
              </div>
            </div>

            {/* Mobile advisor copy row */}
            <div className="sm:hidden pt-2 border-t border-hairline flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-ink">{activeProperty.advisor}</p>
                <p className="text-xs text-ink-muted">{activeProperty.advisorRole}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <CopyableValue
                  value={activeProperty.advisorPhone}
                  label="SĐT chuyên viên"
                  className="font-mono text-xs text-forest px-2 py-2"
                />
                <a
                  href={`tel:${activeProperty.advisorPhone.replace(/\s/g, '')}`}
                  aria-label="Gọi chuyên viên tư vấn"
                  className="inline-flex items-center justify-center rounded-input border border-hairline min-w-[44px] min-h-[44px] text-forest"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Right Interactive Data Column */}
        <div className="lg:col-span-7 space-y-4">
          <SegmentedTabs
            options={tabs}
            value={tab}
            onChange={setTab}
            ariaLabel="Nội dung chi tiết bất động sản"
            size="sm"
            fullWidth
          />

          <PageTransition transitionKey={`${activeProperty.id}-${tab}`}>
            {tab === 'overview' ? (
              <div className="space-y-4">
                <p className="text-sm text-ink-secondary leading-[1.6]">{activeProperty.summary}</p>

                <dl className="grid grid-cols-2 border-t border-l border-hairline rounded-card overflow-hidden">
                  {[
                    { label: 'Diện tích sử dụng', value: formatArea(activeProperty.areaSqm) },
                    {
                      label: activeProperty.landAreaSqm ? 'Diện tích đất' : 'Phòng ngủ / WC',
                      value: activeProperty.landAreaSqm
                        ? formatArea(activeProperty.landAreaSqm)
                        : activeProperty.bedrooms === 0
                          ? `Studio · ${activeProperty.bathrooms} WC`
                          : `${activeProperty.bedrooms} PN · ${activeProperty.bathrooms} WC`,
                    },
                    { label: 'Hướng chính', value: activeProperty.direction },
                    { label: 'Bàn giao', value: activeProperty.handover },
                    { label: 'Loại hình', value: activeProperty.type },
                    { label: 'Vị trí tầng', value: activeProperty.floor ?? 'Thấp tầng' },
                    { label: 'Chủ đầu tư', value: activeProperty.developer },
                    { label: 'Phí quản lý', value: activeProperty.managementFee ?? 'Không áp dụng' },
                  ].map((row) => (
                    <div key={row.label} className="border-r border-b border-hairline bg-canvas/50 px-3 py-2.5">
                      <dt className="text-[11px] text-ink-muted">{row.label}</dt>
                      <dd className="mt-0.5 text-sm font-medium text-ink tabular-nums leading-[1.35]">
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <Collapsible title="Điểm nổi bật" meta={`${activeProperty.highlights.length} ý`} defaultOpen={true}>
                  <ul className="space-y-1.5 text-sm text-ink-secondary">
                    {activeProperty.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-forest shrink-0" aria-hidden="true" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </Collapsible>

                <Collapsible title="Tiện ích vùng xung quanh" meta={`${activeProperty.amenities.length} điểm`} defaultOpen={true}>
                  <ul className="divide-y divide-hairline">
                    {activeProperty.amenities.map((a) => (
                      <li key={a.name} className="py-2 flex items-center justify-between gap-2 text-sm">
                        <div className="min-w-0">
                          <span className="text-ink truncate block">{a.name}</span>
                          <span className="text-xs text-ink-muted">{a.category}</span>
                        </div>
                        <span className="font-mono text-xs text-ink-secondary tabular-nums shrink-0">
                          {formatDistance(a.distanceMeters)}
                        </span>
                      </li>
                    ))}
                  </ul>
                </Collapsible>
              </div>
            ) : null}

            {tab === 'legal' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 pb-3 border-b border-hairline">
                  <div>
                    <p className="text-xs text-ink-muted">Tình trạng pháp lý công khai</p>
                    <p className="text-sm font-semibold text-ink mt-0.5">{activeProperty.legal}</p>
                  </div>
                  <StatusBadge
                    tone={activeProperty.legal.includes('lâu dài') || activeProperty.legal.includes('thổ cư') ? 'ok' : 'stone'}
                    label={activeProperty.legal.includes('lâu dài') || activeProperty.legal.includes('thổ cư') ? 'Đã xác minh' : 'Theo tiến độ'}
                  />
                </div>

                {roleLocked ? (
                  <StatePanel
                    icon={Lock}
                    tone="locked"
                    compact
                    title="Hồ sơ pháp lý nội bộ bị khóa"
                    description="Số phát hành sổ, mã thửa và tình trạng thế chấp chỉ mở cho Chuyên viên pháp lý."
                    actionLabel="Mở khóa quyền Chuyên viên"
                    onAction={onUnlockRole}
                  />
                ) : (
                  <Collapsible title="Hồ sơ pháp lý nội bộ" meta="Đã mở khóa" defaultOpen={true}>
                    <div className="flex items-center gap-2 text-xs font-medium text-forest mb-2.5">
                      <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Đã mở quyền Chuyên viên pháp lý
                    </div>
                    <dl className="divide-y divide-hairline border border-hairline rounded-card bg-canvas/50">
                      <div className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="text-xs text-ink-muted">Mã thửa đất</dt>
                        <dd className="font-mono text-xs text-ink sm:text-right">{activeProperty.dossier.parcelCode}</dd>
                      </div>
                      <div className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="text-xs text-ink-muted">Số phát hành sổ</dt>
                        <dd className="font-mono text-xs text-ink sm:text-right">{activeProperty.dossier.certificateNumber}</dd>
                      </div>
                      <div className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="text-xs text-ink-muted">Tình trạng thế chấp</dt>
                        <dd className="text-sm font-medium text-ink sm:text-right">{activeProperty.dossier.mortgageStatus}</dd>
                      </div>
                      <div className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="text-xs text-ink-muted">Quy hoạch áp dụng</dt>
                        <dd className="text-sm font-medium text-ink sm:text-right">{activeProperty.dossier.planningRef}</dd>
                      </div>
                      <div className="px-3.5 py-2.5 flex flex-col sm:flex-row sm:justify-between gap-1">
                        <dt className="text-xs text-ink-muted">Kiểm định gần nhất</dt>
                        <dd className="font-mono text-xs text-ink sm:text-right tabular-nums">
                          {activeProperty.dossier.lastAuditDate} · {activeProperty.dossier.verifiedBy}
                        </dd>
                      </div>
                    </dl>
                  </Collapsible>
                )}
              </div>
            ) : null}

            {tab === 'price' ? <PriceHistoryChart property={activeProperty} /> : null}

            {tab === 'booking' ? (
              <div className="space-y-4">
                {existingBooking ? (
                  <div className="rounded-card border border-forest-border bg-forest-soft p-4 space-y-2">
                    <div className="flex items-center gap-2 text-forest font-semibold text-sm">
                      <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                      Đã xác nhận lịch hẹn xem nhà
                    </div>
                    <dl className="text-xs text-ink-secondary space-y-1 tabular-nums">
                      <div className="flex justify-between gap-2">
                        <dt>Khách hàng:</dt>
                        <dd className="font-medium text-ink">{existingBooking.fullName}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>Điện thoại:</dt>
                        <dd className="font-mono text-ink">{existingBooking.phone}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>Thời gian:</dt>
                        <dd className="font-mono text-ink">{existingBooking.date} · {existingBooking.timeSlot}</dd>
                      </div>
                      <div className="flex justify-between gap-2">
                        <dt>Hình thức:</dt>
                        <dd className="text-ink">
                          {existingBooking.method === 'direct' ? 'Xem trực tiếp' : 'Gọi video thực tế'}
                        </dd>
                      </div>
                    </dl>
                    <p className="text-xs text-ink-muted pt-1">
                      Cố vấn {activeProperty.advisor} sẽ liên hệ trước 30 phút.
                    </p>
                  </div>
                ) : (
                  <form onSubmit={handleBookingSubmit} noValidate className="space-y-3">
                    <Field label="Họ và tên" htmlFor="bk-name" error={errors.fullName}>
                      <Input
                        id="bk-name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Nguyễn Minh Tuấn"
                        invalid={Boolean(errors.fullName)}
                      />
                    </Field>
                    <Field label="Số điện thoại" htmlFor="bk-phone" hint="Ví dụ: 0908123456" error={errors.phone}>
                      <Input
                        id="bk-phone"
                        type="tel"
                        inputMode="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0908 123 456"
                        invalid={Boolean(errors.phone)}
                      />
                    </Field>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field label="Ngày xem" htmlFor="bk-date" error={errors.date}>
                        <Input
                          id="bk-date"
                          type="date"
                          min={todayStr}
                          value={date}
                          onChange={(e) => setDate(e.target.value)}
                          invalid={Boolean(errors.date)}
                        />
                      </Field>
                      <Field label="Khung giờ" htmlFor="bk-slot">
                        <Combobox
                          id="bk-slot"
                          value={timeSlot}
                          onChange={setTimeSlot}
                          options={TIME_SLOTS}
                          ariaLabel="Chọn khung giờ xem nhà"
                        />
                      </Field>
                    </div>

                    <div>
                      <span className="block text-xs font-medium text-ink-secondary mb-1.5">
                        Hình thức tham quan
                      </span>
                      <SegmentedTabs
                        options={[
                          { value: 'direct', label: 'Xem trực tiếp' },
                          { value: 'video', label: 'Gọi video trực tiếp' },
                        ]}
                        value={method}
                        onChange={setMethod}
                        ariaLabel="Hình thức xem nhà"
                        size="sm"
                        fullWidth
                      />
                    </div>

                    <Field label="Ghi chú riêng" htmlFor="bk-note" hint="Tùy chọn">
                      <Textarea
                        id="bk-note"
                        rows={2}
                        value={note}
                        onChange={(e) => setNote(e.target.value)}
                        placeholder="Cần xem thêm chỗ đậu xe hoặc bản sao sổ hồng..."
                      />
                    </Field>

                    <Button
                      type="submit"
                      variant="primary"
                      loading={submitting}
                      className="w-full min-w-[180px]"
                    >
                      {submitting ? 'Đang ghi nhận lịch hẹn...' : 'Xác nhận đặt lịch xem'}
                    </Button>
                  </form>
                )}
              </div>
            ) : null}
          </PageTransition>
        </div>
      </div>
    </OverlaySurface>
  );
}
