import React, { useEffect, useRef, useState } from 'react';
import { Minus, Plus, RotateCcw, ArrowRight, Compass, Layers } from 'lucide-react';
import { CITY_META, type CityId, type Property } from '../data/properties';
import { formatArea, formatTyShort, formatUnitPrice } from '../utils/format';
import { Button, SegmentedTabs, StatusBadge } from './ui';
import { saleStatusTone } from './PropertyCard';

export type MapScope = 'all' | CityId;

export interface SpatialMapProps {
  properties: Property[];
  allCityCounts: Record<CityId, { count: number; avgPricePerSqm: number }>;
  scope: MapScope;
  onScopeChange: (scope: MapScope) => void;
  highlightedId: string | null;
  selectedId: string | null;
  onHoverPin: (id: string | null) => void;
  onSelectPin: (property: Property) => void;
  onInspect: (property: Property) => void;
}

const SCOPE_OPTIONS: Array<{ value: MapScope; label: string }> = [
  { value: 'all', label: 'Toàn quốc' },
  { value: 'hcm', label: 'TP.HCM' },
  { value: 'hn', label: 'Hà Nội' },
  { value: 'dn', label: 'Đà Nẵng' },
];

function CityCartographySvg({ city }: { city: CityId }) {
  if (city === 'hcm') {
    return (
      <svg viewBox="0 0 1000 640" className="h-full w-full block overflow-visible" aria-hidden="true">
        {/* Land base with generous bleed so tall viewports never letterbox */}
        <rect x="-400" y="-400" width="1800" height="1440" fill="#F2F0E9" />
        {/* Urban grid subtle blocks */}
        <g fill="#EAE6DC">
          <rect x="110" y="90" width="140" height="80" rx="6" />
          <rect x="270" y="95" width="160" height="90" rx="6" />
          <rect x="120" y="210" width="180" height="140" rx="6" />
          <rect x="210" y="420" width="170" height="130" rx="6" />
          <rect x="650" y="95" width="210" height="140" rx="6" />
          <rect x="740" y="340" width="180" height="170" rx="6" />
        </g>
        {/* Parks */}
        <g fill="#DCE6D8">
          <path d="M510 175 C540 165, 585 185, 595 225 C565 240, 520 230, 510 175 Z" />
          <path d="M620 400 C690 385, 745 415, 735 480 C680 490, 625 465, 620 400 Z" />
          <rect x="330" y="138" width="64" height="44" rx="14" />
          <rect x="445" y="495" width="90" height="36" rx="12" />
          <ellipse cx="775" cy="145" rx="52" ry="30" />
        </g>
        {/* Saigon River winding S-curve */}
        <path
          d="M525 -20 C515 70, 560 110, 620 120 C720 135, 845 75, 920 165 C985 245, 910 340, 810 330 C715 320, 665 245, 575 240 C485 235, 455 315, 480 405 C505 495, 610 565, 660 660"
          fill="none"
          stroke="#CFE0DE"
          strokeWidth="54"
          strokeLinecap="round"
        />
        {/* Kenh Te branch */}
        <path
          d="M492 435 C415 445, 315 425, 195 455 C120 475, 50 465, -20 472"
          fill="none"
          stroke="#CFE0DE"
          strokeWidth="16"
        />
        {/* River center soft line */}
        <path
          d="M525 -20 C515 70, 560 110, 620 120 C720 135, 845 75, 920 165 C985 245, 910 340, 810 330 C715 320, 665 245, 575 240 C485 235, 455 315, 480 405 C505 495, 610 565, 660 660"
          fill="none"
          stroke="#BCD2D0"
          strokeWidth="2"
          strokeDasharray="10 12"
        />
        {/* Major road casing + fill */}
        <g fill="none" stroke="#E0DCD2" strokeWidth="10" strokeLinecap="round">
          <path d="M90 250 L450 280 L545 315 L940 430" />
          <path d="M235 80 L410 390 L460 610" />
          <path d="M625 140 L760 220 L845 270" />
          <path d="M200 500 L540 505" />
          <path d="M350 215 L520 205" />
        </g>
        <g fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round">
          <path d="M90 250 L450 280 L545 315 L940 430" />
          <path d="M235 80 L410 390 L460 610" />
          <path d="M625 140 L760 220 L845 270" />
          <path d="M200 500 L540 505" />
          <path d="M350 215 L520 205" />
        </g>
        {/* Bridges */}
        <g stroke="#B5ADA0" strokeWidth="6" strokeLinecap="round">
          <line x1="452" y1="278" x2="508" y2="270" />
          <line x1="466" y1="358" x2="516" y2="352" />
          <line x1="740" y1="296" x2="775" y2="342" />
        </g>
        {/* District labels */}
        <g fontFamily="Be Vietnam Pro, sans-serif" fontWeight="600" letterSpacing="0.09em" fill="#635E55" fontSize="12">
          <text x="275" y="198">QUẬN 1</text>
          <text x="530" y="346">THỦ THIÊM</text>
          <text x="705" y="128">THẢO ĐIỀN</text>
          <text x="345" y="576">PHÚ MỸ HƯNG</text>
        </g>
        <text x="820" y="218" fontFamily="Be Vietnam Pro, sans-serif" fontStyle="italic" fontSize="11" fill="#4B6E6B">
          Sông Sài Gòn
        </text>
        <text x="458" y="255" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#635E55">
          Cầu Ba Son
        </text>
      </svg>
    );
  }

  if (city === 'hn') {
    return (
      <svg viewBox="0 0 1000 640" className="h-full w-full block overflow-visible" aria-hidden="true">
        <rect x="-400" y="-400" width="1800" height="1440" fill="#F2F0E9" />
        {/* Urban fabric */}
        <g fill="#EAE6DC">
          <rect x="120" y="260" width="160" height="190" rx="6" />
          <rect x="310" y="420" width="240" height="145" rx="6" />
          <rect x="590" y="400" width="170" height="140" rx="6" />
          <rect x="160" y="75" width="190" height="90" rx="6" />
        </g>
        {/* Parks */}
        <g fill="#DCE6D8">
          <ellipse cx="305" cy="495" rx="52" ry="34" />
          <ellipse cx="520" cy="390" rx="46" ry="26" />
          <path d="M510 110 C560 95, 625 110, 645 160 C600 175, 520 165, 510 110 Z" />
          <rect x="200" y="102" width="110" height="58" rx="18" />
        </g>
        {/* Red River to the East */}
        <path
          d="M720 -30 C770 110, 845 165, 865 290 C885 415, 820 510, 910 670"
          fill="none"
          stroke="#CFE0DE"
          strokeWidth="84"
        />
        {/* West Lake (Ho Tay) organic shape */}
        <path
          d="M368 188 C415 115, 520 96, 595 142 C668 188, 695 268, 646 332 C595 398, 495 392, 430 345 C375 305, 330 245, 368 188 Z"
          fill="#CFE0DE"
          stroke="#B9CECC"
          strokeWidth="2"
        />
        {/* Truc Bach & Ngoc Khanh smaller lakes */}
        <ellipse cx="640" cy="368" rx="34" ry="22" fill="#CFE0DE" />
        <ellipse cx="362" cy="492" rx="22" ry="16" fill="#CFE0DE" />
        {/* Quang An peninsula intrusion */}
        <path
          d="M525 160 C575 152, 625 182, 620 228 C582 252, 522 232, 525 160 Z"
          fill="#EFECE4"
          stroke="#DCE6D8"
          strokeWidth="3"
        />
        {/* Major Boulevards */}
        <g fill="none" stroke="#E0DCD2" strokeWidth="10" strokeLinecap="round">
          <path d="M120 150 L440 80 L760 110" />
          <path d="M290 120 L345 360 L375 595" />
          <path d="M250 455 L640 430 L820 420" />
          <path d="M470 365 L525 460 L540 580" />
        </g>
        <g fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round">
          <path d="M120 150 L440 80 L760 110" />
          <path d="M290 120 L345 360 L375 595" />
          <path d="M250 455 L640 430 L820 420" />
          <path d="M470 365 L525 460 L540 580" />
        </g>
        <g fontFamily="Be Vietnam Pro, sans-serif" fontWeight="600" letterSpacing="0.09em" fill="#635E55" fontSize="12">
          <text x="206" y="122">CIPUTRA</text>
          <text x="536" y="205">QUẢNG AN</text>
          <text x="415" y="518">BA ĐÌNH</text>
          <text x="372" y="178">TÂY HỒ</text>
        </g>
        <text x="448" y="286" fontFamily="Be Vietnam Pro, sans-serif" fontStyle="italic" fontSize="13" fill="#4B6E6B">
          Hồ Tây
        </text>
        <text x="845" y="265" fontFamily="Be Vietnam Pro, sans-serif" fontStyle="italic" fontSize="11" fill="#4B6E6B">
          Sông Hồng
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 1000 640" className="h-full w-full block overflow-visible" aria-hidden="true">
      {/* Sea / Bay East & North with bleed */}
      <rect x="-400" y="-400" width="1800" height="1440" fill="#CFE0DE" />
      {/* Mainland West with bleed */}
      <path
        d="M-400 -400 L385 -400 L395 160 L535 190 L570 330 L640 520 L690 1040 L-400 1040 Z"
        fill="#F2F0E9"
      />
      {/* Son Tra Peninsula */}
      <path
        d="M525 182 C545 88, 695 45, 815 95 C900 132, 912 205, 820 228 C725 250, 620 218, 525 182 Z"
        fill="#DCE6D8"
        stroke="#C5D5C0"
        strokeWidth="2"
      />
      {/* East coast sand edge */}
      <path
        d="M545 208 L638 520 L656 645"
        fill="none"
        stroke="#EFE4CE"
        strokeWidth="14"
      />
      {/* Urban blocks */}
      <g fill="#EAE6DC">
        <rect x="130" y="210" width="180" height="190" rx="6" />
        <rect x="425" y="275" width="125" height="220" rx="6" />
        <rect x="160" y="450" width="185" height="120" rx="6" />
      </g>
      {/* Han River */}
      <path
        d="M398 -20 C408 110, 415 210, 396 320 C376 435, 365 540, 352 660"
        fill="none"
        stroke="#CFE0DE"
        strokeWidth="44"
      />
      {/* Major roads */}
      <g fill="none" stroke="#E0DCD2" strokeWidth="10" strokeLinecap="round">
        <path d="M90 365 L590 375" />
        <path d="M90 255 L540 245" />
        <path d="M555 212 L620 580" />
        <path d="M465 210 L445 585" />
      </g>
      <g fill="none" stroke="#FFFFFF" strokeWidth="5.5" strokeLinecap="round">
        <path d="M90 365 L590 375" />
        <path d="M90 255 L540 245" />
        <path d="M555 212 L620 580" />
        <path d="M465 210 L445 585" />
      </g>
      {/* Bridges */}
      <g stroke="#B5ADA0" strokeWidth="6" strokeLinecap="round">
        <line x1="364" y1="370" x2="420" y2="371" />
        <line x1="375" y1="250" x2="428" y2="249" />
      </g>
      <g fontFamily="Be Vietnam Pro, sans-serif" fontWeight="600" letterSpacing="0.09em" fill="#635E55" fontSize="12">
        <text x="635" y="148">BÁN ĐẢO SƠN TRÀ</text>
        <text x="155" y="315">HẢI CHÂU</text>
        <text x="480" y="495">AN THƯỢNG</text>
      </g>
      <text x="720" y="405" fontFamily="Be Vietnam Pro, sans-serif" fontStyle="italic" fontSize="13" fill="#4B6E6B">
        Biển Mỹ Khê
      </text>
      <text x="358" y="305" fontFamily="Be Vietnam Pro, sans-serif" fontStyle="italic" fontSize="11" fill="#4B6E6B">
        Sông Hàn
      </text>
      <text x="348" y="396" fontFamily="JetBrains Mono, monospace" fontSize="10" fill="#635E55">
        Cầu Rồng
      </text>
    </svg>
  );
}

function NationalMapSvg() {
  return (
    <svg viewBox="0 0 1000 640" className="h-full w-full block overflow-visible" aria-hidden="true">
      <rect x="-400" y="-400" width="1800" height="1440" fill="#D4E4E2" />
      {/* Subtle western landmass bleed */}
      <path d="M-400 -400 L422 -400 L398 110 L446 218 L496 292 L530 374 L484 445 L430 502 L408 588 L420 1040 L-400 1040 Z" fill="#EAE7E0" />
      {/* Smooth S-curve stylized Vietnam vector silhouette */}
      <path
        d="M422 72 C455 56, 512 60, 542 96 C558 118, 535 152, 502 162 C486 168, 498 198, 520 228 C550 264, 598 292, 618 332 C634 366, 632 414, 608 456 C586 492, 545 508, 512 528 C488 544, 476 574, 456 574 C442 574, 434 552, 442 526 C448 504, 474 494, 492 470 C512 444, 546 420, 550 384 C554 348, 524 316, 490 282 C456 248, 432 212, 414 172 C398 136, 392 92, 422 72 Z"
        fill="#F4F2EB"
        stroke="#B3AEA2"
        strokeWidth="2"
      />
      {/* Phu Quoc subtle dot */}
      <ellipse cx="422" cy="524" rx="8" ry="12" fill="#F4F2EB" stroke="#B3AEA2" strokeWidth="1.5" />
      {/* Connecting air/rail corridor */}
      <path
        d="M474 134 C548 188, 592 250, 604 316 C614 384, 560 456, 502 504"
        fill="none"
        stroke="#1B4332"
        strokeOpacity="0.30"
        strokeWidth="2"
        strokeDasharray="6 6"
      />
      <text x="720" y="346" fontFamily="Be Vietnam Pro, sans-serif" fontStyle="italic" fontSize="14" fill="#4B6E6B">
        Biển Đông
      </text>
      <text x="418" y="200" fontFamily="Be Vietnam Pro, sans-serif" fontWeight="600" fontSize="11" letterSpacing="0.14em" fill="#635E55">
        VIỆT NAM
      </text>
    </svg>
  );
}

export function SpatialMap({
  properties,
  allCityCounts,
  scope,
  onScopeChange,
  highlightedId,
  selectedId,
  onHoverPin,
  onSelectPin,
  onInspect,
}: SpatialMapProps) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragRef = useRef<{ startX: number; startY: number; origX: number; origY: number } | null>(null);
  const [dragging, setDragging] = useState(false);

  // Reset pan/zoom when switching scope
  useEffect(() => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }, [scope]);

  const selectedProperty = properties.find((p) => p.id === selectedId) ?? null;

  const clampPan = (x: number, y: number, z: number) => {
    const limitX = (z - 1) * 260;
    const limitY = (z - 1) * 180;
    return {
      x: Math.max(-limitX, Math.min(limitX, x)),
      y: Math.max(-limitY, Math.min(limitY, y)),
    };
  };

  const applyZoom = (next: number) => {
    const clamped = Math.max(1, Math.min(2.2, Number(next.toFixed(2))));
    setZoom(clamped);
    setPan((prev) => clampPan(prev.x, prev.y, clamped));
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    if (zoom <= 1) return;
    dragRef.current = { startX: e.clientX, startY: e.clientY, origX: pan.x, origY: pan.y };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan(clampPan(dragRef.current.origX + dx, dragRef.current.origY + dy, zoom));
  };

  const onPointerUp = () => {
    dragRef.current = null;
    setDragging(false);
  };

  const activeScopePins = scope === 'all' ? [] : properties.filter((p) => p.city === scope);

  return (
    <section
      aria-label="Bản đồ phân bố bất động sản"
      className={[
        'relative flex flex-col h-full min-h-[420px] rounded-card border border-hairline overflow-hidden',
        scope === 'dn' || scope === 'all' ? 'bg-[#CFE0DE]' : 'bg-[#F2F0E9]',
      ].join(' ')}
    >
      {/* Top solid overlay bar (no blur stacking) */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 bg-surface border-b border-hairline shrink-0 z-20">
        <SegmentedTabs
          options={SCOPE_OPTIONS}
          value={scope}
          onChange={onScopeChange}
          ariaLabel="Chọn khu vực bản đồ"
          size="sm"
        />
        <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-mono text-ink-muted tabular-nums">
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          {scope === 'all'
            ? `${properties.length} BĐS · 3 đô thị`
            : `${CITY_META[scope].centerLabel} · ${activeScopePins.length} căn`}
        </span>
      </div>

      {/* Interactive map stage */}
      <div
        className={[
          'relative flex-1 overflow-hidden select-none touch-pan-y',
          zoom > 1 ? (dragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-default',
        ].join(' ')}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="relative h-full w-full origin-center transition-transform duration-200 ease-out"
          style={{
            transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
          }}
        >
          {scope === 'all' ? <NationalMapSvg /> : <CityCartographySvg city={scope} />}

          {/* National 3-city interactive clusters */}
          {scope === 'all'
            ? (Object.keys(CITY_META) as CityId[]).map((cityId) => {
                const meta = CITY_META[cityId];
                const stats = allCityCounts[cityId];
                return (
                  <button
                    key={cityId}
                    type="button"
                    onClick={() => onScopeChange(cityId)}
                    style={{
                      left: `${(meta.nationalX / 1000) * 100}%`,
                      top: `${(meta.nationalY / 640) * 100}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 z-10 inline-flex items-center gap-2 rounded-full bg-surface border border-ink/20 px-3 min-h-[44px] sm:min-h-[36px] text-xs font-semibold text-ink shadow-pin transition-transform duration-150 hover:scale-[1.04] hover:border-forest hover:bg-forest hover:text-white touch-manipulation whitespace-nowrap"
                  >
                    <span className="h-2 w-2 rounded-full bg-terracotta shrink-0" aria-hidden="true" />
                    <span>{meta.shortName}</span>
                    <span className="font-mono text-[11px] tabular-nums opacity-85">
                      {stats.count} căn · {Math.round(stats.avgPricePerSqm)} tr/m²
                    </span>
                  </button>
                );
              })
            : activeScopePins.map((prop) => {
                const isActive = prop.id === highlightedId || prop.id === selectedId;
                const isSold = prop.status === 'sold';
                const isFeatured = prop.status === 'featured';

                const pillStyle = isActive
                  ? isFeatured
                    ? 'bg-terracotta text-white border-terracotta z-30 scale-[1.08]'
                    : 'bg-forest text-white border-forest z-30 scale-[1.08]'
                  : isSold
                    ? 'bg-sunken text-ink-secondary border-hairline-strong z-10'
                    : isFeatured
                      ? 'bg-surface text-terracotta-ink border-terracotta/50 hover:bg-terracotta hover:text-white hover:border-terracotta z-20'
                      : 'bg-surface text-ink border-hairline-strong hover:bg-ink hover:text-white hover:border-ink z-10';

                return (
                  <button
                    key={prop.id}
                    type="button"
                    data-pin-id={prop.id}
                    aria-label={`${prop.project} — ${formatTyShort(prop.priceBillion)} — ${prop.statusLabel}`}
                    aria-pressed={selectedId === prop.id}
                    onMouseEnter={() => onHoverPin(prop.id)}
                    onMouseLeave={() => onHoverPin(null)}
                    onFocus={() => onHoverPin(prop.id)}
                    onBlur={() => onHoverPin(null)}
                    onClick={() => onSelectPin(prop)}
                    style={{
                      left: `${(prop.mapX / 1000) * 100}%`,
                      top: `${(prop.mapY / 640) * 100}%`,
                    }}
                    className={[
                      'absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-2.5 py-1 min-h-[32px] text-[11px] sm:text-xs leading-[1.35] font-semibold font-mono tabular-nums shadow-pin whitespace-nowrap',
                      'transition-transform duration-150 touch-manipulation',
                      pillStyle,
                    ].join(' ')}
                  >
                    {isSold ? 'Đã bán' : formatTyShort(prop.priceBillion)}
                  </button>
                );
              })}
        </div>

        {/* Zoom controls (solid crisp surface, no backdrop-blur) */}
        {scope !== 'all' ? (
          <div className="absolute top-3 right-3 z-20 flex flex-col gap-1.5">
            <Button
              size="icon"
              variant="secondary"
              onClick={() => applyZoom(zoom + 0.35)}
              disabled={zoom >= 2.2}
              aria-label="Phóng to bản đồ"
              className="shadow-pin"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button
              size="icon"
              variant="secondary"
              onClick={() => applyZoom(zoom - 0.35)}
              disabled={zoom <= 1}
              aria-label="Thu nhỏ bản đồ"
              className="shadow-pin"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </Button>
            {zoom > 1 ? (
              <Button
                size="icon"
                variant="secondary"
                onClick={() => {
                  setZoom(1);
                  setPan({ x: 0, y: 0 });
                }}
                aria-label="Đặt lại góc nhìn bản đồ"
                className="shadow-pin"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              </Button>
            ) : null}
          </div>
        ) : null}

        {/* Scale & Legend (top-left on mobile, bottom-right on desktop clear of floating compare bar) */}
        <div className="pointer-events-none absolute top-3 left-3 lg:top-auto lg:left-auto lg:right-3 lg:bottom-3 z-20 flex items-center gap-2.5 sm:gap-3 rounded-[8px] bg-surface/95 border border-hairline px-2.5 py-1.5 text-[11px] text-ink-secondary shadow-pin">
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-terracotta" aria-hidden="true" />
            Nổi bật
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-forest" aria-hidden="true" />
            Đang chọn
          </span>
          <span className="inline-flex items-center gap-1">
            <Compass className="h-3 w-3 text-ink-muted" aria-hidden="true" />
            {scope === 'all' ? 'Bắc' : CITY_META[scope].scaleLabel}
          </span>
        </div>

        {/* Selected property preview popover anchored near pin on desktop, bottom bar on mobile */}
        {selectedProperty && scope !== 'all' ? (
          <div
            style={{
              ['--pin-left' as string]: `${Math.max(18, Math.min(54, (selectedProperty.mapX / 1000) * 100 - 15))}%`,
              ['--pin-top' as string]: `${selectedProperty.mapY > 360 ? Math.max(14, (selectedProperty.mapY / 640) * 100 - 24) : Math.min(72, (selectedProperty.mapY / 640) * 100 + 6)}%`,
            }}
            className="absolute bottom-[68px] lg:bottom-auto lg:top-[var(--pin-top)] lg:left-[var(--pin-left)] right-3 left-3 lg:right-auto lg:w-[300px] z-30 rounded-card bg-surface border border-hairline shadow-popover overflow-hidden flex anim-popover-in"
          >
            <img
              src={selectedProperty.images[0]}
              alt={selectedProperty.imageAlts[0] ?? selectedProperty.title}
              className="w-24 h-24 object-cover shrink-0 bg-sunken"
            />
            <div className="flex-1 min-w-0 p-2.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono text-sm font-bold text-ink tabular-nums leading-[1.3]">
                    {formatTyShort(selectedProperty.priceBillion)}
                  </span>
                  <StatusBadge
                    tone={saleStatusTone(selectedProperty.status)}
                    label={selectedProperty.statusLabel}
                    dot={false}
                    className="text-[11px] px-2 py-0.5 leading-[1.35]"
                  />
                </div>
                <p className="mt-0.5 text-xs font-medium text-ink truncate">
                  {selectedProperty.project}
                </p>
                <p className="text-[11px] text-ink-muted tabular-nums truncate">
                  {selectedProperty.code} · {formatArea(selectedProperty.areaSqm)} · {formatUnitPrice(selectedProperty.pricePerSqm)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onInspect(selectedProperty)}
                className="inline-flex items-center gap-1 min-h-[44px] sm:min-h-[28px] text-xs font-semibold text-forest hover:underline self-start"
              >
                Xem hồ sơ
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
