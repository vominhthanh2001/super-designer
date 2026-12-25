import React from 'react';
import { JournalIssue } from '../data/journalData';
import { BrandLogo } from './ui/BrandLogo';
import { CopyableValue } from './ui/CopyableValue';

interface ColophonFooterProps {
  activeIssue: JournalIssue;
}

/**
 * Archival colophon & citation footer.
 * Strictly houses the ONLY 3 CopyableValue targets across the entire journal:
 * 1. ISSN code
 * 2. Editorial email
 * 3. Academic citation string
 */
export const ColophonFooter: React.FC<ColophonFooterProps> = ({ activeIssue }) => {
  return (
    <footer className="bg-paper-canvas">
      <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-10 pt-14 safe-bottom-pad">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-12 border-b border-hairline">
          <div className="lg:col-span-5">
            <BrandLogo editionLabel={activeIssue.code} />
            <p className="mt-4 max-w-[44ch] text-sm leading-[1.65] text-ink-secondary">
              Ấn phẩm nghiên cứu kiến trúc và vật liệu bản địa phát hành bốn kỳ mỗi năm tại Hà Nội.
              Toàn bộ bản vẽ mặt cắt và thông số giữ nhiệt được đo đạc trực tiếp tại công trình thực tế.
            </p>
            <p className="mt-4 tabular-mono text-xs text-ink-muted">
              Xuất bản: Quý IV · 2025 · In trên giấy mỹ thuật không tráng phủ
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <p className="folio-label text-ink-muted">Mã định danh ấn phẩm</p>
                <div className="mt-1.5">
                  <CopyableValue value="ISSN 2815-419X" label="mã ISSN" mono />
                </div>
              </div>
              <div>
                <p className="folio-label text-ink-muted">Thư tín tòa soạn</p>
                <div className="mt-1.5">
                  <CopyableValue value="toasoan@dangviet.vn" label="email tòa soạn" mono />
                </div>
              </div>
            </div>

            <div>
              <p className="folio-label text-ink-muted">Trích dẫn bài viết</p>
              <div className="mt-1.5 border-l border-hairline pl-3.5">
                <CopyableValue
                  value={activeIssue.citationText}
                  label="trích dẫn bài viết"
                  mono={false}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-ink-secondary">
          <span>© 2025 Tạp Chí Dáng Việt · Bản quyền bài viết và bản ảnh thuộc tòa soạn.</span>
          <a
            href="#top"
            className="inline-flex min-h-[44px] sm:min-h-[32px] items-center font-medium text-ink-primary hover:text-laterite transition-colors duration-150"
          >
            Trở về đầu trang ↑
          </a>
        </div>
      </div>
    </footer>
  );
};
