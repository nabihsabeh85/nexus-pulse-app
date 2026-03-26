'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { Globe, Database, Search, Layers } from 'lucide-react';
import { COLORS } from '../theme';
import { Card, KPICard, PageHeader, TitleWithInfo } from '../components/ui';
import { CacheHitChart } from '../components/CacheHitChart';
import { useApiData } from '../hooks/useApiData';

export default function Domain() {
  const { data, loading } = useApiData();
  const d = data.domains;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-pink-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p style={{ color: COLORS.textMuted }}>Loading...</p>
        </div>
      </div>
    );
  }

  // Source blend pie data
  const blendData = Object.entries(d?.sourceBlend ?? {}).map(([source, count]) => ({
    source,
    count,
  }));

  return (
    <div className="space-y-8">
      <PageHeader title="Domain & Cache" subtitle="Agent combinations, retrieval quality, and cache hit rates" icon={Globe} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Domain Requests" value={d?.totalRequests ?? 0} subtitle="Last 7 days" icon={Globe} delay={100} />
        <KPICard title="Avg Retrieval Score" value={(d?.avgRetrievalScore ?? 0).toFixed(3)} subtitle="Mean score" icon={Search} delay={200} tooltip="Average mean_score across all domain agents." />
        <KPICard title="Avg Pipeline Latency" value={`${(d?.avgPipelineLatency ?? 0).toFixed(0)}ms`} subtitle="Classify + retrieve + merge" icon={Layers} delay={300} />
        <KPICard title="Source Blend" value={blendData.length > 0 ? `${blendData.length} sources` : 'N/A'} subtitle="PG vs Azure" icon={Database} delay={400} />
      </div>

      {/* Agent combos */}
      <Card delay={500}>
        <TitleWithInfo tooltip="Which domain agent combinations fire together most frequently.">Agent Combo Frequency</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Last 7 days</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d?.agentCombos ?? []} layout="vertical" margin={{ top: 10, right: 10, left: 100, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis type="number" tick={{ fill: COLORS.textMuted, fontSize: 12 }} />
              <YAxis type="category" dataKey="combo" tick={{ fill: COLORS.textMuted, fontSize: 10 }} width={90} />
              <Tooltip contentStyle={{ background: COLORS.surface, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Bar dataKey="count" fill={COLORS.pink} radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Retrieval quality by domain */}
      <Card delay={600}>
        <TitleWithInfo tooltip="Top score and mean score per domain agent.">Retrieval Quality by Domain</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Grouped bar: top_score vs mean_score</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={d?.retrievalQuality ?? []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="domain" tick={{ fill: COLORS.textMuted, fontSize: 10 }} />
              <YAxis tick={{ fill: COLORS.textMuted, fontSize: 12 }} domain={[0, 1]} />
              <Tooltip contentStyle={{ background: COLORS.surface, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Legend />
              <Bar dataKey="avg_top_score" name="Top Score" fill={COLORS.cyan} radius={[4, 4, 0, 0]} />
              <Bar dataKey="avg_mean_score" name="Mean Score" fill={COLORS.orange} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Source blend */}
      <Card delay={650}>
        <TitleWithInfo tooltip="Retrieval result count by source backend (pg vs azure).">Retrieval Source Blend</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>PG vs Azure Search</p>
        {blendData.length > 0 ? (
          <div className="flex gap-6 justify-center">
            {blendData.map((s) => (
              <div key={s.source} className="text-center p-6 rounded-lg" style={{ background: 'rgba(255,255,255,0.03)' }}>
                <p className="text-3xl font-bold" style={{ color: s.source === 'pg' ? COLORS.cyan : COLORS.purple }}>{s.count}</p>
                <p className="text-sm mt-1" style={{ color: COLORS.textMuted }}>{s.source.toUpperCase()}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <p className="text-sm" style={{ color: COLORS.textMuted }}>No source blend data available.</p>
          </div>
        )}
      </Card>

      {/* Cache hit rates */}
      <Card delay={700}>
        <TitleWithInfo tooltip="Cache hit rates by cache type (7 types from Capstone OTel).">Cache Hit Rates</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Hits vs misses by cache type</p>
        {(d?.cacheRates ?? []).length > 0 ? (
          <>
            <CacheHitChart data={d?.cacheRates ?? []} />
            <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {(d?.cacheRates ?? []).map((cr) => (
                <div key={cr.cacheType} className="p-3 rounded-lg text-center" style={{ background: 'rgba(255,255,255,0.03)' }}>
                  <p className="text-xs" style={{ color: COLORS.textMuted }}>{cr.cacheType}</p>
                  <p className="text-xl font-bold mt-1" style={{ color: cr.hitRate >= 50 ? COLORS.green : COLORS.red }}>{cr.hitRate}%</p>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="h-32 flex items-center justify-center rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <p className="text-sm" style={{ color: COLORS.textMuted }}>Cache metrics from Azure Monitor not available yet.</p>
          </div>
        )}
      </Card>
    </div>
  );
}
