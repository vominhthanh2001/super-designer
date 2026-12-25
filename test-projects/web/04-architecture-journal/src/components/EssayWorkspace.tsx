import React, { useState } from 'react';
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
  RammedEarthSectionSvg,
} from './ArchitecturalDrawings';
import { Collapsible } from './ui/Collapsible';
import { InteractiveMediaCard } from './ui/InteractiveMediaCard';
import { RevealRegion } from './ui/RevealRegion';

interface EssayWorkspaceProps {
  fontScale: FontScaleMode;
  activeSectionId: string;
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
    className={`mx-0.5 inline-flex items-center justify-center rounded-[3px] px-1.5 py-0.5 align-baseline tabular-mono text-xs font-medium leading-[1.45] transition-colors duration-150 ${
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
        className="ml-2 pl-4 border-l-2 border-laterite bg-paper-mount py-3 pr-4 text-sm leading-[1.6]"
      >
        <div className="flex items-baseline gap-2">
          <span className="tabular-mono text-xs font-medium text-laterite">
            {footnote.anchorLabel}
          </span>
          <span className="font-medium text-ink-primary">{footnote.heading}</span>
        </div>
        <p className="mt-1 font-medium text-ink-primary">{footnote.plainSummary}</p>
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
  activeSectionId,
  onInspectPlate,
}) => {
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

  const activeIndex = Math.max(
    1,
    CHAPTER_NAV.findIndex((item) => item.id === activeSectionId) + 1
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 py-14 sm:py-20 lg:py-24">
      {/* Mobile collapsible chapter index */}
      <div className="mb-10 border-y border-hairline lg:hidden">
        <Collapsible
          triggerLabel="Mục lục chuyên đề"
          triggerMeta={`${String(activeIndex).padStart(2, '0')} / 05`}
          indent
        >
          <nav aria-label="Mục lục chương (di động)" className="space-y-1">
            {CHAPTER_NAV.map((item) => {
              const active = item.id === activeSectionId;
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
          <div className="flex items-baseline justify-between border-b border-hairline pb-3">
            <span className="folio-label text-ink-muted">Mục lục</span>
            <span className="tabular-mono text-xs text-ink-secondary">
              {String(activeIndex).padStart(2, '0')} / 05
            </span>
          </div>

          <nav aria-label="Mục lục tiểu luận" className="mt-4 space-y-1">
            {CHAPTER_NAV.map((item) => {
              const active = item.id === activeSectionId;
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
            <p className="folio-label text-ink-muted">Hồ sơ đi kèm</p>
            <p className="mt-2 text-xs leading-[1.6] text-ink-secondary">
              03 mặt cắt giải thích gió nắng, 03 bản ảnh hiện trường và bảng so sánh giữ mát 4 vật liệu bản địa.
            </p>
          </div>
        </aside>

        {/* Center Essay Column (6 cols, strict 65ch measure, quiet Read mount) */}
        <article className="lg:col-span-6 min-w-0 space-y-20 sm:space-y-24">
          {/* CHAPTER 1 */}
          <section id="chuong-1" className="chapter-anchor">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-hairline pb-3">
                <span className="folio-label text-laterite font-medium">Chương I</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Sơn Tây · Tường đá ong 420 mm
                </span>
              </div>
              <h2 className="display-chapter mt-5 font-normal text-ink-primary">
                Đá ong Sơn Tây và trí nhớ nhiệt ẩm
              </h2>
              <p className="mt-3 text-sm leading-[1.58] text-ink-secondary">
                Chậm nhiệt hơn 10 giờ — giữa trưa nắng gắt xứ Đoài, gian phòng sau tường đá ong vẫn dịu mát hơn ngoài sân chừng 3,2°C.
              </p>
            </div>

            <div className={`editorial-prose mt-7 text-ink-primary ${proseSizeClass}`}>
              <p>
                Ở vùng đồi bán sơn địa xứ Đoài, những vỉa đá ong nằm sâu dưới lớp đất mặt không chỉ
                là vật liệu dựng tường mà là một lớp vỏ điều hòa khí hậu tự nhiên đã tồn tại qua
                hàng trăm mùa mưa nắng. Khi mới xẻ khỏi mỏ, khối đá mềm vừa đủ để người thợ gọt
                cạnh bằng mai sắt; tiếp xúc với không khí ngoài trời, lượng ô-xít sắt tự nhiên kết
                tủa làm bề mặt đanh lại, chuyển sang sắc nâu gỉ trầm ổn dưới bầu trời mùa đông
                nhiều mây.
              </p>
              <p>
                Cấu trúc lỗ rỗng mao dẫn với khối lượng riêng khoảng{' '}
                <span className="tabular-mono text-[0.92em]">1.850 kg/m³</span> giúp bức tường đá
                ong dày hơn bốn tấc giữ nhịp nhiệt chậm rãi như một bánh đà tự nhiên
                <InlineFootnoteTrigger
                  footnote={FOOTNOTES[0]}
                  active={Boolean(openFootnotes['1'])}
                  onToggle={toggleFootnote}
                />
                . Suốt những buổi trưa tháng năm oi bức, sức nóng bị giữ lại dần trong thân đá
                thay vì truyền thẳng vào phòng ở; đến đêm, gió mát đi ngang mặt hồ sân trong và hành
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
                ong hiện lên rõ từng rãnh vữa thụt mà vẫn giữ nguyên độ tĩnh lặng cho mắt nhìn.
              </p>
            </div>

            {/* Expandable interactive architectural cross-section #1 */}
            <div className="mt-8 border-y border-hairline">
              <Collapsible
                triggerLabel="Mặt cắt gió mát & giữ nhiệt nhà sân trong đá ong"
                triggerMeta="Hình vẽ 01 · Tỉ lệ 1:75"
                indent
              >
                <CourtyardThermalSectionSvg />
              </Collapsible>
            </div>
          </section>

          {/* CHAPTER 2 */}
          <section id="chuong-2" className="chapter-anchor">
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-hairline pb-3">
                <span className="folio-label text-laterite font-medium">Chương II</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Hòa Lạc · Khe mái 680 mm trên bê tông mộc
                </span>
              </div>
              <h2 className="display-chapter mt-5 font-normal text-ink-primary">
                Ánh sáng khe mái trong bê tông trần
              </h2>
              <p className="mt-3 text-sm leading-[1.58] text-ink-secondary">
                Không mở cửa sổ lớn gây chói mắt — chỉ một khe mái hẹp dẫn vệt nắng mùa đông trượt êm dọc vách in vân gỗ thông.
              </p>
            </div>

            {/* Asymmetric embedded editorial spread pairing concrete portrait plate + opening essay */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
              <div className={`md:col-span-6 editorial-prose text-ink-primary ${proseSizeClass}`}>
                <p>
                  Nếu đá ong hấp thu thời tiết bằng độ rỗng tự nhiên của đất đá, thì bê tông đổ tại
                  chỗ trong phòng trưng bày Hòa Lạc lại bộc lộ tính trung thực qua dấu vết của khuôn
                  gỗ. Từng tấm ván thông bào nhám rộng{' '}
                  <span className="tabular-mono text-[0.92em]">115 mm</span> để lại thớ gỗ nằm ngang
                  cùng nhịp lỗ ty giằng chia đều thẳng tắp
                  <InlineFootnoteTrigger
                    footnote={FOOTNOTES[1]}
                    active={Boolean(openFootnotes['2'])}
                    onToggle={toggleFootnote}
                  />
                  .
                </p>
                <p>
                  Thay vì mở cửa sổ lớn trên mặt đứng dễ gây lóa và làm nóng phòng trưng bày,
                  kiến trúc sư rạch một khe sáng thiên đỉnh rộng đúng{' '}
                  <span className="tabular-mono text-[0.92em]">680 mm</span> sát mép vách chịu lực.
                  Ánh nắng mùa đông đổ xuống theo góc nghiêng hai mươi tám độ, quét chậm từ đỉnh
                  trần cao hơn sáu mét xuống nền đá bazan tối màu như một thước đo thời gian yên
                  lặng.
                </p>
              </div>

              <RevealRegion direction="curtain" className="md:col-span-6">
                <InteractiveMediaCard
                  src={plateConcrete.src}
                  alt={plateConcrete.alt}
                  aspect={plateConcrete.aspect}
                  plateNumber={plateConcrete.number}
                  title={plateConcrete.title}
                  sensoryCue={plateConcrete.sensoryCue}
                  locationShort="Hòa Lạc"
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
                li ti của thớ gỗ in hằn giữ ánh sáng ở ngưỡng dịu mắt, cho thấy vật liệu xây dựng
                hiện đại vẫn đạt tới sự trầm tĩnh của kiến trúc bản địa khi tỷ lệ khe mở được tiết
                chế chừng mực.
              </p>
            </div>

            {/* Expandable interactive structural cross-section SVG #2 (open by default) */}
            <div className="mt-8 border-y border-hairline">
              <Collapsible
                triggerLabel="Mặt cắt khe sáng bê tông theo giờ trong ngày"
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
            <div>
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 border-b border-hairline pb-3">
                <span className="folio-label text-laterite font-medium">Chương III</span>
                <span className="tabular-mono text-xs text-ink-muted">
                  Phó Bảng · Tường trình đất nện 500 mm
                </span>
              </div>
              <h2 className="display-chapter mt-5 font-normal text-ink-primary">
                Tường trình đất nện vùng cao
              </h2>
              <p className="mt-3 text-sm leading-[1.58] text-ink-secondary">
                Đêm đông cao nguyên hạ dưới 5°C, nhưng khối đất đầm tay nửa mét giảm chênh lạnh tới 7,4°C và giữ nhà khô thoáng.
              </p>
            </div>

            {/* Mirrored asymmetric spread: portrait plate left, prose right */}
            <div className="mt-8 grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
              <RevealRegion direction="curtain" className="md:col-span-6">
                <InteractiveMediaCard
                  src={plateRammedEarth.src}
                  alt={plateRammedEarth.alt}
                  aspect={plateRammedEarth.aspect}
                  plateNumber={plateRammedEarth.number}
                  title={plateRammedEarth.title}
                  sensoryCue={plateRammedEarth.sensoryCue}
                  locationShort="Phó Bảng"
                  onInspect={() => onInspectPlate(plateRammedEarth)}
                />
              </RevealRegion>

              <div className={`md:col-span-6 editorial-prose text-ink-primary ${proseSizeClass}`}>
                <p>
                  Lên tới cao nguyên đá Đồng Văn, nơi nhiệt độ đêm đông thường hạ xuống dưới năm độ
                  C, đất đào ngay tại nền nhà trở thành lớp áo bảo vệ bền bỉ nhất. Người thợ dựng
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

            {/* Expandable architectural cross-section SVG #3 */}
            <div className="mt-8 border-y border-hairline">
              <Collapsible
                triggerLabel="Mặt cắt tường đất nện 500 mm, móng đá & mái đua"
                triggerMeta="Hình vẽ 03 · Tỉ lệ 1:50"
                indent
              >
                <RammedEarthSectionSvg />
              </Collapsible>
            </div>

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
          <div className="border-b border-hairline pb-3">
            <span className="folio-label text-ink-muted">Ghi chú đo thực địa</span>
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
                  <p className="mt-1.5 text-xs font-medium leading-[1.55] text-ink-primary">
                    {note.plainSummary}
                  </p>
                  <p className="mt-1 text-xs leading-[1.58] text-ink-secondary">
                    {note.body}
                  </p>
                  <p className="mt-1.5 tabular-mono text-[11px] leading-[1.45] text-ink-muted">
                    {note.sourceRef}
                  </p>
                </div>
              );
            })}
          </div>
        </aside>
      </div>
    </div>
  );
};
