import {
  Bell,
  Clock,
  Code2,
  Database,
  GitBranch,
  Globe,
  Mail,
  ShieldCheck,
  Users,
  Webhook,
} from 'lucide-react';
import { NodeCategory, NodeKind } from '../types/workflow';

export function NodeKindIcon({
  kind,
  className = 'w-4 h-4',
}: {
  kind: NodeKind;
  className?: string;
}) {
  switch (kind) {
    case 'webhook':
      return <Webhook className={className} aria-hidden="true" />;
    case 'cron':
      return <Clock className={className} aria-hidden="true" />;
    case 'validate':
      return <ShieldCheck className={className} aria-hidden="true" />;
    case 'if-router':
      return <GitBranch className={className} aria-hidden="true" />;
    case 'assign':
      return <Users className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'http':
      return <Globe className={className} aria-hidden="true" />;
    case 'postgres':
      return <Database className={className} aria-hidden="true" />;
    case 'alert':
      return <Bell className={className} aria-hidden="true" />;
    case 'email':
      return <Mail className={className} aria-hidden="true" />;
  }
}

export const CATEGORY_STRIP_COLOR: Record<NodeCategory, string> = {
  trigger: 'bg-accent',
  logic: 'bg-ink-subtle',
  code: 'bg-ink-muted',
  integration: 'bg-line-strong',
};
