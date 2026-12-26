import React from 'react';
import { Lock } from 'lucide-react';

interface MaterialSwitchProps {
  checked: boolean;
  onChange: (triggerEl?: HTMLButtonElement) => void;
  ariaLabel: string;
  locked?: boolean;
  disabled?: boolean;
  stopPropagation?: boolean;
}

export const MaterialSwitch: React.FC<MaterialSwitchProps> = ({
  checked,
  onChange,
  ariaLabel,
  locked = false,
  disabled = false,
  stopPropagation = false,
}) => {
  const isDisabled = disabled || locked;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      aria-disabled={isDisabled}
      onClick={(e) => {
        if (stopPropagation) e.stopPropagation();
        if (isDisabled) return;
        onChange(e.currentTarget);
      }}
      className={`inline-flex min-h-[48px] min-w-[52px] items-center justify-center rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent ${
        isDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer active:scale-[0.96]'
      }`}
    >
      <span
        className={`relative inline-flex h-[28px] w-[48px] items-center rounded-full border transition-colors duration-150 ${
          locked
            ? 'bg-surface-high border-line-strong'
            : checked
              ? 'bg-accent border-accent'
              : 'bg-surface-high border-line-strong'
        }`}
      >
        <span
          className={`inline-flex h-[22px] w-[22px] items-center justify-center rounded-full transition-transform duration-150 ${
            checked
              ? 'translate-x-[22px] bg-[#FCFBF8]'
              : 'translate-x-[2px] bg-ink-2'
          }`}
        >
          {locked && (
            <Lock
              strokeWidth={1.75}
              className={`h-3 w-3 ${checked ? 'text-accent' : 'text-[#FCFBF8]'}`}
              aria-hidden="true"
            />
          )}
        </span>
      </span>
    </button>
  );
};
