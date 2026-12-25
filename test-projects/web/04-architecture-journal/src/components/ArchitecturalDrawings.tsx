import React from 'react';

/**
 * Architectural orthographic cross-section #1:
 * Laterite wall + slatted teak verandah + evaporative reflection pool.
 * Matches <BrandLogo /> stroke weight (1.35px) & archival ink/laterite palette.
 */
export const CourtyardThermalSectionSvg: React.FC = () => {
  return (
    <figure className="m-0">
      <div className="border border-hairline bg-paper-mount p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-3 border-b border-hairline">
          <span className="folio-label text-ink-primary">
            Hình vẽ 01 · Mặt cắt vi khí hậu nhà sân trong
          </span>
          <span className="tabular-mono text-[11px] text-ink-secondary">
            Tỉ lệ 1:75 · Hướng cắt Bắc – Nam
          </span>
        </div>

        <svg
          viewBox="0 0 640 250"
          className="w-full h-auto block"
          role="img"
          aria-label="Mặt cắt kiến trúc minh họa tường đá ong dày 420mm, mái hiên gỗ lim và hồ nước đối lưu không khí"
        >
          {/* Baseline datum */}
          <line x1="20" y1="204" x2="620" y2="204" stroke="#191715" strokeWidth="1.35" />
          <line x1="20" y1="208" x2="620" y2="208" stroke="rgba(26,24,21,0.22)" strokeWidth="1" />

          {/* Laterite stone wall block (left) */}
          <rect
            x="56"
            y="84"
            width="42"
            height="120"
            fill="#EDEAE2"
            stroke="#191715"
            strokeWidth="1.35"
          />
          {/* Laterite stone courses */}
          <line x1="56" y1="108" x2="98" y2="108" stroke="rgba(26,24,21,0.3)" strokeWidth="1" />
          <line x1="56" y1="132" x2="98" y2="132" stroke="rgba(26,24,21,0.3)" strokeWidth="1" />
          <line x1="56" y1="156" x2="98" y2="156" stroke="rgba(26,24,21,0.3)" strokeWidth="1" />
          <line x1="56" y1="180" x2="98" y2="180" stroke="rgba(26,24,21,0.3)" strokeWidth="1" />

          {/* Pitched tile roof & overhanging eave */}
          <polyline
            points="38,88 158,42 292,94"
            fill="none"
            stroke="#191715"
            strokeWidth="1.5"
            strokeLinejoin="miter"
          />
          <polyline
            points="44,96 158,52 286,101"
            fill="none"
            stroke="#191715"
            strokeWidth="1.1"
          />

          {/* Slatted teak screen & verandah post */}
          <line x1="210" y1="73" x2="210" y2="204" stroke="#191715" strokeWidth="1.35" />
          <line x1="258" y1="90" x2="258" y2="204" stroke="#191715" strokeWidth="1.35" />
          <line x1="210" y1="108" x2="258" y2="108" stroke="#191715" strokeWidth="1.1" />
          {/* Slats */}
          <line x1="222" y1="108" x2="222" y2="204" stroke="rgba(26,24,21,0.35)" strokeWidth="1" />
          <line x1="234" y1="108" x2="234" y2="204" stroke="rgba(26,24,21,0.35)" strokeWidth="1" />
          <line x1="246" y1="108" x2="246" y2="204" stroke="rgba(26,24,21,0.35)" strokeWidth="1" />

          {/* Interior floor slab */}
          <line x1="98" y1="194" x2="280" y2="194" stroke="#191715" strokeWidth="1.2" />

          {/* Reflection pool basin */}
          <rect
            x="324"
            y="196"
            width="238"
            height="8"
            fill="rgba(138, 59, 36, 0.12)"
            stroke="#191715"
            strokeWidth="1.2"
          />
          <line x1="336" y1="200" x2="548" y2="200" stroke="#8A3B24" strokeWidth="1" strokeDasharray="4 4" />

          {/* Evaporative cooling airflow curves (laterite hairline accent) */}
          <path
            d="M 540 166 C 460 166, 395 178, 315 170 C 258 164, 200 156, 134 156"
            fill="none"
            stroke="#8A3B24"
            strokeWidth="1.35"
            strokeDasharray="5 4"
          />
          <polyline
            points="142,151 132,156 142,161"
            fill="none"
            stroke="#8A3B24"
            strokeWidth="1.35"
          />

          {/* Thermal exhaust rising through clerestory */}
          <path
            d="M 152 130 C 152 104, 174 88, 202 82"
            fill="none"
            stroke="#8A3B24"
            strokeWidth="1.25"
            strokeDasharray="3 3"
          />
          <polyline
            points="194,78 203,82 196,88"
            fill="none"
            stroke="#8A3B24"
            strokeWidth="1.25"
          />

          {/* Dimension ticks */}
          <line x1="56" y1="224" x2="98" y2="224" stroke="#4E4A44" strokeWidth="1" />
          <line x1="56" y1="219" x2="56" y2="229" stroke="#4E4A44" strokeWidth="1" />
          <line x1="98" y1="219" x2="98" y2="229" stroke="#4E4A44" strokeWidth="1" />

          <line x1="210" y1="224" x2="292" y2="224" stroke="#4E4A44" strokeWidth="1" />
          <line x1="210" y1="219" x2="210" y2="229" stroke="#4E4A44" strokeWidth="1" />
          <line x1="292" y1="219" x2="292" y2="229" stroke="#4E4A44" strokeWidth="1" />

          {/* Technical labels */}
          <text x="54" y="242" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            420 mm
          </text>
          <text x="218" y="242" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Hiên 1.850 mm
          </text>
          <text x="382" y="228" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Hồ nước mặt phản xạ · -180 mm
          </text>
          <text x="410" y="152" fill="#8A3B24" fontSize="11" fontFamily="Be Vietnam Pro, sans-serif">
            Gió mát qua mặt nước
          </text>
          <text x="114" y="182" fill="#191715" fontSize="11" fontFamily="Be Vietnam Pro, sans-serif">
            Nội thất (-3,2 °C)
          </text>
          <text x="58" y="34" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            +4.35 m
          </text>
        </svg>
      </div>
      <figcaption className="mt-2 text-xs leading-[1.55] text-ink-secondary">
        Tường đá ong giữ độ trễ pha nhiệt trên 10 giờ, phối hợp cùng khoảng đệm mái hiên sâu và mặt nước sân trong để hạ bức xạ trực xạ.
      </figcaption>
    </figure>
  );
};

