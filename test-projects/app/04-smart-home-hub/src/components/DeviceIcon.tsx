import React from 'react';
import {
  Blinds,
  Flame,
  Lightbulb,
  PlugZap,
  Snowflake,
  Wind,
} from 'lucide-react';
import type { DeviceKind } from '../types';

interface DeviceIconProps {
  kind: DeviceKind;
  className?: string;
}

export const DeviceIcon: React.FC<DeviceIconProps> = ({ kind, className = 'h-5 w-5' }) => {
  switch (kind) {
    case 'ac':
      return <Snowflake strokeWidth={1.5} className={className} aria-hidden="true" />;
    case 'light':
      return <Lightbulb strokeWidth={1.5} className={className} aria-hidden="true" />;
    case 'purifier':
      return <Wind strokeWidth={1.5} className={className} aria-hidden="true" />;
    case 'heater':
      return <Flame strokeWidth={1.5} className={className} aria-hidden="true" />;
    case 'curtain':
      return <Blinds strokeWidth={1.5} className={className} aria-hidden="true" />;
    case 'outlet':
      return <PlugZap strokeWidth={1.5} className={className} aria-hidden="true" />;
  }
};
