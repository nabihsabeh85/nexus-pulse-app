'use client';

import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { COLORS } from '../theme';
import type { CacheRateItem } from '../types';

export function CacheHitChart({ data }: { data: CacheRateItem[] }) {
  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="cacheType" tick={{ fill: COLORS.textMuted, fontSize: 10 }} />
          <YAxis tick={{ fill: COLORS.textMuted, fontSize: 12 }} />
          <Tooltip
            contentStyle={{ background: COLORS.surface, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }}
            labelStyle={{ color: COLORS.textPrimary }}
          />
          <Legend />
          <Bar dataKey="hits" name="Hits" fill={COLORS.green} radius={[4, 4, 0, 0]} />
          <Bar dataKey="misses" name="Misses" fill={COLORS.red} radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
