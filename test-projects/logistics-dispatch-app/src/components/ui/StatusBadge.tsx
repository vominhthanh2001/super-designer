import { WaybillStatus } from '../../types';
import { STATUS_META } from '../../utils/format';

interface StatusBadgeProps {
  status: WaybillStatus;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const meta = STATUS_META[status];
  return (
    <span
      data-badge="true"
      className={[
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[12px] font-medium leading-[1.45] whitespace-nowrap shrink-0',
        meta.className,
        className,
      ].join(' ')}
    >
      <span
        className="w-1.5 h-1.5 rounded-full shrink-0"
        style={{ backgroundColor: meta.dotColor }}
        aria-hidden="true"
      />
      <span>{meta.label}</span>
    </span>
  );
}
