import { useEffect, useState } from 'react';
import { Play, Trash2 } from 'lucide-react';
import { WorkflowNode } from '../types/workflow';
import { executeNodeScript } from '../utils/dag';
import {
  Button,
  CopyableValue,
  OverlaySurface,
  StatusBadge,
  useInlineActionState,
  useRetainedValue,
} from './ui';

export interface NodeConfigModalProps {
  node: WorkflowNode | null;
  seedInput: Record<string, unknown>[];
  readOnly: boolean;
  onClose: () => void;
  onSave: (updated: WorkflowNode) => void;
  onDelete: (nodeId: string) => void;
}

const DEFAULT_SAMPLE_CODE = `return items.map((item) => ({\n  ...item,\n  checkedBy: 'FLOWFORGE',\n}));`;

export function NodeConfigModal({
  node,
  seedInput,
  readOnly,
  onClose,
  onSave,
  onDelete,
}: NodeConfigModalProps) {
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [code, setCode] = useState(DEFAULT_SAMPLE_CODE);
  const [conditionField, setConditionField] = useState('netTotalVnd');
  const [conditionThreshold, setConditionThreshold] = useState(5000000);
  const [testOutput, setTestOutput] = useState<string>('');
  const [testError, setTestError] = useState<string>('');
  const [testMeta, setTestMeta] = useState<{ ms: number; count: number } | null>(null);
  const testState = useInlineActionState();

  useEffect(() => {
    if (!node) return;
    setTitle(node.title);
    setSubtitle(node.subtitle);
    setEndpoint(node.endpoint ?? '');
    setCode(node.code ?? DEFAULT_SAMPLE_CODE);
    setConditionField(node.conditionField ?? 'netTotalVnd');
    setConditionThreshold(node.conditionThreshold ?? 5000000);
    setTestOutput(
      node.outputItems ? JSON.stringify(node.outputItems, null, 2) : ''
    );
    setTestError(node.errorMessage ?? '');
    setTestMeta(
      node.durationMs !== undefined && node.itemCount !== undefined
        ? { ms: node.durationMs, count: node.itemCount }
        : null
    );
    testState.setState('idle');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node?.id]);

  const displayNode = useRetainedValue(node);
  const inputPayload =
    displayNode?.inputItems && displayNode.inputItems.length > 0
      ? displayNode.inputItems
      : seedInput;

  const handleRunSingleNode = () => {
    if (!node) return;
    testState.setState('loading');
    setTestError('');

    window.setTimeout(() => {
      if (node.kind === 'code') {
        const res = executeNodeScript(code, inputPayload);
        if (res.ok) {
          setTestOutput(JSON.stringify(res.items, null, 2));
          setTestMeta({ ms: res.durationMs, count: res.items.length });
          testState.flash('success');
        } else {
          setTestError(res.error);
          setTestMeta({ ms: res.durationMs, count: 0 });
          testState.flash('error');
        }
      } else if (node.kind === 'if-router') {
        const matched = inputPayload.filter(
          (row) => Number(row[conditionField] ?? 0) > conditionThreshold
        );
        const rest = inputPayload.filter(
          (row) => Number(row[conditionField] ?? 0) <= conditionThreshold
        );
        const out = { trueBranch: matched, falseBranch: rest };
        setTestOutput(JSON.stringify(out, null, 2));
        setTestMeta({ ms: 11, count: inputPayload.length });
        testState.flash('success');
      } else {
        const enriched = inputPayload.map((item) => ({
          ...item,
          _node: title.trim() || node.title,
          _status: 'ok',
        }));
        setTestOutput(JSON.stringify(enriched, null, 2));
        setTestMeta({ ms: 24, count: enriched.length });
        testState.flash('success');
      }
    }, 260);
  };

  const handleCommit = () => {
    if (!node) return;
    let parsedOut: Record<string, unknown>[] | undefined = node.outputItems;
    if (testOutput.trim()) {
      try {
        const p = JSON.parse(testOutput);
        if (Array.isArray(p)) parsedOut = p as Record<string, unknown>[];
      } catch {
        // Keep previous outputItems
      }
    }
    onSave({
      ...node,
      title: title.trim() || node.title,
      subtitle: subtitle.trim() || node.subtitle,
      endpoint: endpoint.trim() || undefined,
      code: node.kind === 'code' ? code : node.code,
      conditionField: node.kind === 'if-router' ? conditionField : node.conditionField,
      conditionThreshold:
        node.kind === 'if-router' ? Number(conditionThreshold) || 0 : node.conditionThreshold,
      outputItems: parsedOut,
      durationMs: testMeta?.ms ?? node.durationMs,
      itemCount: testMeta?.count ?? node.itemCount,
      errorMessage: testError || undefined,
      status: testError ? 'bad' : testMeta ? 'ok' : node.status,
    });
    onClose();
  };

  return (
    <OverlaySurface
      open={Boolean(node)}
      onClose={onClose}
      title={displayNode ? displayNode.title : 'Cấu hình Node'}
      subtitle={displayNode ? `Node ID: ${displayNode.id} · Loại: ${displayNode.kind}` : undefined}
      placement="modal-center"
      maxWidthClass="max-w-[780px]"
      footer={
        <>
          {!readOnly && displayNode && (
            <Button
              variant="danger"
              icon={<Trash2 className="w-3.5 h-3.5" />}
              onClick={() => {
                onDelete(displayNode.id);
                onClose();
              }}
              className="mr-auto"
            >
              Xóa node
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>
            Đóng
          </Button>
          <Button variant="primary" disabled={readOnly} onClick={handleCommit}>
            Lưu cấu hình
          </Button>
        </>
      }
    >
      {displayNode && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-muted">Tên hiển thị</span>
              <input
                type="text"
                value={title}
                disabled={readOnly}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-11 sm:h-9 rounded-md border border-line bg-inset px-3 text-base sm:text-sm text-ink focus:border-accent focus:outline-none disabled:opacity-60"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-muted">Mô tả ngắn</span>
              <input
                type="text"
                value={subtitle}
                disabled={readOnly}
                onChange={(e) => setSubtitle(e.target.value)}
                className="w-full h-11 sm:h-9 rounded-md border border-line bg-inset px-3 text-base sm:text-sm text-ink focus:border-accent focus:outline-none disabled:opacity-60"
              />
            </label>
          </div>

          {displayNode.endpoint !== undefined && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">Endpoint / Kết nối</span>
                {endpoint && (
                  <CopyableValue value={endpoint} label="Sao chép URI" className="text-xs text-ink-subtle" />
                )}
              </div>
              <input
                type="text"
                value={endpoint}
                disabled={readOnly}
                onChange={(e) => setEndpoint(e.target.value)}
                className="w-full h-11 sm:h-9 rounded-md border border-line bg-inset px-3 font-mono text-base sm:text-xs text-ink focus:border-accent focus:outline-none disabled:opacity-60"
              />
            </div>
          )}

          {displayNode.kind === 'if-router' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-ink-muted">Trường so sánh</span>
                <input
                  type="text"
                  value={conditionField}
                  disabled={readOnly}
                  onChange={(e) => setConditionField(e.target.value)}
                  className="w-full h-11 sm:h-9 rounded-md border border-line bg-inset px-3 font-mono text-base sm:text-xs text-ink focus:border-accent focus:outline-none disabled:opacity-60"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-medium text-ink-muted">Ngưỡng lớn hơn (&gt;)</span>
                <input
                  type="number"
                  value={conditionThreshold}
                  disabled={readOnly}
                  onChange={(e) => setConditionThreshold(Number(e.target.value))}
                  className="w-full h-11 sm:h-9 rounded-md border border-line bg-inset px-3 font-mono tabular-nums text-base sm:text-xs text-ink focus:border-accent focus:outline-none disabled:opacity-60"
                />
              </label>
            </div>
          )}

          {displayNode.kind === 'code' && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-ink-muted">
                  Mã JavaScript / Node.js (biến đầu vào: items)
                </span>
                <Button
                  size="compact"
                  variant="secondary"
                  icon={<Play className="w-3.5 h-3.5 fill-current" />}
                  actionState={testState.state}
                  disabled={readOnly}
                  onClick={handleRunSingleNode}
                >
                  Chạy thử Node này
                </Button>
              </div>
              <textarea
                value={code}
                disabled={readOnly}
                onChange={(e) => setCode(e.target.value)}
                spellCheck={false}
                rows={7}
                className="w-full rounded-lg border border-line bg-inset px-3.5 py-2.5 font-mono text-base sm:text-[13px] text-ink leading-[1.55] focus:border-accent focus:outline-none ff-scroll disabled:opacity-60"
              />
            </div>
          )}

          {displayNode.kind !== 'code' && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-ink-muted">Kiểm thử dữ liệu đầu ra</span>
              <Button
                size="compact"
                variant="secondary"
                icon={<Play className="w-3.5 h-3.5 fill-current" />}
                actionState={testState.state}
                disabled={readOnly}
                onClick={handleRunSingleNode}
              >
                Chạy thử Node này
              </Button>
            </div>
          )}

          {testError && (
            <div className="rounded-lg border border-bad/40 bg-bad/10 px-3 py-2 text-xs text-bad font-mono leading-[1.45]">
              {testError}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center justify-between min-h-[28px]">
                <span className="text-xs font-medium text-ink-muted">Input JSON</span>
                <span className="font-mono text-[11px] tabular-nums text-ink-subtle">
                  {inputPayload.length} mục
                </span>
              </div>
              <pre className="h-[168px] overflow-auto rounded-lg border border-line bg-inset p-3 font-mono text-[11.5px] leading-[1.5] text-ink-muted ff-scroll">
                {JSON.stringify(inputPayload, null, 2)}
              </pre>
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between min-h-[28px]">
                <span className="text-xs font-medium text-ink-muted">Output JSON</span>
                {testMeta && (
                  <StatusBadge
                    status={testError ? 'bad' : 'ok'}
                    label={testError ? 'Lỗi' : `${testMeta.ms}ms · ${testMeta.count} mục`}
                  />
                )}
              </div>
              <pre className="h-[168px] overflow-auto rounded-lg border border-line bg-inset p-3 font-mono text-[11.5px] leading-[1.5] text-ink ff-scroll">
                {testOutput || '// Bấm "Chạy thử Node này" để xem kết quả'}
              </pre>
            </div>
          </div>
        </div>
      )}
    </OverlaySurface>
  );
}
