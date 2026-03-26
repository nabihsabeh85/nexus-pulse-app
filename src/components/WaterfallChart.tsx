'use client';

import { COLORS } from '../theme';
import type { WaterfallPhases } from '../types';

const PHASE_LABELS: Record<string, string> = {
  cf_prestream: 'Content Filter',
  memory_preload: 'Memory Preload',
  mode_classification: 'Mode Classification',
  domain_classification: 'Domain Classification',
  domain_retrieval: 'Domain Retrieval',
  graph_enrichment: 'Graph Enrichment',
  prompt_composition: 'Prompt Composition',
  llm_ttft: 'LLM TTFT',
};

const PHASE_COLORS = [
  COLORS.purple, COLORS.cyan, COLORS.orange, COLORS.pink,
  COLORS.green, '#EAB308', COLORS.red, '#3B82F6',
];

export function WaterfallChart({ phases }: { phases: WaterfallPhases }) {
  const entries = Object.entries(phases).filter(([, v]) => v != null && v > 0);
  const maxVal = Math.max(...entries.map(([, v]) => v), 1);

  return (
    <div className="space-y-3">
      {entries.map(([key, value], i) => (
        <div key={key} className="flex items-center gap-3">
          <span className="text-xs w-36 text-right shrink-0" style={{ color: COLORS.textMuted }}>
            {PHASE_LABELS[key] || key}
          </span>
          <div className="flex-1 h-6 rounded overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <div
              className="h-full rounded transition-all duration-700"
              style={{ width: `${(value / maxVal) * 100}%`, background: PHASE_COLORS[i % PHASE_COLORS.length] }}
            />
          </div>
          <span className="text-xs font-mono w-16 text-right" style={{ color: COLORS.textPrimary }}>
            {value.toFixed(1)}ms
          </span>
        </div>
      ))}
    </div>
  );
}
