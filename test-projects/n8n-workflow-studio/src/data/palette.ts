import { NodeCategory, PaletteItem } from '../types/workflow';

export interface PaletteGroup {
  id: NodeCategory;
  label: string;
  items: PaletteItem[];
}

export const PALETTE_GROUPS: PaletteGroup[] = [
  {
    id: 'trigger',
    label: 'Trigger',
    items: [
      {
        kind: 'webhook',
        category: 'trigger',
        title: 'Webhook HTTP',
        subtitle: 'POST JSON',
        defaultEndpoint: 'https://hooks.flowforge.vn/v1/ingest/custom',
      },
      {
        kind: 'cron',
        category: 'trigger',
        title: 'Lịch Cron',
        subtitle: '0 18 * * 1-6',
      },
    ],
  },
  {
    id: 'logic',
    label: 'Logic & Nhánh',
    items: [
      {
        kind: 'validate',
        category: 'logic',
        title: 'Validate JSON',
        subtitle: 'Kiểm tra schema',
      },
      {
        kind: 'if-router',
        category: 'logic',
        title: 'IF / Router Nhánh',
        subtitle: 'True / False',
        conditionField: 'totalVnd',
        conditionThreshold: 5000000,
      },
      {
        kind: 'assign',
        category: 'logic',
        title: 'Phân Công Nhóm',
        subtitle: 'Định tuyến SLA',
      },
    ],
  },
  {
    id: 'code',
    label: 'Code Node.js',
    items: [
      {
        kind: 'code',
        category: 'code',
        title: 'Node.js Script',
        subtitle: 'return items.map(...)',
        defaultCode: `return items.map((item) => ({\n  ...item,\n  processedAt: '2026-12-25T20:10:00+07:00',\n  normalized: true,\n}));`,
      },
    ],
  },
  {
    id: 'integration',
    label: 'Tích hợp HTTP & DB',
    items: [
      {
        kind: 'http',
        category: 'integration',
        title: 'HTTP Request',
        subtitle: 'REST API GET/POST',
        defaultEndpoint: 'https://api.flowforge.internal/v2/records',
      },
      {
        kind: 'postgres',
        category: 'integration',
        title: 'Lưu PostgreSQL',
        subtitle: 'UPSERT records',
        defaultEndpoint: 'postgres://prod-db.flowforge.vn:5432/ops',
      },
      {
        kind: 'alert',
        category: 'integration',
        title: 'Zalo / Slack Alert',
        subtitle: 'Kênh vận hành',
        defaultEndpoint: 'https://oa.zalo.me/hooks/ops-vip-channel',
      },
      {
        kind: 'email',
        category: 'integration',
        title: 'Gửi Email Xác Nhận',
        subtitle: 'SMTP Template',
        defaultEndpoint: 'smtp://mailer.flowforge.vn:587',
      },
    ],
  },
];

export const CATEGORY_LABELS: Record<NodeCategory, string> = {
  trigger: 'Trigger',
  logic: 'Logic',
  code: 'Code JS',
  integration: 'Tích hợp',
};
