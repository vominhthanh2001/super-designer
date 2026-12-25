import React from 'react';
import type { VesselArtworkId } from '../data/coffeeData';

interface CoffeeArtworkProps {
  vessel: VesselArtworkId;
  className?: string;
}

const INK = '#241D18';
const ACCENT = '#7C3F28';

export const CoffeeArtwork: React.FC<CoffeeArtworkProps> = ({ vessel, className = '' }) => {
  return (
    <div className={`aspect-square w-full h-full bg-[#F3EEE5] flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Subtle architectural paper hairline framing */}
        <rect
          x="10"
          y="10"
          width="140"
          height="140"
          rx="10"
          stroke="rgba(36, 29, 24, 0.07)"
          strokeWidth={1}
        />

        {vessel === 'cold-brew-orange' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            {/* Soft plinth shadow */}
            <ellipse cx="80" cy="133" rx="34" ry="6" fill="#E3D9C8" />
            {/* Dried orange wheel behind rim */}
            <circle cx="101" cy="49" r="17" fill="#D2895B" stroke={INK} strokeWidth={1.4} />
            <circle cx="101" cy="49" r="12.5" fill="#E4A778" stroke={INK} strokeWidth={1.1} />
            <path
              d="M101 37V61M89 49H113M92.5 40.5L109.5 57.5M109.5 40.5L92.5 57.5"
              stroke="#FBF7F0"
              strokeWidth={1.2}
            />
            {/* Tall fluted glass body */}
            <path
              d="M52 44H108L102 127C101.6 130.5 98.7 133 95.2 133H64.8C61.3 133 58.4 130.5 58 127L52 44Z"
              fill="#FBF8F2"
              stroke={INK}
              strokeWidth={1.4}
            />
            {/* Amber cold brew fill */}
            <path
              d="M55.2 65H104.8L100.3 125.5C100 128.4 97.6 130.5 94.7 130.5H65.3C62.4 130.5 60 128.4 59.7 125.5L55.2 65Z"
              fill="#6D3B25"
            />
            <path
              d="M57.6 92H102.4L100.3 125.5C100 128.4 97.6 130.5 94.7 130.5H65.3C62.4 130.5 60 128.4 59.7 125.5L57.6 92Z"
              fill="#4A2719"
            />
            {/* Two crystalline ice cubes */}
            <rect
              x="64"
              y="62"
              width="14"
              height="14"
              rx="2.5"
              transform="rotate(-10 64 62)"
              fill="#EFE7DA"
              fillOpacity="0.86"
              stroke={INK}
              strokeWidth={1.3}
            />
            <rect
              x="81"
              y="69"
              width="13"
              height="13"
              rx="2.5"
              transform="rotate(12 81 69)"
              fill="#EFE7DA"
              fillOpacity="0.82"
              stroke={INK}
              strokeWidth={1.3}
            />
            {/* Fluted vertical glass ribs */}
            <line x1="65" y1="50" x2="68" y2="124" stroke="rgba(251, 248, 242, 0.42)" strokeWidth={1.4} />
            <line x1="75" y1="50" x2="76.5" y2="124" stroke="rgba(251, 248, 242, 0.34)" strokeWidth={1.4} />
            <line x1="85" y1="50" x2="83.5" y2="124" stroke="rgba(251, 248, 242, 0.34)" strokeWidth={1.4} />
            <line x1="95" y1="50" x2="92" y2="124" stroke="rgba(251, 248, 242, 0.42)" strokeWidth={1.4} />
            {/* Glass rim ellipse & outer contour */}
            <ellipse cx="80" cy="44" rx="28" ry="4.5" fill="#FBF8F2" stroke={INK} strokeWidth={1.4} />
            <path d="M52 44L58 127C58.4 130.5 61.3 133 64.8 133H95.2C98.7 133 101.6 130.5 102 127L108 44" stroke={INK} strokeWidth={1.4} />
            {/* Editorial roast mark */}
            <circle cx="38" cy="44" r="2.2" fill={ACCENT} />
          </g>
        )}

        {vessel === 'salted-cream' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="80" cy="131" rx="38" ry="6.5" fill="#E3D9C8" />
            {/* Heavy-base rocks glass */}
            <path
              d="M46 54H114L109 124C108.6 128 105.3 131 101.2 131H58.8C54.7 131 51.4 128 51 124L46 54Z"
              fill="#FBF8F2"
              stroke={INK}
              strokeWidth={1.4}
            />
            {/* Layer 3: Deep espresso base */}
            <path
              d="M50.5 96H109.5L107.7 119C107.4 122 104.8 124 101.8 124H58.2C55.2 124 52.6 122 52.3 119L50.5 96Z"
              fill="#47281B"
            />
            {/* Layer 2: Warm caramel crema band */}
            <path d="M49 79H111L109.5 96H50.5L49 79Z" fill="#9E6240" />
            {/* Layer 1: Sea-salt whipped cream cap */}
            <path
              d="M47.8 62H112.2L111 79C102 82 91 77 80 80C69 83 58 78 49 79L47.8 62Z"
              fill="#F3E7D3"
            />
            {/* Thick glass plinth bottom */}
            <path d="M52 123H108" stroke={INK} strokeWidth={1.3} strokeOpacity="0.45" />
            {/* Top rim ellipse */}
            <ellipse cx="80" cy="54" rx="34" ry="5.5" fill="#FBF8F2" stroke={INK} strokeWidth={1.4} />
            <ellipse cx="80" cy="61.5" rx="31" ry="4" fill="#F3E7D3" stroke={INK} strokeWidth={1.2} />
            {/* Sea salt flakes & cacao dust */}
            <circle cx="71" cy="60.5" r="1.4" fill={ACCENT} />
            <circle cx="80" cy="62.2" r="1.2" fill={INK} />
            <circle cx="89" cy="60.4" r="1.5" fill={ACCENT} />
            <path d="M75 62.5L77 61M84 61.5L86 62.5" stroke={INK} strokeWidth={1.1} />
            {/* Delicate glass edge */}
            <path
              d="M46 54L51 124C51.4 128 54.7 131 58.8 131H101.2C105.3 131 108.6 128 109 124L114 54"
              stroke={INK}
              strokeWidth={1.4}
            />
            <line x1="56" y1="68" x2="59" y2="117" stroke="rgba(251, 248, 242, 0.48)" strokeWidth={1.4} />
          </g>
        )}

        {vessel === 'oat-flat-white' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="78" cy="127" rx="46" ry="9" fill="#E3D9C8" />
            {/* Ceramic saucer */}
            <ellipse cx="78" cy="121" rx="44" ry="8.5" fill="#EDE4D5" stroke={INK} strokeWidth={1.4} />
            <ellipse cx="78" cy="120" rx="25" ry="4.2" fill="#E4D8C5" stroke={INK} strokeWidth={1.1} strokeOpacity="0.6" />
            {/* Stoneware cup handle */}
            <path
              d="M110 77H120C126.5 77 131 82 131 88.5C131 95.5 125.5 101 118.5 101H106"
              stroke={INK}
              strokeWidth={1.4}
              fill="none"
            />
            <path
              d="M110 82.5H118.5C122.2 82.5 125 85.2 125 88.8C125 92.6 122 95.5 118 95.5H108"
              stroke={INK}
              strokeWidth={1.2}
              fill="none"
            />
            {/* Cup body */}
            <path
              d="M44 69H112V91C112 108 98 119 78 119C58 119 44 108 44 91V69Z"
              fill="#F5EFE5"
              stroke={INK}
              strokeWidth={1.4}
            />
            {/* Uncoated clay base ring */}
            <path
              d="M52 108.5C59 115 68 119 78 119C88 119 97 115 104 108.5H52Z"
              fill="#D4B596"
              stroke={INK}
              strokeWidth={1.3}
            />
            {/* Top coffee surface */}
            <ellipse cx="78" cy="69" rx="34" ry="8.5" fill="#B57E59" stroke={INK} strokeWidth={1.4} />
            {/* Microfoam rosetta arcs */}
            <path
              d="M65 69C70 65.5 75 65.5 78 69C81 65.5 86 65.5 91 69C85.5 72.5 81 73.5 78 73.5C75 73.5 70.5 72.5 65 69Z"
              fill="#FBF7F0"
              stroke={ACCENT}
              strokeWidth={1.1}
            />
            <path d="M78 65.5V72.5" stroke={ACCENT} strokeWidth={1.1} />
            {/* Calm steam lines */}
            <path d="M68 53C66 47 70 43 68 37" stroke={ACCENT} strokeWidth={1.3} strokeOpacity="0.7" />
            <path d="M79 50C77 44 81 40 79 33" stroke={INK} strokeWidth={1.3} strokeOpacity="0.55" />
            <path d="M90 53C88 47 92 43 90 37" stroke={ACCENT} strokeWidth={1.3} strokeOpacity="0.7" />
          </g>
        )}

        {vessel === 'v60-carafe' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="80" cy="134" rx="37" ry="6" fill="#E3D9C8" />
            {/* Glass carafe server */}
            <path
              d="M62 80H98L111 124C112 128.8 108.4 133 103.5 133H56.5C51.6 133 48 128.8 49 124L62 80Z"
              fill="#FBF8F2"
              stroke={INK}
              strokeWidth={1.4}
            />
            {/* Carafe handle */}
            <path
              d="M101 86H112C118 86 122 91 122 97V113C122 118 118 122 113 122H109"
              stroke={INK}
              strokeWidth={1.4}
              fill="none"
            />
            {/* Clear amber pour-over liquid */}
            <path
              d="M54.5 105H105.5L110.2 124.2C111.1 127.9 108.3 131.5 104.5 131.5H55.5C51.7 131.5 48.9 127.9 49.8 124.2L54.5 105Z"
              fill="#8D492A"
            />
            <ellipse cx="80" cy="105" rx="25.5" ry="3.5" fill="#AD6744" stroke={INK} strokeWidth={1.1} />
            {/* Drip column */}
            <line x1="80" y1="84" x2="80" y2="96" stroke={ACCENT} strokeWidth={1.4} strokeDasharray="3 3" />
            <circle cx="80" cy="100" r="1.8" fill={ACCENT} />
            {/* V60 collar plate */}
            <rect x="52" y="76" width="56" height="5" rx="2.5" fill="#E8DCCB" stroke={INK} strokeWidth={1.4} />
            {/* Paper filter peeking above cone */}
            <path d="M51 39L60 31L71 39" fill="#FBF8F2" stroke={INK} strokeWidth={1.3} />
            {/* Ribbed conical V60 dripper */}
            <path
              d="M48 39H112L92 76H68L48 39Z"
              fill="#F5EFE5"
              stroke={INK}
              strokeWidth={1.4}
            />
            {/* Spiral rib accents */}
            <path d="M61 43L73 72M73 43L79 72M87 43L83 72M99 43L88 72" stroke={INK} strokeWidth={1.1} strokeOpacity="0.4" />
            {/* Coffee bloom rim */}
            <ellipse cx="80" cy="39" rx="32" ry="4.5" fill="#EFE7DA" stroke={INK} strokeWidth={1.4} />
            <ellipse cx="80" cy="40" rx="22" ry="2.6" fill="#6D3B25" />
          </g>
        )}

        {vessel === 'phin-suada' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="80" cy="134" rx="35" ry="6" fill="#E3D9C8" />
            {/* Faceted glass cup */}
            <path
              d="M52 74H108L102 127C101.6 130.5 98.7 133 95.2 133H64.8C61.3 133 58.4 130.5 58 127L52 74Z"
              fill="#FBF8F2"
              stroke={INK}
              strokeWidth={1.4}
            />
            {/* Condensed milk bottom band */}
            <path
              d="M57.2 113H102.8L101.4 126C101.1 128.8 98.7 131 95.8 131H64.2C61.3 131 58.9 128.8 58.6 126L57.2 113Z"
              fill="#EFE2C9"
            />
            {/* Dark phin coffee layer */}
            <path d="M54.6 88H105.4L102.8 113H57.2L54.6 88Z" fill="#3F2418" />
            {/* Facet lines */}
            <line x1="65" y1="78" x2="68" y2="128" stroke="rgba(251, 248, 242, 0.35)" strokeWidth={1.3} />
            <line x1="95" y1="78" x2="92" y2="128" stroke="rgba(251, 248, 242, 0.35)" strokeWidth={1.3} />
            {/* Slow extraction drop */}
            <circle cx="80" cy="82" r="1.9" fill={ACCENT} />
            {/* Copper phin plate */}
            <rect x="46" y="70" width="68" height="4.5" rx="2.2" fill="#C2835B" stroke={INK} strokeWidth={1.4} />
            {/* Copper phin chamber */}
            <path d="M55 41H105L101 70H59L55 41Z" fill="#B8734A" stroke={INK} strokeWidth={1.4} />
            {/* Phin side ear */}
            <path d="M104 48H112C115 48 117 50.5 117 53.5C117 56.5 115 59 112 59H103" stroke={INK} strokeWidth={1.4} />
            {/* Phin lid & knob */}
            <rect x="52" y="36.5" width="56" height="4.5" rx="2.2" fill="#D29770" stroke={INK} strokeWidth={1.4} />
            <path d="M74 36.5V32.5C74 30.8 75.3 29.5 77 29.5H83C84.7 29.5 86 30.8 86 32.5V36.5" fill="#B8734A" stroke={INK} strokeWidth={1.4} />
            {/* Perforation dots */}
            <line x1="68" y1="64" x2="92" y2="64" stroke="#FBF8F2" strokeWidth={1.3} strokeDasharray="1.5 4.5" />
          </g>
        )}

        {vessel === 'oolong-apricot' && (
          <g strokeLinecap="round" strokeLinejoin="round">
            <ellipse cx="80" cy="128" rx="44" ry="8" fill="#E3D9C8" />
            {/* Ceramic chawan tea bowl foot ring */}
            <path d="M62 117H98L96 125H64L62 117Z" fill="#C9A886" stroke={INK} strokeWidth={1.4} />
            {/* Sculptural stoneware bowl */}
            <path
              d="M36 69C36 69 37 104 54 115C60 119 69 120 80 120C91 120 100 119 106 115C123 104 124 69 124 69H36Z"
              fill="#EFE7DA"
              stroke={INK}
              strokeWidth={1.4}
            />
            {/* Hand-thrown horizontal rib band */}
            <path d="M40 87C53 91 107 91 120 87" stroke={INK} strokeWidth={1.2} strokeOpacity="0.35" />
            <path d="M45 101C58 105 102 105 115 101" stroke={INK} strokeWidth={1.2} strokeOpacity="0.28" />
            {/* Oolong amber-gold infusion surface */}
            <ellipse cx="80" cy="69" rx="44" ry="11" fill="#FBF8F2" stroke={INK} strokeWidth={1.4} />
            <ellipse cx="80" cy="70.5" rx="39" ry="8.5" fill="#C89355" stroke={INK} strokeWidth={1.2} />
            {/* Floating wild apricot & tea leaf */}
            <circle cx="71" cy="70.5" r="5.5" fill="#D87D4A" stroke={INK} strokeWidth={1.2} />
            <path d="M84 68.5C90 66 96 67 99 70.5C94 73.5 88 73 84 68.5Z" fill="#9A7E56" stroke={INK} strokeWidth={1.2} />
            {/* Subtle botanical aroma arc */}
            <path d="M74 52C72 46 77 43 75 37" stroke={ACCENT} strokeWidth={1.3} strokeOpacity="0.65" />
            <path d="M88 51C86 45 91 42 89 36" stroke={INK} strokeWidth={1.3} strokeOpacity="0.45" />
          </g>
        )}
      </svg>
    </div>
  );
};
