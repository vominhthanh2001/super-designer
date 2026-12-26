function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

/**
 * GPU-only spring bounce on a receiver badge/icon (scale 1 -> 1.18 -> 0.96 -> 1).
 */
export function bounceReceiver(
  targetEl: HTMLElement | null,
  dockEl?: HTMLElement | null
): void {
  if (prefersReducedMotion()) return;

  if (targetEl && typeof targetEl.animate === 'function') {
    targetEl.getAnimations?.().forEach((anim) => anim.cancel());
    targetEl.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.18)', offset: 0.38 },
        { transform: 'scale(0.96)', offset: 0.72 },
        { transform: 'scale(1)' },
      ],
      {
        duration: 360,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );
  }

  if (dockEl && typeof dockEl.animate === 'function') {
    dockEl.getAnimations?.().forEach((anim) => anim.cancel());
    dockEl.animate(
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.02)', offset: 0.36 },
        { transform: 'scale(0.995)', offset: 0.72 },
        { transform: 'scale(1)' },
      ],
      {
        duration: 320,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      }
    );
  }
}

interface FlyTokenOptions {
  dockEl?: HTMLElement | null;
  targetOffsetY?: number;
  onLand?: () => void;
}

/**
 * Launches a GPU WAAPI parabolic flying coffee bean chip (`data-fly-token="true"`)
 * from `sourceEl` to `targetEl`, guarded by `prefers-reduced-motion`.
 */
export function launchParabolicFlyToken(
  sourceEl: HTMLElement | null,
  targetEl: HTMLElement | null,
  options?: FlyTokenOptions
): void {
  if (prefersReducedMotion()) {
    options?.onLand?.();
    return;
  }

  if (typeof document === 'undefined' || !sourceEl || !targetEl) {
    bounceReceiver(targetEl, options?.dockEl);
    options?.onLand?.();
    return;
  }

  const src = sourceEl.getBoundingClientRect();
  const dst = targetEl.getBoundingClientRect();
  if (src.width <= 0 || src.height <= 0 || dst.width <= 0 || dst.height <= 0) {
    bounceReceiver(targetEl, options?.dockEl);
    options?.onLand?.();
    return;
  }

  const startX = src.left + src.width / 2;
  const startY = src.top + src.height / 2;
  const endX = dst.left + dst.width / 2;
  const endY = dst.top + dst.height / 2 + (options?.targetOffsetY ?? 0);

  const dist = Math.hypot(endX - startX, endY - startY);
  const arcLift = Math.min(112, Math.max(46, dist * 0.28));
  const ctrlX = (startX + endX) / 2 + (startX > endX ? -16 : 16);
  const ctrlY = Math.max(24, Math.min(startY, endY) - arcLift);

  const token = document.createElement('div');
  token.setAttribute('data-fly-token', 'true');
  token.setAttribute('aria-hidden', 'true');
  token.style.cssText = [
    'position:fixed',
    'left:0',
    'top:0',
    'width:30px',
    'height:30px',
    'margin-left:-15px',
    'margin-top:-15px',
    'border-radius:9999px',
    'background:#7C3F28',
    'color:#FCFBF8',
    'border:1.5px solid #FAF6EE',
    'box-shadow:0 8px 18px -4px rgba(27,23,20,0.28)',
    'display:flex',
    'align-items:center',
    'justify-content:center',
    'pointer-events:none',
    'z-index:60',
    'will-change:transform,opacity',
  ].join(';');

  token.innerHTML =
    '<svg width="14" height="14" viewBox="0 0 20 20" fill="none" aria-hidden="true">' +
    '<ellipse cx="10" cy="10" rx="4.6" ry="6.2" stroke="currentColor" stroke-width="1.65"/>' +
    '<path d="M10 4.2c-1.35 2.4-1.35 9.2 0 11.6" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/>' +
    '</svg>';

  document.body.appendChild(token);

  if (typeof token.animate !== 'function') {
    token.remove();
    bounceReceiver(targetEl, options?.dockEl);
    options?.onLand?.();
    return;
  }

  const steps = 14;
  const keyframes: Keyframe[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const x = inv * inv * startX + 2 * inv * t * ctrlX + t * t * endX;
    const y = inv * inv * startY + 2 * inv * t * ctrlY + t * t * endY;
    const scale = t < 0.35 ? 0.92 + (t / 0.35) * 0.22 : 1.14 - ((t - 0.35) / 0.65) * 0.56;
    const rot = -8 + t * 14 - (t > 0.6 ? (t - 0.6) * 15 : 0);
    const opacity = t < 0.82 ? 1 : Math.max(0.2, 1 - ((t - 0.82) / 0.18) * 0.8);

    keyframes.push({
      offset: t,
      transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`,
      opacity,
    });
  }

  const animation = token.animate(keyframes, {
    duration: 460,
    easing: 'cubic-bezier(0.22, 0.85, 0.36, 1)',
    fill: 'forwards',
  });

  let settled = false;
  const finish = () => {
    if (settled) return;
    settled = true;
    token.remove();
    bounceReceiver(targetEl, options?.dockEl);
    options?.onLand?.();
  };

  animation.onfinish = finish;
  animation.oncancel = () => {
    if (!settled) {
      settled = true;
      token.remove();
    }
  };
}
