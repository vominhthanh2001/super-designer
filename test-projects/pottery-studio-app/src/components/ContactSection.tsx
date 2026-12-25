import { MapPin, Clock, Phone, Mail } from 'lucide-react';
import { STUDIO_CONTACT } from '../data/studioData';
import { BrandLogo } from './ui/BrandLogo';
import { CopyableValue } from './ui/CopyableValue';
import { RevealRegion } from './ui/RevealRegion';

function isStudioOpenNow(): { open: boolean; label: string } {
  const now = new Date();
  const day = now.getDay(); // 0 Sun .. 6 Sat
  const mins = now.getHours() * 60 + now.getMinutes();
  const isWeekend = day === 0 || day === 6;
  const openMin = isWeekend ? 8 * 60 + 30 : 9 * 60;
  const closeMin = isWeekend ? 19 * 60 : 18 * 60;
  if (mins >= openMin && mins < closeMin) {
    return { open: true, label: 'Đang mở cửa hôm nay' };
  }
  return { open: false, label: `Mở cửa lại lúc ${isWeekend ? '08:30' : '09:00'}` };
}

export function ContactSection() {
  const status = isStudioOpenNow();

  return (
    <footer id="lien-he" className="bg-[#241D18] text-canvas">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <RevealRegion direction="from-left" className="lg:col-span-4 space-y-5">
            <BrandLogo inverted />
            <p className="max-w-[40ch] text-sm leading-[1.68] text-canvas/80">
              Tiệm gốm thủ công và xưởng trải nghiệm nặn gốm nhỏ giữa triền thông Đà Lạt. Bạn cứ
              ghé uống tách trà ấm, xem thợ mở lò dù chưa chọn mua gì.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full border border-canvas/20 bg-canvas/10 px-3 py-1 text-xs font-medium leading-[1.45] text-canvas">
              <span
                className={`h-2 w-2 rounded-full ${status.open ? 'bg-[#E38C6B]' : 'bg-[#B8AA9C]'}`}
                aria-hidden="true"
              />
              <span>{status.label}</span>
            </div>
          </RevealRegion>

          <RevealRegion direction="from-bottom" delayMs={60} className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-lg font-medium text-canvas flex items-center gap-2">
              <Clock className="w-4 h-4 text-[#E38C6B]" aria-hidden="true" />
              Giờ mở cửa
            </h2>
            <dl className="divide-y divide-canvas/15 border-t border-b border-canvas/15 text-sm">
              {STUDIO_CONTACT.hours.map((row) => (
                <div key={row.days} className="py-3 flex items-start justify-between gap-4">
                  <div>
                    <dt className="font-medium text-canvas">{row.days}</dt>
                    <dd className="text-xs text-canvas/65 mt-0.5">{row.note}</dd>
                  </div>
                  <dd className="font-mono text-xs sm:text-sm text-canvas/90 tabular-nums shrink-0 text-right">
                    {row.time}
                  </dd>
                </div>
              ))}
            </dl>
          </RevealRegion>

          <RevealRegion direction="from-right" delayMs={100} className="lg:col-span-4 space-y-4">
            <h2 className="font-display text-lg font-medium text-canvas">Thông tin liên hệ</h2>
            <ul className="space-y-3 text-sm text-canvas/90">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#E38C6B] shrink-0 mt-1" aria-hidden="true" />
                <div className="min-w-0">
                  <CopyableValue
                    value={STUDIO_CONTACT.address}
                    label="địa chỉ xưởng"
                    wrap
                    className="text-canvas/95 [&_button]:mt-0.5 [&_button]:opacity-80 [&_button]:text-canvas/85 [&_button:hover]:opacity-100 [&_button:hover]:text-canvas"
                  />
                  <div className="mt-1 font-mono text-[11px] text-canvas/65 tabular-nums">
                    {STUDIO_CONTACT.coords}
                  </div>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="w-4 h-4 text-[#E38C6B] shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0 space-y-0.5">
                  <CopyableValue
                    value={STUDIO_CONTACT.phone}
                    label="điện thoại tiệm"
                    mono
                    className="text-canvas/95 [&_button]:opacity-80 [&_button]:text-canvas/85 [&_button:hover]:opacity-100 [&_button:hover]:text-canvas"
                  />
                  <div className="font-mono text-xs text-canvas/65 tabular-nums">
                    Workshop: {STUDIO_CONTACT.hotline}
                  </div>
                </div>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#E38C6B] shrink-0" aria-hidden="true" />
                <CopyableValue
                  value={STUDIO_CONTACT.email}
                  label="email xưởng"
                  className="text-canvas/95 [&_button]:opacity-80 [&_button]:text-canvas/85 [&_button:hover]:opacity-100 [&_button:hover]:text-canvas"
                />
              </li>
            </ul>
          </RevealRegion>
        </div>

        <div className="mt-12 pt-6 border-t border-canvas/15 flex flex-wrap items-center justify-between gap-3 text-xs text-canvas/65">
          <span>© 2026 Xưởng gốm Mộc Sương · Đà Lạt</span>
          <span className="font-mono">Đất sét Bảo Lộc · Tro củi thông · Nung 1.240°C</span>
        </div>
      </div>
    </footer>
  );
}
