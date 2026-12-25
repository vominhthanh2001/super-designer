import React, { useEffect, useState } from 'react';
import {
  ArchivalPlate,
  CHAPTER_NAV,
  FOOTNOTES,
  FontScaleMode,
  FootnoteEntry,
  PLATES,
} from '../data/journalData';
import {
  ConcreteSkylightSectionSvg,
  CourtyardThermalSectionSvg,
} from './ArchitecturalDrawings';
import { Collapsible } from './ui/Collapsible';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealRegion } from './ui/RevealRegion';

interface EssayWorkspaceProps {
  fontScale: FontScaleMode;
  onInspectPlate: (plate: ArchivalPlate) => void;
}

interface InlineFootnoteProps {
  footnote: FootnoteEntry;
  active: boolean;
  onToggle: (id: FootnoteEntry['id']) => void;
}

const InlineFootnoteTrigger: React.FC<InlineFootnoteProps> = ({
  footnote,
  active,
  onToggle,
}) => (
  <button
    type="button"
    onClick={() => onToggle(footnote.id)}
    aria-expanded={active}
    aria-label={`Chú thích ${footnote.id}: ${footnote.heading}`}
    className={`mx-0.5 inline-flex items-center justify-center rounded-[3px] px-1.5 py-0.5 align-baseline tabular-mono text-xs font-medium leading-[1.4] transition-colors duration-150 ${
      active
        ? 'bg-laterite text-paper-mount'
        : 'bg-paper-folio text-laterite hover:bg-laterite-soft'
    }`}
  >
    {footnote.anchorLabel}
  </button>
);

const InlineFootnotePanel: React.FC<{ footnote: FootnoteEntry; open: boolean }> = ({
  footnote,
  open,
}) => (
  <div className="collapsible-grid my-4" data-open={open ? 'true' : 'false'}>
    <div className="overflow-hidden">
      <aside
        aria-label={`Nội dung chú thích ${footnote.id}`}
        className="ml-2 pl-4 border-l-2 border-laterite bg-paper-mount/85 py-3 pr-4 text-sm leading-[1.6]"
      >
        <div className="flex items-baseline gap-2">
          <span className="tabular-mono text-xs font-medium text-laterite">
            {footnote.anchorLabel}
          </span>
          <span className="font-medium text-ink-primary">{footnote.heading}</span>
        </div>
        <p className="mt-1.5 text-ink-secondary">{footnote.body}</p>
        <p className="mt-2 tabular-mono text-[11px] text-ink-muted">
          {footnote.sourceRef}
        </p>
      </aside>
    </div>
  </div>
);

