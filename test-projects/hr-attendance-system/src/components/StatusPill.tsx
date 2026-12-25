import React from 'react';
import { STATUS_META } from '../data/fixtures';
import type { AttendanceStatus } from '../types';
import { StatusBadge, type BadgeTone } from './ui';

const STATUS_TONE: Record<AttendanceStatus, BadgeTone> = {
  on_time: 'ok',
  late: 'warn',
  overtime: 'accent',
  absent: 'bad',
  leave: 'neutral',
  missing_out: 'bad',
};

interface StatusPillProps {
  status: AttendanceStatus;
  compact?: boolean;
}

export const StatusPill: React.FC<StatusPillProps> = ({ status, compact }) => (
  <StatusBadge tone={STATUS_TONE[status]} label={STATUS_META[status].label} compact={compact} />
);
