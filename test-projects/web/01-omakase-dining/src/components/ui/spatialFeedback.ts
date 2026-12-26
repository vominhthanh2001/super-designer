export const RESERVE_RECEIVER_ID = 'kiri-reserve-receiver';
export const BOOKING_SUMMARY_ID = 'kiri-booking-summary';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return true;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function pulseElement(
  el: HTMLElement | null,
  variant: 'spring' | 'soft' = 'spring'
): void {
  if (!el || prefersReducedMotion() || typeof el.animate !== 'function') return;

  const keyframes: Keyframe[] =
    variant === 'spring'
      ? [
          { transform: 'scale(1)' },
          { transform: 'scale(1.065)', offset: 0.38 },
          { transform: 'scale(0.985)', offset: 0.72 },
          { transform: 'scale(1)' },
        ]
      : [
          { opacity: 0.76, transform: 'scale(0.992)' },
          { opacity: 1, transform: 'scale(1)' },
        ];

  el.animate(keyframes, {
    duration: variant === 'spring' ? 320 : 220,
    easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  });
}

export interface SpatialFlightOptions {
  fromEl: HTMLElement | null;
  toEl?: HTMLElement | null;
  label?: string;
  onArrive?: () => void;
}

/**
 * GPU-only (transform + opacity) WAAPI flight linking a clicked seating/seat/course trigger
 * to its visible reservation receiver, guarded against prefers-reduced-motion.
 */
export function launchSpatialFlight({
  fromEl,
  toEl,
  label,
  onArrive,
}: SpatialFlightOptions): void {
  const target =
    toEl ??
    (typeof document !== 'undefined'
      ? (document.getElementById(RESERVE_RECEIVER_ID) as HTMLElement | null)
      : null);

  if (
    prefersReducedMotion() ||
    !fromEl ||
    !target ||
    typeof document === 'undefined' ||
    typeof Element.prototype.animate !== 'function'
  ) {
    onArrive?.();
    return;
  }

  const fromRect = fromEl.getBoundingClientRect();
  const toRect = target.getBoundingClientRect();

  if (
    fromRect.width === 0 ||
    fromRect.height === 0 ||
    toRect.width === 0 ||
    toRect.height === 0
  ) {
    onArrive?.();
    return;
  }

  const token = document.createElement('span');
  token.className = 'spatial-flight-token';
  token.setAttribute('aria-hidden', 'true');
  if (label) {
    token.textContent = label;
    token.style.padding = '5px 9px';
  } else {
    token.style.width = '11px';
    token.style.height = '11px';
  }

  document.body.appendChild(token);

  const tokenRect = token.getBoundingClientRect();
  const halfW = tokenRect.width / 2;
  const halfH = tokenRect.height / 2;

  const startX = fromRect.left + fromRect.width / 2 - halfW;
  const startY = fromRect.top + fromRect.height / 2 - halfH;
  const endX = toRect.left + toRect.width / 2 - halfW;
  const endY = toRect.top + toRect.height / 2 - halfH;

  const dx = endX - startX;
  const dy = endY - startY;
  const distance = Math.hypot(dx, dy);
  const arcLift = Math.min(44, Math.max(18, distance * 0.08));
  const midX = startX + dx * 0.52;
  const midY = Math.min(startY, endY) - arcLift;

  let cleaned = false;
  const finish = () => {
    if (cleaned) return;
    cleaned = true;
    token.remove();
    pulseElement(target, 'spring');
    onArrive?.();
  };

  const duration = Math.min(460, Math.max(300, 260 + distance * 0.22));
  const anim = token.animate(
    [
      {
        opacity: 0.96,
        transform: `translate3d(${startX}px, ${startY}px, 0) scale(0.92)`,
      },
      {
        opacity: 1,
        transform: `translate3d(${midX}px, ${midY}px, 0) scale(1.06)`,
        offset: 0.48,
      },
      {
        opacity: 0.25,
        transform: `translate3d(${endX}px, ${endY}px, 0) scale(0.62)`,
      },
    ],
    {
      duration,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      fill: 'forwards',
    }
  );

  anim.onfinish = finish;
  anim.oncancel = finish;
  window.setTimeout(finish, duration + 80);
}