export const EssayWorkspace: React.FC<EssayWorkspaceProps> = ({
  fontScale,
  onInspectPlate,
}) => {
  const [activeChapterId, setActiveChapterId] = useState<string>('chuong-1');
  const [openFootnotes, setOpenFootnotes] = useState<Record<string, boolean>>({
    '1': false,
    '2': false,
    '3': false,
  });

  const plateConcrete = PLATES[1];
  const plateRammedEarth = PLATES[2];
  const proseSizeClass =
    fontScale === 'rong' ? 'text-[17px] sm:text-[18px]' : 'text-[16px]';

  const toggleFootnote = (id: FootnoteEntry['id']) => {
    setOpenFootnotes((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Scroll-spy for sticky chapter index (quiet, zero idle loops)
  useEffect(() => {
    const ids = CHAPTER_NAV.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    if (elements.length === 0 || typeof IntersectionObserver === 'undefined') return;

    const visibleMap = new Map<string, IntersectionObserverEntry>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visibleMap.set(entry.target.id, entry);
        }
        const intersecting = ids.filter((id) => visibleMap.get(id)?.isIntersecting);
        if (intersecting.length > 0) {
          setActiveChapterId(intersecting[0]);
        }
      },
      { rootMargin: '-18% 0px -62% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const activeIndex = Math.max(
    1,
    CHAPTER_NAV.findIndex((item) => item.id === activeChapterId) + 1
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
      {/* Mobile collapsible chapter index */}
      <div className="mb-10 border-y border-hairline lg:hidden">
        <Collapsible
          triggerLabel="Mục lục chuyên đề"
          triggerMeta={`${String(activeIndex).padStart(2, '0')} / 04`}
          indent
        >
          <nav aria-label="Mục lục chương (di động)" className="space-y-1">
            {CHAPTER_NAV.map((item) => {
              const active = item.id === activeChapterId;
              return (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  className={`flex min-h-[44px] items-baseline gap-3 py-2 text-sm leading-[1.45] transition-colors duration-150 ${
                    active
                      ? 'font-medium text-laterite'
                      : 'text-ink-secondary hover:text-ink-primary'
                  }`}
                >
                  <span className="tabular-mono text-xs text-ink-muted">
                    {item.ordinal}
                  </span>
                  <span>{item.title}</span>
                </a>
              );
            })}
          </nav>
        </Collapsible>
      </div>

      {/* Swiss 12-column editorial workspace: 3 sticky TOC | 6 essay (65ch) | 3 marginalia */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 xl:gap-12 items-start">
        {/* Left Sticky Chapter Index (3 cols) */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-[84px] lg:self-start">
          <RevealRegion direction="from-left">
            <div className="flex items-baseline justify-between border-b border-hairline pb-3">
              <span className="folio-label text-ink-muted">Mục lục</span>
              <span className="tabular-mono text-xs text-ink-secondary">
                {String(activeIndex).padStart(2, '0')} / 04
              </span>
            </div>

            <nav aria-label="Mục lục tiểu luận" className="mt-4 space-y-1">
              {CHAPTER_NAV.map((item) => {
                const active = item.id === activeChapterId;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    aria-current={active ? 'location' : undefined}
                    className={`group flex items-baseline gap-3 border-l-2 py-2 pl-3.5 text-sm leading-[1.45] transition-colors duration-150 ${
                      active
                        ? 'border-laterite font-medium text-ink-primary'
                        : 'border-transparent text-ink-secondary hover:border-strong hover:text-ink-primary'
                    }`}
                  >
                    <span
                      className={`tabular-mono text-[11px] ${
                        active ? 'text-laterite' : 'text-ink-muted'
                      }`}
                    >
                      {item.ordinal}
                    </span>
                    <span>{item.shortTitle}</span>
                  </a>
                );
              })}
            </nav>

            <div className="mt-10 border-t border-hairline pt-4">
              <p className="folio-label text-ink-muted">Hồ sơ đính kèm</p>
              <p className="mt-2 text-xs leading-[1.58] text-ink-secondary">
                03 bản ảnh khảo sát, 02 mặt cắt kiến trúc và 04 thông số vật liệu đo thực địa.
              </p>
            </div>
          </RevealRegion>
        </aside>

        {/* Center Essay Column (6 cols, strict 65ch measure) */}
        <article className="lg:col-span-6 min-w-0 space-y-20 sm:space-y-24">
          {/* CHAPTER 1 */}
          <section id="chuong-1" className="chapter-anchor">
            <RevealRegion direction="from-bottom">
              <div className="flex items-baseline gap-3 border-b border-hairline pb-3">
                <span className="folio-label text-laterite font-medium">Chương I</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Sơn Tây · 420 mm Laterite
                </span>
              </div>
              <h2 className="display-chapter mt-5 font-normal text-ink-primary">
                Đá ong Sơn Tây và trí nhớ nhiệt ẩm
              </h2>
            </RevealRegion>

            <div className={`editorial-prose mt-7 text-ink-primary ${proseSizeClass}`}>
              <p>
                Ở vùng đồi bán sơn địa xứ Đoài, những vỉa đá ong nằm sâu dưới lớp đất mặt không chỉ
                là vật liệu dựng tường mà là một thiết bị điều hòa khí hậu thụ động đã tồn tại qua
                hàng trăm mùa mưa nắng. Khi mới xẻ khỏi mỏ, khối đá mềm vừa đủ để người thợ gọt
                cạnh bằng mai sắt; tiếp xúc với ô-xy ngoài trời, hàm lượng ô-xít sắt tự nhiên kết
                tủa làm bề mặt đanh lại, chuyển sang sắc nâu gỉ trầm ổn trước bầu trời mùa đông
                nhiều mây.
              </p>
              <p>
                Cấu trúc xốp mao dẫn với khối lượng riêng khoảng{' '}
                <span className="tabular-mono text-[0.92em]">1.850 kg/m³</span> giúp bức tường đá
                ong dày bốn mươi phân hoạt động như một bánh đà nhiệt ẩm
                <InlineFootnoteTrigger
                  footnote={FOOTNOTES[0]}
                  active={Boolean(openFootnotes['1'])}
                  onToggle={toggleFootnote}
                />
                . Suốt những buổi trưa tháng năm oi bức, nhiệt lượng tích trữ chậm rãi trong thân đá
                thay vì xuyên thẳng vào phòng ở; đến đêm, gió mát đi ngang mặt hồ sân trong và hành
                lang hiên gỗ lim mới kéo dần lượng nhiệt ấy ra khỏi khối tường.
              </p>

              <InlineFootnotePanel
                footnote={FOOTNOTES[0]}
                open={Boolean(openFootnotes['1'])}
              />

              <p>
                Chính khoảng đệm mái hiên sâu gần hai mét với hệ cửa lam gỗ lim tái sinh là lớp lọc
                sáng thứ hai. Ánh sáng đi vào nhà không bao giờ đập thẳng xuống nền đá mà trượt qua
                từng khe gỗ dọc, phản xạ nhẹ từ mặt nước tĩnh trước sân, khiến sắc nâu thô của đá
                ong hiện lên đủ rõ rãnh vữa thụt mà vẫn giữ nguyên độ tĩnh lặng cho thị giác.
              </p>
            </div>

            {/* Expandable architectural cross-section #1 */}
            <div className="mt-8 border-y border-hairline">
              <Collapsible
                triggerLabel="Mặt cắt vi khí hậu nhà sân trong đá ong"
                triggerMeta="Hình vẽ 01 · Tỉ lệ 1:75"
                indent
              >
                <CourtyardThermalSectionSvg />
              </Collapsible>
            </div>
          </section>

          {/* CHAPTER 2 */}
          <section id="chuong-2" className="chapter-anchor">
            <RevealRegion direction="from-bottom">
              <div className="flex items-baseline gap-3 border-b border-hairline pb-3">
                <span className="folio-label text-laterite font-medium">Chương II</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Hòa Lạc · Ván khuôn gỗ thông
                </span>
              </div>
              <h2 className="display-chapter mt-5 font-normal text-ink-primary">
                Ánh sáng khe mái trong bê tông trần
              </h2>
            </RevealRegion>

            {/* Asymmetric 5:7 embedded editorial spread pairing concrete portrait plate + opening essay */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
              <div className={`md:col-span-6 editorial-prose text-ink-primary ${proseSizeClass}`}>
                <p>
                  Nếu đá ong hấp thu thời tiết bằng độ rỗng tự nhiên của đất đá, thì bê tông đổ tại
                  chỗ trong phòng trưng bày Hòa Lạc lại bộc lộ tính trung thực qua dấu vết của khuôn
                  gỗ. Từng tấm ván thông bào nhám rộng{' '}
                  <span className="tabular-mono text-[0.92em]">115 mm</span> để lại thớ gỗ nằm ngang
                  cùng nhịp lỗ ty giằng chia đều theo mô-đun kết cấu
                  <InlineFootnoteTrigger
                    footnote={FOOTNOTES[1]}
                    active={Boolean(openFootnotes['2'])}
                    onToggle={toggleFootnote}
                  />
                  .
                </p>
                <p>
                  Thay vì mở cửa sổ lớn trên mặt đứng gây chói gắt và làm nhiễu bề mặt trưng bày,
                  kiến trúc sư rạch một khe sáng thiên đỉnh rộng đúng{' '}
                  <span className="tabular-mono text-[0.92em]">680 mm</span> sát mép vách chịu lực.
                  Ánh nắng mùa đông đổ xuống theo góc nghiêng hai mươi tám độ, quét chậm từ đỉnh
                  trần cao hơn sáu mét xuống nền đá bazan tối màu như một thước đo thời gian yên
                  lặng.
                </p>
              </div>

              <RevealRegion
                direction="from-right"
                className="md:col-span-6"
              >
                <InteractiveMediaCard
                  src={plateConcrete.src}
                  alt={plateConcrete.alt}
                  aspect={plateConcrete.aspect}
                  plateNumber={plateConcrete.number}
                  title={plateConcrete.title}
                  subtitle={plateConcrete.subtitle}
                  coordinates={plateConcrete.coordinates}
                  onInspect={() => onInspectPlate(plateConcrete)}
                />
              </RevealRegion>
            </div>

            <InlineFootnotePanel
              footnote={FOOTNOTES[1]}
              open={Boolean(openFootnotes['2'])}
            />

            <div className={`editorial-prose mt-6 text-ink-primary ${proseSizeClass}`}>
              <p>
                Vào những ngày trời âm u đặc trưng của miền Bắc, dải sáng từ khe mái không còn biên
                cắt sắc nét mà hòa tan thành lớp chuyển sắc mịn trên vách bê tông xám ấm. Độ nhám
                vi mô của thớ gỗ in hằn giữ lại ánh sáng khuếch tán ở ngưỡng dịu mắt, chứng minh
                rằng vật liệu công nghiệp hoàn toàn có thể đạt tới sự trầm tĩnh của kiến trúc bản
                địa khi tỷ lệ khe mở được kiểm soát nghiêm ngặt.
              </p>
            </div>

            {/* Expandable structural cross-section SVG #2 (explicitly required in Chapter 2) */}
            <div className="mt-8 border-y border-hairline">
              <Collapsible
                triggerLabel="Mặt cắt kết cấu khe sáng bê tông trần"
                triggerMeta="Hình vẽ 02 · Tỉ lệ 1:50"
                defaultOpen
                indent
              >
                <ConcreteSkylightSectionSvg />
              </Collapsible>
            </div>
          </section>

          {/* CHAPTER 3 */}
          <section id="chuong-3" className="chapter-anchor">
            <RevealRegion direction="from-bottom">
              <div className="flex items-baseline gap-3 border-b border-hairline pb-3">
                <span className="folio-label text-laterite font-medium">Chương III</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Phó Bảng · Tường trình 500 mm
                </span>
              </div>
              <h2 className="display-chapter mt-5 font-normal text-ink-primary">
                Tường trình đất nện vùng cao
              </h2>
            </RevealRegion>

            {/* Mirrored asymmetric spread: portrait plate left, prose right */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
              <RevealRegion
                direction="from-left"
                className="md:col-span-6"
              >
                <InteractiveMediaCard
                  src={plateRammedEarth.src}
                  alt={plateRammedEarth.alt}
                  aspect={plateRammedEarth.aspect}
                  plateNumber={plateRammedEarth.number}
                  title={plateRammedEarth.title}
                  subtitle={plateRammedEarth.subtitle}
                  coordinates={plateRammedEarth.coordinates}
                  onInspect={() => onInspectPlate(plateRammedEarth)}
                />
              </RevealRegion>

              <div className={`md:col-span-6 editorial-prose text-ink-primary ${proseSizeClass}`}>
                <p>
                  Lên tới cao nguyên đá Đồng Văn, nơi nhiệt độ đêm đông thường hạ xuống dưới năm độ
                  C, đất đào ngay tại nền nhà trở thành lớp vỏ bảo vệ bền bỉ nhất. Người thợ dựng
                  khuôn gỗ rời, đổ từng lớp đất ẩm pha sỏi phong hóa cao{' '}
                  <span className="tabular-mono text-[0.92em]">120 mm</span> rồi nện chặt bằng chày
                  gỗ cho tới khi mặt đất vang tiếng đanh gọn
                  <InlineFootnoteTrigger
                    footnote={FOOTNOTES[2]}
                    active={Boolean(openFootnotes['3'])}
                    onToggle={toggleFootnote}
                  />
                  .
                </p>
                <p>
                  Sau khi tháo khuôn, từng vệt đất son, cát vàng và sét xám xếp chồng lên nhau như
                  một lát cắt địa chất trung thực. Trên khối tường dày nửa mét ấy, ô cửa sổ khung gỗ
                  dầu tối màu được đặt thụt sâu hai trăm bốn mươi mi-li-mét, vừa chắn mưa tạt vừa
                  tạo nên đường khung bóng đổ gọn gàng quanh khoảng trời sương mù bên ngoài.
                </p>
              </div>
            </div>

            <InlineFootnotePanel
              footnote={FOOTNOTES[2]}
              open={Boolean(openFootnotes['3'])}
            />

            <blockquote className="mt-10 border-l-2 border-laterite pl-5 py-1">
              <p className="font-serif text-xl sm:text-[1.35rem] italic leading-[1.48] text-ink-primary">
                “Vật liệu bản địa không đứng yên như lớp áo trang trí; nó ghi nhớ nhiệt độ ban ngày,
                độ ẩm mùa gió và góc nắng từng giờ để trả lại sự cân bằng cho người sống bên trong.”
              </p>
              <footer className="mt-3 folio-label text-ink-secondary">
                Trích biên bản tọa đàm Dáng Việt · Hà Nội, Tháng 12/2025
              </footer>
            </blockquote>
          </section>
        </article>

        {/* Right Swiss Marginalia Rail (3 cols, desktop only) */}
        <aside className="hidden lg:block lg:col-span-3 lg:sticky lg:top-[84px] lg:self-start">
          <RevealRegion direction="from-right">
            <div className="border-b border-hairline pb-3">
              <span className="folio-label text-ink-muted">Chú thích bên lề</span>
            </div>

            <div className="mt-4 divide-y divide-hairline">
              {FOOTNOTES.map((note) => {
                const isActive = Boolean(openFootnotes[note.id]);
                return (
                  <div
                    key={note.id}
                    className={`py-3.5 transition-colors duration-150 ${
                      isActive ? 'pl-3 border-l-2 border-laterite -ml-px' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => toggleFootnote(note.id)}
                      aria-expanded={isActive}
                      className="flex w-full items-baseline gap-2 text-left group"
                    >
                      <span className="tabular-mono text-xs font-medium text-laterite shrink-0">
                        {note.anchorLabel}
                      </span>
                      <span className="text-xs font-medium leading-[1.5] text-ink-primary group-hover:text-laterite transition-colors duration-150">
                        {note.heading}
                      </span>
                    </button>
                    <p className="mt-1.5 text-xs leading-[1.58] text-ink-secondary">
                      {note.body}
                    </p>
                    <p className="mt-1.5 tabular-mono text-[11px] leading-[1.45] text-ink-muted">
                      {note.sourceRef}
                    </p>
                  </div>
                );
              })}
            </div>
          </RevealRegion>
        </aside>
      </div>
    </div>
  );
};