/**
 * Architectural orthographic cross-section #2:
 * Board-formed monolithic concrete gallery with 28-degree winter zenithal skylight.
 */
export const ConcreteSkylightSectionSvg: React.FC = () => {
  return (
    <figure className="m-0">
      <div className="border border-hairline bg-paper-mount p-4 sm:p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-3 mb-3 border-b border-hairline">
          <span className="folio-label text-ink-primary">
            Hình vẽ 02 · Mặt cắt kết cấu khe sáng bê tông trần
          </span>
          <span className="tabular-mono text-[11px] text-ink-secondary">
            Tỉ lệ 1:50 · Góc nắng Đông chí 28°
          </span>
        </div>

        <svg
          viewBox="0 0 640 270"
          className="w-full h-auto block"
          role="img"
          aria-label="Mặt cắt kết cấu phòng trưng bày bê tông trần dày 320mm với khe sáng thiên đỉnh chiếu chéo góc 28 độ xuống sàn đá bazan"
        >
          {/* Sunlight beam wash polygon */}
          <polygon
            points="356,42 420,42 292,222 224,222"
            fill="rgba(138, 59, 36, 0.085)"
          />
          <line
            x1="356"
            y1="42"
            x2="224"
            y2="222"
            stroke="#8A3B24"
            strokeWidth="1.25"
            strokeDasharray="5 4"
          />
          <line
            x1="420"
            y1="42"
            x2="292"
            y2="222"
            stroke="#8A3B24"
            strokeWidth="1.25"
            strokeDasharray="5 4"
          />

          {/* Roof slab left of skylight */}
          <rect
            x="92"
            y="42"
            width="264"
            height="24"
            fill="#EDEAE2"
            stroke="#191715"
            strokeWidth="1.35"
          />
          {/* Skylight glass & drip curb */}
          <line x1="356" y1="36" x2="420" y2="36" stroke="#8A3B24" strokeWidth="1.6" />
          <line x1="356" y1="36" x2="356" y2="42" stroke="#191715" strokeWidth="1.35" />
          <line x1="420" y1="36" x2="420" y2="42" stroke="#191715" strokeWidth="1.35" />

          {/* Right roof slab continuation */}
          <rect
            x="420"
            y="42"
            width="112"
            height="24"
            fill="#EDEAE2"
            stroke="#191715"
            strokeWidth="1.35"
          />

          {/* Left structural wall (320mm) */}
          <rect
            x="92"
            y="66"
            width="26"
            height="156"
            fill="#EDEAE2"
            stroke="#191715"
            strokeWidth="1.35"
          />

          {/* Right board-formed concrete gallery wall (320mm) */}
          <rect
            x="420"
            y="66"
            width="28"
            height="156"
            fill="#EDEAE2"
            stroke="#191715"
            strokeWidth="1.35"
          />
          {/* Horizontal formwork & tie-rod grid ticks on inner wall */}
          <line x1="420" y1="104" x2="448" y2="104" stroke="rgba(26,24,21,0.3)" strokeWidth="1" />
          <line x1="420" y1="142" x2="448" y2="142" stroke="rgba(26,24,21,0.3)" strokeWidth="1" />
          <line x1="420" y1="180" x2="448" y2="180" stroke="rgba(26,24,21,0.3)" strokeWidth="1" />

          {/* Basalt stone floor slab */}
          <rect
            x="64"
            y="222"
            width="496"
            height="14"
            fill="#FAF9F5"
            stroke="#191715"
            strokeWidth="1.35"
          />

          {/* Vertical elevation rule (right) */}
          <line x1="564" y1="42" x2="564" y2="222" stroke="#4E4A44" strokeWidth="1" />
          <line x1="558" y1="42" x2="570" y2="42" stroke="#4E4A44" strokeWidth="1" />
          <line x1="558" y1="222" x2="570" y2="222" stroke="#4E4A44" strokeWidth="1" />

          {/* Skylight aperture width dimension */}
          <line x1="356" y1="22" x2="420" y2="22" stroke="#4E4A44" strokeWidth="1" />
          <line x1="356" y1="17" x2="356" y2="27" stroke="#4E4A44" strokeWidth="1" />
          <line x1="420" y1="17" x2="420" y2="27" stroke="#4E4A44" strokeWidth="1" />

          {/* Annotations */}
          <text x="358" y="14" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Khe 680 mm
          </text>
          <text x="576" y="46" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            +6.40 m
          </text>
          <text x="576" y="226" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            ±0.00 m
          </text>
          <text x="458" y="132" fill="#191715" fontSize="11" fontFamily="Be Vietnam Pro, sans-serif">
            Vách bê tông 320 mm
          </text>
          <text x="458" y="148" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Lỗ ty 600 × 1.200 mm
          </text>
          <text x="148" y="148" fill="#8A3B24" fontSize="11" fontFamily="Be Vietnam Pro, sans-serif">
            Vệt sáng trượt mùa đông (28°)
          </text>
          <text x="196" y="256" fill="#4E4A44" fontSize="11" fontFamily="IBM Plex Mono, monospace">
            Sàn đá bazan khò nhám · Giảm phản quang
          </text>
        </svg>
      </div>
      <figcaption className="mt-2 text-xs leading-[1.55] text-ink-secondary">
        Khe kính an toàn hai lớp rộng 680 mm bám sát mép vách bê tông chịu lực, tạo đường ánh sáng trượt chậm theo chu kỳ mặt trời từ 09:00 đến 13:30.
      </figcaption>
    </figure>
  );
};
