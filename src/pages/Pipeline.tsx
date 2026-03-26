'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine,
} from 'recharts';
import { Gauge, AlertTriangle, Zap, Clock } from 'lucide-react';
import { COLORS } from '../theme';
import { Card, KPICard, Badge, PageHeader, TitleWithInfo } from '../components/ui';
import { WaterfallChart } from '../components/WaterfallChart';
import { useApiData } from '../hooks/useApiData';
import { fmtMs } from '../utils/formatters';
import type { WaterfallPhases } from '../types';

export default function Pipeline() {
  const { data, loading } = useApiData();
  const pl = data.pipeline;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-orange-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p style={{ color: COLORS.textMuted }}>Loading...</p>
        </div>
      </div>
    );
  }

  const latencyData = (pl?.latencyBins ?? []).map((b) => ({
    range: `${(b.bucket - 1) * 1000}-${b.bucket * 1000}`,
    count: b.count,
  }));

  return (
    <div className="space-y-8">
      <PageHeader
        title="Pipeline Performance"
        subtitle="Waterfall timing, TTFT percentiles, and error breakdown"
        icon={Gauge}
        badge={
          <Badge variant={(pl?.errorRate ?? 0) < 1 ? 'success' : 'danger'}>
            <AlertTriangle size={12} /> {pl?.errorRate ?? 0}% error rate
          </Badge>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="p50 TTFT" value={fmtMs(pl?.ttft?.p50 ?? 0)} subtitle="Median" icon={Zap} delay={100} tooltip="50th percentile time to first token." />
        <KPICard title="p95 TTFT" value={fmtMs(pl?.ttft?.p95 ?? 0)} subtitle="95th percentile" icon={Clock} delay={200} tooltip="95th percentile time to first token." />
        <KPICard title="p99 TTFT" value={fmtMs(pl?.ttft?.p99 ?? 0)} subtitle="99th percentile" icon={Clock} delay={300} tooltip="99th percentile time to first token." />
        <KPICard title="Error Rate" value={`${pl?.errorRate ?? 0}%`} subtitle="Last 7 days" icon={AlertTriangle} trend={(pl?.errorRate ?? 0) < 1 ? 'positive' : 'negative'} trendLabel={(pl?.errorRate ?? 0) < 1 ? 'Healthy' : 'Elevated'} delay={400} />
      </div>

      {/* Waterfall */}
      <Card delay={500}>
        <TitleWithInfo tooltip="Average time spent in each pipeline phase (last 7 days).">Pipeline Waterfall</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Average phase durations</p>
        <WaterfallChart phases={(pl?.waterfall ?? {}) as WaterfallPhases} />
      </Card>

      {/* Latency histogram */}
      <Card delay={600}>
        <TitleWithInfo tooltip="Distribution of total response latency with p50/p95/p99 reference lines.">Latency Distribution</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Response time histogram (last 7 days)</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={latencyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="range" tick={{ fill: COLORS.textMuted, fontSize: 9 }} />
              <YAxis tick={{ fill: COLORS.textMuted, fontSize: 12 }} />
              <Tooltip contentStyle={{ background: COLORS.surface, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Bar dataKey="count" fill={COLORS.orange} radius={[4, 4, 0, 0]} />
              {pl?.ttft?.p50 && <ReferenceLine x={`${Math.floor((pl.ttft.p50 - 1) / 1000) * 1000}-${Math.ceil(pl.ttft.p50 / 1000) * 1000}`} stroke={COLORS.green} strokeDasharray="3 3" label={{ value: 'p50', fill: COLORS.green, fontSize: 10 }} />}
              {pl?.ttft?.p95 && <ReferenceLine x={`${Math.floor((pl.ttft.p95 - 1) / 1000) * 1000}-${Math.ceil(pl.ttft.p95 / 1000) * 1000}`} stroke={COLORS.cyan} strokeDasharray="3 3" label={{ value: 'p95', fill: COLORS.cyan, fontSize: 10 }} />}
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Error breakdown */}
      <Card delay={700}>
        <TitleWithInfo tooltip="LLM errors grouped by type.">Error Breakdown</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Last 7 days</p>
        {(pl?.errors ?? []).length > 0 ? (
          <div className="space-y-3">
            {(pl?.errors ?? []).map((e) => (
              <div key={e.error_type} className="flex items-center gap-3">
                <span className="text-xs w-40 text-right shrink-0" style={{ color: COLORS.textMuted }}>{e.error_type}</span>
                <div className="flex-1 h-6 rounded overflow-hidden" style={{ background: 'rgba(255,255,255,0.05)' }}>
                  <div className="h-full rounded" style={{ width: `${(e.count / Math.max(...(pl?.errors ?? []).map((x) => x.count), 1)) * 100}%`, background: COLORS.red }} />
                </div>
                <span className="text-xs font-mono w-10 text-right" style={{ color: COLORS.textPrimary }}>{e.count}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <p className="text-sm" style={{ color: COLORS.textMuted }}>No errors recorded.</p>
          </div>
        )}
      </Card>
    </div>
  );
}
