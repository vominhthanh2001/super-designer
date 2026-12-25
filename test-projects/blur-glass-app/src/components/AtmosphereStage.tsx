import type { AtmosphereId } from '../types/luma';

export interface AtmosphereStageProps {
  atmosphere: AtmosphereId;
}

/**
 * Static architectural daylight backdrops built purely from layered CSS gradients
 * and crisp polygon horizon silhouettes. No heavy blur blobs, SVG filters,
 * fixed attachments, or non-normal blend modes.
 */
export function AtmosphereStage({ atmosphere }: AtmosphereStageProps) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* 1. Bình minh Sương Đà Lạt */}
      <div
        className="atmo-layer atmo-sky-dawn absolute inset-0"
        style={{ opacity: atmosphere === 'dawn' ? 1 : 0 }}
      >
        <div
          className="atmo-horizon-bands absolute inset-0"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[44%]"
          style={{
            background: 'linear-gradient(180deg, #7f97a8 0%, #5c7587 100%)',
            clipPath: 'polygon(0 46%, 14% 26%, 30% 42%, 48% 18%, 68% 36%, 84% 20%, 100% 34%, 100% 100%, 0 100%)',
            opacity: 0.42,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[30%]"
          style={{
            background: 'linear-gradient(180deg, #4b6172 0%, #374a59 100%)',
            clipPath: 'polygon(0 58%, 22% 30%, 42% 52%, 62% 24%, 79% 46%, 100% 28%, 100% 100%, 0 100%)',
            opacity: 0.34,
          }}
        />
        <div
          className="absolute top-[52%] left-[42%] h-28 w-28 rounded-full"
          style={{
            background: 'linear-gradient(180deg, rgba(255,248,232,0.82) 0%, rgba(255,228,196,0.28) 100%)',
            opacity: 0.85,
          }}
        />
      </div>

      {/* 2. Nắng Trưa Biển */}
      <div
        className="atmo-layer atmo-sky-coastal absolute inset-0"
        style={{ opacity: atmosphere === 'coastal' ? 1 : 0 }}
      >
        <div className="atmo-horizon-bands absolute inset-0" />
        <div
          className="absolute inset-x-0 bottom-0 h-[32%]"
          style={{
            background: 'linear-gradient(180deg, #2d7091 0%, #1c506c 65%, #b8a894 100%)',
            opacity: 0.56,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-[31.8%] h-px"
          style={{ backgroundColor: 'rgba(255,255,255,0.65)' }}
        />
        <div
          className="absolute bottom-[32%] left-1/2 -translate-x-1/2 h-24 w-48 rounded-t-full"
          style={{
            background: 'linear-gradient(180deg, rgba(255,255,250,0.62) 0%, rgba(226,244,252,0.08) 100%)',
          }}
        />
      </div>

      {/* 3. Hoàng Hôn Đô Thị */}
      <div
        className="atmo-layer atmo-sky-dusk absolute inset-0"
        style={{ opacity: atmosphere === 'dusk' ? 1 : 0 }}
      >
        <div className="atmo-horizon-bands-dark absolute inset-0" />
        <div
          className="absolute top-[42%] left-[58%] h-28 w-28 rounded-full"
          style={{
            background: 'linear-gradient(180deg, rgba(252,199,149,0.72) 0%, rgba(196,118,82,0.22) 100%)',
          }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-[46%]"
          style={{
            background: 'linear-gradient(180deg, #1b222f 0%, #0f141e 100%)',
            clipPath:
              'polygon(0 62%, 5% 62%, 5% 36%, 11% 36%, 11% 52%, 17% 52%, 17% 22%, 25% 22%, 25% 48%, 32% 48%, 32% 30%, 39% 30%, 39% 54%, 46% 54%, 46% 18%, 54% 18%, 54% 46%, 61% 46%, 61% 34%, 68% 34%, 68% 50%, 75% 50%, 75% 26%, 83% 26%, 83% 44%, 90% 44%, 90% 38%, 100% 38%, 100% 100%, 0 100%)',
            opacity: 0.72,
          }}
        />
      </div>

      {/* 4. Đêm Đá Obsidian */}
      <div
        className="atmo-layer atmo-sky-obsidian absolute inset-0"
        style={{ opacity: atmosphere === 'obsidian' ? 1 : 0 }}
      >
        <div className="atmo-horizon-bands-dark absolute inset-0" />
        <div
          className="absolute inset-x-0 bottom-0 h-[42%]"
          style={{
            background: 'linear-gradient(180deg, #15202e 0%, #090d13 100%)',
            clipPath:
              'polygon(0 54%, 18% 32%, 34% 46%, 54% 22%, 72% 40%, 88% 26%, 100% 38%, 100% 100%, 0 100%)',
            opacity: 0.85,
          }}
        />
        <div
          className="absolute inset-x-0 bottom-[42%] h-px"
          style={{ backgroundColor: 'rgba(130, 178, 198, 0.14)' }}
        />
      </div>
    </div>
  );
}
