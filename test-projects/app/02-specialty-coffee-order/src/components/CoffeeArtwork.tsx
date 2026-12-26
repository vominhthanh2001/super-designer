import React from 'react';
import type { VesselArtworkId } from '../data/coffeeData';

interface CoffeeArtworkProps {
  vessel: VesselArtworkId;
  framed?: 'card' | 'hero';
  className?: string;
}

const INK = '#241D18';
const ACCENT = '#7C3F28';

const VesselIllustration: React.FC<{ vessel: VesselArtworkId }> = ({ vessel }) => (
  <>
    {vessel === 'cold-brew-orange' && (
      <g strokeLinecap="round" strokeLinejoin="round">
        {/* Grounded coaster shadow */}
        <ellipse cx="80" cy="133" rx="34" ry="5.5" fill="#D4C5AE" />
        {/* Dried blood-orange wheel perched behind rim */}
        <circle cx="101" cy="49" r="17" fill="#CF8152" stroke={INK} strokeWidth={1.4} />
        <circle cx="101" cy="49" r="12.5" fill="#E4A372" stroke={INK} strokeWidth={1.1} />
        <path
          d="M101 37V61M89 49H113M92.5 40.5L109.5 57.5M109.5 40.5L92.5 57.5"
          stroke="#FBF7F0"
          strokeWidth={1.15}
        />
        {/* Tall fluted tasting glass */}
        <path
          d="M52 44H108L102 127C101.6 130.5 98.7 133 95.2 133H64.8C61.3 133 58.4 130.5 58 127L52 44Z"
          fill="#FBF8F2"
          stroke={INK}
          strokeWidth={1.4}
        />
        {/* Rich honey-amber to deep cold brew layers */}
        <path
          d="M55.2 64H104.8L100.3 125.5C100 128.4 97.6 130.5 94.7 130.5H65.3C62.4 130.5 60 128.4 59.7 125.5L55.2 64Z"
          fill="#7A4329"
        />
        <path
          d="M57.6 90H102.4L100.3 125.5C100 128.4 97.6 130.5 94.7 130.5H65.3C62.4 130.5 60 128.4 59.7 125.5L57.6 90Z"
          fill="#4A2719"
        />
        {/* Golden honey meniscus shimmer */}
        <ellipse cx="80" cy="64" rx="24.5" ry="3.2" fill="#A6653E" />
        {/* Two crystalline ice cubes */}
        <rect
          x="64"
          y="61"
          width="14"
          height="14"
          rx="2.5"
          transform="rotate(-10 64 61)"
          fill="#F2EADF"
          fillOpacity="0.88"
          stroke={INK}
          strokeWidth={1.3}
        />
        <rect
          x="81"
          y="68"
          width="13"
          height="13"
          rx="2.5"
          transform="rotate(12 81 68)"
          fill="#F2EADF"
          fillOpacity="0.84"
          stroke={INK}
          strokeWidth={1.3}
        />
        {/* Fluted glass specular ribs */}
        <line x1="64" y1="50" x2="67.5" y2="124" stroke="rgba(251, 248, 242, 0.52)" strokeWidth={1.5} />
        <line x1="75" y1="50" x2="76.5" y2="124" stroke="rgba(251, 248, 242, 0.34)" strokeWidth={1.35} />
        <line x1="85" y1="50" x2="83.5" y2="124" stroke="rgba(251, 248, 242, 0.34)" strokeWidth={1.35} />
        <line x1="95.5" y1="50" x2="92.5" y2="124" stroke="rgba(251, 248, 242, 0.45)" strokeWidth={1.4} />
        {/* Glass rim ellipse & crisp outer contour */}
        <ellipse cx="80" cy="44" rx="28" ry="4.5" fill="#FBF8F2" stroke={INK} strokeWidth={1.4} />
        <path
          d="M52 44L58 127C58.4 130.5 61.3 133 64.8 133H95.2C98.7 133 101.6 130.5 102 127L108 44"
          stroke={INK}
          strokeWidth={1.4}
        />
        {/* Roastery lot dot */}
        <circle cx="38" cy="45" r="2.2" fill={ACCENT} />
      </g>
    )}

    {vessel === 'salted-cream' && (
      <g strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="80" cy="131" rx="38" ry="6" fill="#D4C5AE" />
        {/* Heavy-base rocks glass */}
        <path
          d="M46 54H114L109 124C108.6 128 105.3 131 101.2 131H58.8C54.7 131 51.4 128 51 124L46 54Z"
          fill="#FBF8F2"
          stroke={INK}
          strokeWidth={1.4}
        />
        {/* Deep espresso base */}
        <path
          d="M50.5 96H109.5L107.7 119C107.4 122 104.8 124 101.8 124H58.2C55.2 124 52.6 122 52.3 119L50.5 96Z"
          fill="#47281B"
        />
        {/* Warm caramel crema band */}
        <path d="M49 79H111L109.5 96H50.5L49 79Z" fill="#9E6240" />
        {/* Whipped sea-salt cream cap */}
        <path
          d="M47.8 62H112.2L111 79C102 82 91 77 80 80C69 83 58 78 49 79L47.8 62Z"
          fill="#F3E7D3"
        />
        <path d="M52 123H108" stroke={INK} strokeWidth={1.3} strokeOpacity="0.45" />
        <ellipse cx="80" cy="54" rx="34" ry="5.5" fill="#FBF8F2" stroke={INK} strokeWidth={1.4} />
        <ellipse cx="80" cy="61.5" rx="31" ry="4" fill="#F3E7D3" stroke={INK} strokeWidth={1.2} />
        {/* Sea salt flakes & cacao dust */}
        <circle cx="71" cy="60.5" r="1.4" fill={ACCENT} />
        <circle cx="80" cy="62.2" r="1.2" fill={INK} />
        <circle cx="89" cy="60.4" r="1.5" fill={ACCENT} />
        <path d="M75 62.5L77 61M84 61.5L86 62.5" stroke={INK} strokeWidth={1.1} />
        <path
          d="M46 54L51 124C51.4 128 54.7 131 58.8 131H101.2C105.3 131 108.6 128 109 124L114 54"
          stroke={INK}
          strokeWidth={1.4}
        />
        <line x1="56" y1="68" x2="59" y2="117" stroke="rgba(251, 248, 242, 0.5)" strokeWidth={1.4} />
      </g>
    )}

    {vessel === 'oat-flat-white' && (
      <g strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="78" cy="128" rx="46" ry="8.5" fill="#D4C5AE" />
        {/* Ceramic saucer */}
        <ellipse cx="78" cy="121" rx="44" ry="8.5" fill="#EDE4D5" stroke={INK} strokeWidth={1.4} />
        <ellipse cx="78" cy="120" rx="25" ry="4.2" fill="#E4D8C5" stroke={INK} strokeWidth={1.1} strokeOpacity="0.6" />
        {/* Stoneware handle */}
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
        {/* Uncoated clay foot ring */}
        <path
          d="M52 108.5C59 115 68 119 78 119C88 119 97 115 104 108.5H52Z"
          fill="#D4B596"
          stroke={INK}
          strokeWidth={1.3}
        />
        {/* Crema surface + rosetta microfoam */}
        <ellipse cx="78" cy="69" rx="34" ry="8.5" fill="#B57E59" stroke={INK} strokeWidth={1.4} />
        <path
          d="M65 69C70 65.5 75 65.5 78 69C81 65.5 86 65.5 91 69C85.5 72.5 81 73.5 78 73.5C75 73.5 70.5 72.5 65 69Z"
          fill="#FBF7F0"
          stroke={ACCENT}
          strokeWidth={1.1}
        />
        <path d="M78 65.5V72.5" stroke={ACCENT} strokeWidth={1.1} />
        {/* Warm aroma lines */}
        <path d="M68 53C66 47 70 43 68 37" stroke={ACCENT} strokeWidth={1.3} strokeOpacity="0.7" />
        <path d="M79 50C77 44 81 40 79 33" stroke={INK} strokeWidth={1.3} strokeOpacity="0.55" />
        <path d="M90 53C88 47 92 43 90 37" stroke={ACCENT} strokeWidth={1.3} strokeOpacity="0.7" />
      </g>
    )}

    {vessel === 'v60-carafe' && (
      <g strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="80" cy="134" rx="37" ry="5.5" fill="#D4C5AE" />
        {/* Glass server carafe */}
        <path
          d="M62 80H98L111 124C112 128.8 108.4 133 103.5 133H56.5C51.6 133 48 128.8 49 124L62 80Z"
          fill="#FBF8F2"
          stroke={INK}
          strokeWidth={1.4}
        />
        <path
          d="M101 86H112C118 86 122 91 122 97V113C122 118 118 122 113 122H109"
          stroke={INK}
          strokeWidth={1.4}
          fill="none"
        />
        {/* Amber pour-over brew */}
        <path
          d="M54.5 105H105.5L110.2 124.2C111.1 127.9 108.3 131.5 104.5 131.5H55.5C51.7 131.5 48.9 127.9 49.8 124.2L54.5 105Z"
          fill="#8D492A"
        />
        <ellipse cx="80" cy="105" rx="25.5" ry="3.5" fill="#AD6744" stroke={INK} strokeWidth={1.1} />
        <line x1="80" y1="84" x2="80" y2="96" stroke={ACCENT} strokeWidth={1.4} strokeDasharray="3 3" />
        <circle cx="80" cy="100" r="1.8" fill={ACCENT} />
        <rect x="52" y="76" width="56" height="5" rx="2.5" fill="#E8DCCB" stroke={INK} strokeWidth={1.4} />
        <path d="M51 39L60 31L71 39" fill="#FBF8F2" stroke={INK} strokeWidth={1.3} />
        <path d="M48 39H112L92 76H68L48 39Z" fill="#F5EFE5" stroke={INK} strokeWidth={1.4} />
        <path d="M61 43L73 72M73 43L79 72M87 43L83 72M99 43L88 72" stroke={INK} strokeWidth={1.1} strokeOpacity="0.4" />
        <ellipse cx="80" cy="39" rx="32" ry="4.5" fill="#EFE7DA" stroke={INK} strokeWidth={1.4} />
        <ellipse cx="80" cy="40" rx="22" ry="2.6" fill="#6D3B25" />
      </g>
    )}

    {vessel === 'cortado-glass' && (
      <g strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="80" cy="132" rx="36" ry="5.5" fill="#D4C5AE" />
        {/* Faceted Gibraltar cortado glass */}
        <path
          d="M47 58H113L105 125C104.5 129 101.2 132 97.2 132H62.8C58.8 132 55.5 129 55 125L47 58Z"
          fill="#FBF8F2"
          stroke={INK}
          strokeWidth={1.4}
        />
        {/* Rich ristretto lower layer */}
        <path
          d="M53.2 94H106.8L103.5 122C103.2 124.8 100.8 127 98 127H62C59.2 127 56.8 124.8 56.5 122L53.2 94Z"
          fill="#5C3220"
        />
        {/* Equal-part velvety steamed milk */}
        <path d="M50.2 69H109.8L106.8 94H53.2L50.2 69Z" fill="#DFC3A3" />
        {/* Thin glossy microfoam top */}
        <path d="M49.5 64H110.5L109.8 70H50.2L49.5 64Z" fill="#F5EBDC" />
        {/* Gibraltar glass vertical facets */}
        <path d="M61 63L65 124M80 63V124M99 63L95 124" stroke="rgba(251, 248, 242, 0.48)" strokeWidth={1.35} />
        <path d="M56 124H104" stroke={INK} strokeWidth={1.2} strokeOpacity="0.4" />
        <ellipse cx="80" cy="58" rx="33" ry="5" fill="#FBF8F2" stroke={INK} strokeWidth={1.4} />
        <ellipse cx="80" cy="60.5" rx="28" ry="3.2" fill="#EFE1CC" stroke={ACCENT} strokeWidth={1.1} />
        {/* Crisp outer rim */}
        <path
          d="M47 58L55 125C55.5 129 58.8 132 62.8 132H97.2C101.2 132 104.5 129 105 125L113 58"
          stroke={INK}
          strokeWidth={1.4}
        />
        {/* Quiet rising warmth */}
        <path d="M72 47C70 42 74 39 72 34" stroke={ACCENT} strokeWidth={1.25} strokeOpacity="0.65" />
        <path d="M87 46C85 41 89 38 87 33" stroke={INK} strokeWidth={1.25} strokeOpacity="0.45" />
      </g>
    )}

    {vessel === 'matcha-bowl' && (
      <g strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="80" cy="129" rx="44" ry="7.5" fill="#D4C5AE" />
        {/* Hand-thrown stoneware chawan foot ring */}
        <path d="M62 117H98L96 125H64L62 117Z" fill="#C9A886" stroke={INK} strokeWidth={1.4} />
        {/* Sculptural matte ceramic tea bowl */}
        <path
          d="M36 69C36 69 37 104 54 115C60 119 69 120 80 120C91 120 100 119 106 115C123 104 124 69 124 69H36Z"
          fill="#F2EBE0"
          stroke={INK}
          strokeWidth={1.4}
        />
        <path d="M40 87C53 91 107 91 120 87" stroke={INK} strokeWidth={1.15} strokeOpacity="0.32" />
        <path d="M45 101C58 105 102 105 115 101" stroke={INK} strokeWidth={1.15} strokeOpacity="0.25" />
        {/* Whisked Uji matcha surface (muted earthy botanical sage) */}
        <ellipse cx="80" cy="69" rx="44" ry="11" fill="#FBF8F2" stroke={INK} strokeWidth={1.4} />
        <ellipse cx="80" cy="70.5" rx="39" ry="8.5" fill="#6F825C" stroke={INK} strokeWidth={1.2} />
        {/* Fine whisked crema swirl */}
        <ellipse cx="77" cy="70" rx="22" ry="4.2" fill="#899C74" fillOpacity="0.7" />
        <path d="M67 70.5C73 68 85 68 92 70.5" stroke="#EEF3E6" strokeWidth={1.2} />
        {/* Subtle bamboo chasen whisk tines accent */}
        <path d="M98 44L89 65M103 45L94 65M108 47L99 66" stroke="#B7926A" strokeWidth={1.3} />
        <path d="M96 42L110 47" stroke={INK} strokeWidth={1.4} />
      </g>
    )}

    {vessel === 'oolong-apricot' && (
      <g strokeLinecap="round" strokeLinejoin="round">
        <ellipse cx="80" cy="133" rx="33" ry="5.5" fill="#D4C5AE" />
        {/* Chilled apothecary tea tumbler */}
        <path
          d="M53 47H107L102 127C101.6 130.5 98.7 133 95.2 133H64.8C61.3 133 58.4 130.5 58 127L53 47Z"
          fill="#FBF8F2"
          stroke={INK}
          strokeWidth={1.4}
        />
        {/* Golden amber Alishan oolong infusion */}
        <path
          d="M56 68H104L100.2 125.5C99.9 128.4 97.6 130.5 94.7 130.5H65.3C62.4 130.5 60.1 128.4 59.8 125.5L56 68Z"
          fill="#C68A47"
        />
        <ellipse cx="80" cy="68" rx="24" ry="3.2" fill="#D9A361" />
        {/* Steeped orchard apricot & botanical leaf */}
        <circle cx="72" cy="87" r="7.5" fill="#D87D4A" stroke={INK} strokeWidth={1.2} />
        <path d="M83 80C89 77 95 79 97 83C92 86 86 85 83 80Z" fill="#7D8A64" stroke={INK} strokeWidth={1.2} />
        <ellipse cx="80" cy="47" rx="27" ry="4.2" fill="#FBF8F2" stroke={INK} strokeWidth={1.4} />
        <path
          d="M53 47L58 127C58.4 130.5 61.3 133 64.8 133H95.2C98.7 133 101.6 130.5 102 127L107 47"
          stroke={INK}
          strokeWidth={1.4}
        />
        <line x1="65" y1="54" x2="68" y2="123" stroke="rgba(251, 248, 242, 0.45)" strokeWidth={1.4} />
      </g>
    )}
  </>
);

