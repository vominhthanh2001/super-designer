import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, ChevronDown, RotateCcw } from 'lucide-react';
import {
  JournalIssue,
  MATERIAL_FILTER_OPTIONS,
  MATERIALS,
  MaterialCategory,
} from '../data/journalData';
import { Button, ButtonActionState } from './ui/Button';
import { Combobox } from './ui/Combobox';
import { RevealItem, RevealRegion } from './ui/RevealRegion';

interface MaterialIndexSectionProps {
  activeIssue: JournalIssue;
}

async function copyCitationQuietly(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '-9999px';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Quiet Read-mode Editorial Material Index & Archival Spec Ledger:
 * - Semantic ARIA role="table" 5-column comparative ledger (zero admin checkboxes, zero CSV import/export, zero traffic-light badges).
 * - Exact toolbar control parity (Combobox + Button both h-11 sm:h-9, items-center).
 * - Inline icon morph on Citation/Bookmark button (Bookmark -> Spinner -> Check -> Bookmark, zero toast spam).
 * - Complete Empty / Zero-Result state with cause + recovery CTA.
 */
export const MaterialIndexSection: React.FC<MaterialIndexSectionProps> = ({
  activeIssue,
}) => {
  const [category, setCategory] = useState<MaterialCategory>('tat-ca');
  const [expandedRowId, setExpandedRowId] = useState<string | null>('vl-01');
  const [bookmarked, setBookmarked] = useState(false);
  const [saveState, setSaveState] = useState<ButtonActionState>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const filteredMaterials =
    category === 'tat-ca'
      ? MATERIALS
      : MATERIALS.filter((item) => item.category === category);

  const handleBookmarkCitation = async () => {
    if (saveState === 'loading') return;
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];

    setSaveState('loading');
    const copied = await copyCitationQuietly(activeIssue.citationText);

    const t1 = window.setTimeout(() => {
      setBookmarked(true);
      setSaveState(copied ? 'success' : 'error');
      const t2 = window.setTimeout(() => {
        setSaveState('idle');
      }, 1250);
      timersRef.current.push(t2);
    }, 320);
    timersRef.current.push(t1);
  };

  return (
    <section
      id="ho-so-vat-lieu"
      aria-labelledby="material-index-heading"
      className="chapter-anchor border-y border-hairline bg-paper-folio"
    >
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-16 sm:py-20 lg:py-24">
        <RevealRegion direction="from-bottom">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-strong">
            <div>
              <p className="folio-label text-laterite font-medium">
                Phụ lục kỹ thuật · {activeIssue.code}
              </p>
              <h2
                id="material-index-heading"
                className="display-chapter mt-3 font-normal text-ink-primary"
              >
                Hồ sơ vật liệu &amp; thông số nhiệt ẩm
              </h2>
            </div>

            {/* Sibling toolbar controls sharing exact h-11 sm:h-9 parity & items-center */}
            <div className="flex flex-wrap items-center gap-2.5">
              <Combobox
                value={category}
                options={MATERIAL_FILTER_OPTIONS}
                onChange={(val) => setCategory(val as MaterialCategory)}
                ariaLabel="Lọc nhóm vật liệu"
                menuAlign="right"
                className="w-full sm:w-[232px]"
              />
              <Button
                variant="secondary"
                actionState={saveState}
                onClick={handleBookmarkCitation}
                icon={
                  <Bookmark
                    className={`h-3.5 w-3.5 ${
                      bookmarked ? 'fill-laterite text-laterite' : 'text-ink-primary'
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                }
                className="w-full sm:w-auto min-w-[164px]"
              >
                {bookmarked ? 'Đã lưu trích dẫn' : 'Lưu trích dẫn'}
              </Button>
            </div>
          </div>
        </RevealRegion>

        {/* Empty / Zero-Result state with clear cause + recovery CTA */}
        {filteredMaterials.length === 0 ? (
          <RevealRegion direction="fade" className="mt-8">
            <div className="border border-hairline bg-paper-mount px-6 py-12 text-center">
              <p className="folio-label text-ink-muted">00 mẫu đối chiếu</p>
              <p className="mt-2 font-serif text-xl text-ink-primary">
                Nhóm gốm nung mặt đứng đang trong giai đoạn đo đạc thực địa
              </p>
              <p className="mx-auto mt-2 max-w-[46ch] text-sm leading-[1.6] text-ink-secondary">
                Hồ sơ thông số nhiệt ẩm cho nhóm vật liệu này dự kiến phát hành ở Số 15 · Mùa Xuân.
              </p>
              <div className="mt-6 flex justify-center">
                <Button
                  variant="primary"
                  onClick={() => setCategory('tat-ca')}
                  icon={<RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} aria-hidden="true" />}
                >
                  Hiển thị tất cả vật liệu
                </Button>
              </div>
            </div>
          </RevealRegion>
        ) : (
          <div
            role="table"
            aria-label="Bảng đối chiếu thông số nhiệt ẩm vật liệu bản địa"
            className="mt-8 border border-hairline bg-paper-mount"
          >
            {/* Desktop 5-column archival header */}
            <div
              role="rowgroup"
              className="hidden md:block border-b border-strong bg-paper-canvas"
            >
              <div
                role="row"
                className="grid grid-cols-12 gap-4 px-5 py-3.5 items-center"
              >
                <div role="columnheader" className="col-span-3 folio-label text-ink-secondary">
                  Vật liệu
                </div>
                <div
                  role="columnheader"
                  className="col-span-2 folio-label text-ink-secondary text-right"
                >
                  Khối lượng riêng
                </div>
                <div
                  role="columnheader"
                  className="col-span-2 folio-label text-ink-secondary text-right"
                >
                  Độ dẫn nhiệt
                </div>
                <div role="columnheader" className="col-span-2 folio-label text-ink-secondary">
                  Nguồn khai thác
                </div>
                <div role="columnheader" className="col-span-3 folio-label text-ink-secondary">
                  Ứng dụng điển hình
                </div>
              </div>
            </div>

            {/* Rows */}
            <div role="rowgroup" className="divide-y divide-hairline">
              {filteredMaterials.map((item, idx) => {
                const isExpanded = expandedRowId === item.id;
                return (
                  <RevealItem key={`${category}-${item.id}`} index={idx} direction="from-bottom">
                    <div role="row" className="group">
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedRowId((prev) => (prev === item.id ? null : item.id))
                        }
                        aria-expanded={isExpanded}
                        className="w-full text-left px-4 sm:px-5 py-4 hover:bg-paper-canvas/70 transition-colors duration-150"
                      >
                        {/* Desktop grid layout */}
                        <div className="hidden md:grid grid-cols-12 gap-4 items-baseline">
                          <div role="cell" className="col-span-3 pr-2">
                            <div className="flex items-baseline gap-2">
                              <span className="tabular-mono text-[11px] font-medium text-laterite">
                                {item.code}
                              </span>
                              <span className="font-medium text-sm leading-[1.45] text-ink-primary">
                                {item.name}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs leading-[1.45] text-ink-secondary">
                              {item.subtitle}
                            </p>
                          </div>

                          <div
                            role="cell"
                            className="col-span-2 text-right tabular-mono text-sm leading-[1.45] text-ink-primary"
                          >
                            {item.density}
                          </div>

                          <div
                            role="cell"
                            className="col-span-2 text-right tabular-mono text-sm leading-[1.45] text-ink-primary"
                          >
                            {item.conductivity}
                          </div>

                          <div
                            role="cell"
                            className="col-span-2 text-sm leading-[1.45] text-ink-secondary"
                          >
                            {item.origin}
                          </div>

                          <div
                            role="cell"
                            className="col-span-3 flex items-start justify-between gap-3 text-sm leading-[1.48] text-ink-secondary"
                          >
                            <span>{item.application}</span>
                            <ChevronDown
                              className={`h-4 w-4 mt-0.5 shrink-0 text-ink-muted transition-transform duration-200 ${
                                isExpanded ? 'rotate-180 text-laterite' : 'rotate-0'
                              }`}
                              strokeWidth={1.45}
                              aria-hidden="true"
                            />
                          </div>
                        </div>

                        {/* Mobile stacked archival card layout (0 horizontal overflow) */}
                        <div className="md:hidden space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="tabular-mono text-[11px] font-medium text-laterite">
                                {item.code}
                              </span>
                              <h3 className="text-base font-medium leading-[1.4] text-ink-primary">
                                {item.name}
                              </h3>
                              <p className="text-xs leading-[1.45] text-ink-secondary">
                                {item.subtitle}
                              </p>
                            </div>
                            <ChevronDown
                              className={`h-4 w-4 mt-1 shrink-0 text-ink-muted transition-transform duration-200 ${
                                isExpanded ? 'rotate-180 text-laterite' : 'rotate-0'
                              }`}
                              strokeWidth={1.45}
                              aria-hidden="true"
                            />
                          </div>

                          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-hairline pt-2.5 text-xs">
                            <div>
                              <dt className="text-ink-muted">Khối lượng riêng</dt>
                              <dd className="mt-0.5 tabular-mono text-sm text-ink-primary">
                                {item.density}
                              </dd>
                            </div>
                            <div className="text-right">
                              <dt className="text-ink-muted">Độ dẫn nhiệt</dt>
                              <dd className="mt-0.5 tabular-mono text-sm text-ink-primary">
                                {item.conductivity}
                              </dd>
                            </div>
                            <div className="col-span-2 pt-1">
                              <dt className="text-ink-muted">Nguồn khai thác</dt>
                              <dd className="mt-0.5 text-sm text-ink-primary">{item.origin}</dd>
                            </div>
                            <div className="col-span-2">
                              <dt className="text-ink-muted">Ứng dụng điển hình</dt>
                              <dd className="mt-0.5 text-sm text-ink-secondary">
                                {item.application}
                              </dd>
                            </div>
                          </dl>
                        </div>
                      </button>

                      {/* Smooth CSS Grid inline archival note (structural left indentation) */}
                      <div
                        className="collapsible-grid"
                        data-open={isExpanded ? 'true' : 'false'}
                      >
                        <div className="overflow-hidden">
                          <div className="px-4 sm:px-5 pb-5 pt-1">
                            <div className="ml-2 pl-4 border-l-2 border-hairline grid grid-cols-1 md:grid-cols-12 gap-4 text-xs sm:text-sm leading-[1.6]">
                              <div className="md:col-span-6">
                                <p className="folio-label text-ink-muted">Đặc tính nhiệt ẩm</p>
                                <p className="mt-1 text-ink-primary">{item.archivalNote}</p>
                              </div>
                              <div className="md:col-span-4">
                                <p className="folio-label text-ink-muted">Lão hóa bề mặt</p>
                                <p className="mt-1 text-ink-secondary">
                                  {item.weatheringBehavior}
                                </p>
                              </div>
                              <div className="md:col-span-2 md:text-right">
                                <p className="folio-label text-ink-muted">Mẫu lưu</p>
                                <p className="mt-1 tabular-mono text-xs text-ink-secondary">
                                  {item.fieldSample}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </RevealItem>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
