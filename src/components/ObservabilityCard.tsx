'use client';

import { ChevronRight } from 'lucide-react';
import { COLORS } from '../theme';
import { Card } from './ui';
import { ScoreRing } from './ScoreRing';

export function ObservabilityCard({
  title, score, icon: Icon, color, breakdown, onNavigate, delay = 0,
}: {
  title: string;
  score: number;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  color: string;
  breakdown: Record<string, string | number>;
  onNavigate?: () => void;
  delay?: number;
}) {
  const status = score >= 70
    ? { label: 'Healthy', color: COLORS.green }
    : score >= 50
      ? { label: 'Needs Attention', color: '#EAB308' }
      : { label: 'Action Required', color: COLORS.red };

  return (
    <Card delay={delay}>
      <div className="flex flex-col h-full">
        <div className="flex items-center gap-2 mb-3">
          <div className="p-2 rounded-lg" style={{ background: `${color}20` }}>
            <Icon size={18} style={{ color }} />
          </div>
          <div>
            <h3 className="font-semibold text-sm" style={{ color: COLORS.textPrimary }}>{title}</h3>
            <p className="text-xs" style={{ color: status.color }}>{status.label}</p>
          </div>
        </div>

        <div className="flex justify-center mb-3">
          <ScoreRing score={score} color={color} />
        </div>

        <div className="space-y-1 mb-3 flex-1">
          {Object.entries(breakdown).map(([key, value]) => (
            <div key={key} className="flex justify-between items-center">
              <span className="text-xs capitalize" style={{ color: COLORS.textMuted }}>
                {key.replace(/([A-Z])/g, ' $1').trim()}
              </span>
              <span className="text-xs font-medium" style={{ color: COLORS.textPrimary }}>{value}</span>
            </div>
          ))}
        </div>

        {onNavigate && (
          <button
            onClick={onNavigate}
            className="flex items-center justify-center gap-1 w-full py-2 rounded-lg transition-all hover:opacity-80"
            style={{ background: `${color}15`, color }}
          >
            <span className="text-xs font-medium">View Details</span>
            <ChevronRight size={14} />
          </button>
        )}
      </div>
    </Card>
  );
}