export const CoffeeArtwork: React.FC<CoffeeArtworkProps> = React.memo(({
  vessel,
  framed = 'card',
  className = '',
}) => {
  if (framed === 'hero') {
    return (
      <div className={`w-full h-full bg-[#EAE0CF] flex items-center justify-center ${className}`}>
        <svg
          viewBox="0 0 132 158"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="w-full h-full"
          aria-hidden="true"
        >
          {/* Warm architectural arch alcove echoing the Alder brand mark */}
          <path
            d="M12 126V60C12 30.1766 36.1766 10 66 10C95.8234 10 120 30.1766 120 60V126H12Z"
            fill="#FAF6EE"
            stroke="rgba(36, 29, 24, 0.08)"
            strokeWidth={1}
          />
          {/* Subtle sunlit ceramic halo behind the glass */}
          <circle cx="66" cy="70" r="38" fill="#F2E7D5" fillOpacity="0.65" />
          {/* Grounded travertine bar surface band */}
          <rect x="0" y="124" width="132" height="34" fill="#E1D4BF" />
          <line x1="0" y1="124" x2="132" y2="124" stroke="rgba(36, 29, 24, 0.14)" strokeWidth={1} />
          {/* Centered, scaled hero vessel grounded cleanly on the bar */}
          <g transform="translate(-14, 1)">
            <VesselIllustration vessel={vessel} />
          </g>
        </svg>
      </div>
    );
  }

  return (
    <div className={`aspect-square w-full h-full bg-[#ECE3D4] flex items-center justify-center ${className}`}>
      <svg
        viewBox="0 0 160 160"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        aria-hidden="true"
      >
        {/* Subtle warm roastery arch mat */}
        <path
          d="M18 128V66C18 35.0721 45.7583 14 80 14C114.242 14 142 35.0721 142 66V128H18Z"
          fill="#FAF6EE"
          stroke="rgba(36, 29, 24, 0.07)"
          strokeWidth={1}
        />
        {/* Grounded stone counter horizon */}
        <rect x="0" y="126" width="160" height="34" fill="#E4D8C5" />
        <line x1="0" y1="126" x2="160" y2="126" stroke="rgba(36, 29, 24, 0.11)" strokeWidth={1} />
        <VesselIllustration vessel={vessel} />
      </svg>
    </div>
  );
});
