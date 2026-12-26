export type TactilePreset = 'detent' | 'receiver' | 'meter';

export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const activeAnimations = new WeakMap<HTMLElement, Animation>();

/**
 * Fires a GPU-only WAAPI transform/opacity pulse that always settles at `transform: none`.
 * Strictly skipped under `prefers-reduced-motion: reduce`.
 */
export function pulseElement(
  el: HTMLElement | null | undefined,
  preset: TactilePreset = 'detent',
): void {
  if (!el || prefersReducedMotion() || typeof el.animate !== 'function') return;

  activeAnimations.get(el)?.cancel();

  const keyframes: Keyframe[] =
    preset === 'receiver'
      ? [
          { transform: 'scale3d(1, 1, 1)' },
          { transform: 'scale3d(1.045, 1.045, 1)', offset: 0.42 },
          { transform: 'scale3d(0.992, 0.992, 1)', offset: 0.74 },
          { transform: 'none' },
        ]
      : preset === 'meter'
        ? [
            { transform: 'translate3d(0, 0, 0)', opacity: 0.92 },
            { transform: 'translate3d(0, -1.5px, 0)', opacity: 1, offset: 0.45 },
            { transform: 'none', opacity: 1 },
          ]
        : [
            { transform: 'scale3d(1, 1, 1)' },
            { transform: 'scale3d(0.982, 0.982, 1)', offset: 0.35 },
            { transform: 'scale3d(1.012, 1.012, 1)', offset: 0.72 },
            { transform: 'none' },
          ];

  const duration = preset === 'receiver' ? 320 : preset === 'meter' ? 210 : 220;

  try {
    const anim = el.animate(keyframes, {
      duration,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
    });
    activeAnimations.set(el, anim);
    anim.onfinish = () => {
      if (activeAnimations.get(el) === anim) {
        activeAnimations.delete(el);
      }
    };
  } catch {
    // Ignore unsupported animation environments
  }
}

/**
 * Launches a brief GPU-only warm-tube signal token from trigger -> target receiver,
 * landing with a tactile receiver spring bounce. Guarded by `prefers-reduced-motion`.
 */
export function launchSignalPulse(
  fromEl: HTMLElement | null | undefined,
  toEl: HTMLElement | null | undefined,
): void {
  if (!toEl) return;
  if (prefersReducedMotion()) return;

  const toRect = toEl.getBoundingClientRect();
  if (toRect.width < 2 || toRect.height < 2) return;

  if (!fromEl || typeof document === 'undefined' || typeof HTMLElement === 'undefined') {
    pulseElement(toEl, 'receiver');
    return;
  }

  const fromRect = fromEl.getBoundingClientRect();
  if (fromRect.width < 2 || fromRect.height < 2) {
    pulseElement(toEl, 'receiver');
    return;
  }

  const startX = fromRect.left + fromRect.width / 2;
  const startY = fromRect.top + fromRect.height / 2;
  const endX = toRect.left + toRect.width / 2;
  const endY = toRect.top + toRect.height / 2;

  const dx = endX - startX;
  const dy = endY - startY;
  const dist = Math.hypot(dx, dy);

  if (dist < 28) {
    pulseElement(toEl, 'receiver');
    return;
  }

  const token = document.createElement('span');
  token.setAttribute('aria-hidden', 'true');
  token.style.position = 'fixed';
  token.style.left = '0px';
  token.style.top = '0px';
  token.style.width = '10px';
  token.style.height = '10px';
  token.style.marginLeft = '-5px';
  token.style.marginTop = '-5px';
  token.style.borderRadius = '2px';
  token.style.backgroundColor = '#E59542';
  token.style.border = '1px solid #F3F4F6';
  token.style.pointerEvents = 'none';
  token.style.zIndex = '70';
  token.style.willChange = 'transform, opacity';
  document.body.appendChild(token);

  const midX = startX + dx * 0.52;
  const midY = startY + dy * 0.45 - Math.min(34, Math.max(12, dist * 0.08));

  try {
    const anim = token.animate(
      [
        {
          transform: `translate3d(${startX}px, ${startY}px, 0) rotate(45deg) scale(0.75)`,
          opacity: 0.95,
        },
        {
          transform: `translate3d(${midX}px, ${midY}px, 0) rotate(45deg) scale(1.15)`,
          opacity: 1,
          offset: 0.55,
        },
        {
          transform: `translate3d(${endX}px, ${endY}px, 0) rotate(45deg) scale(0.5)`,
          opacity: 0,
        },
      ],
      {
        duration: 320,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    );
    anim.onfinish = () => {
      token.remove();
      pulseElement(toEl, 'receiver');
    };
    anim.oncancel = () => {
      token.remove();
    };
  } catch {
    token.remove();
    pulseElement(toEl, 'receiver');
  }
}

export function findVisibleBookingTarget(): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const nodes = document.querySelectorAll<HTMLElement>('[data-booking-target="true"]');
  for (const node of nodes) {
    const rect = node.getBoundingClientRect();
    if (rect.width > 2 && rect.height > 2) {
      return node;
    }
  }
  return null;
}
