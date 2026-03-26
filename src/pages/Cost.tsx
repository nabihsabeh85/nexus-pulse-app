'use client';

import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import { DollarSign, Coins, TrendingUp, BarChart3 } from 'lucide-react';
import { COLORS } from '../theme';
import { Card, KPICard, PageHeader, TitleWithInfo } from '../components/ui';
import { useApiData } from '../hooks/useApiData';
import { fmtDate, fmtTokens, fmtCurrency } from '../utils/formatters';

export default function Cost() {
  const { data, loading } = useApiData();
  const c = data.cost;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p style={{ color: COLORS.textMuted }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Cost & Token Usage" subtitle="Token consumption, estimated cost, and context utilization" icon={DollarSign} />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Tokens Today" value={fmtTokens(c?.tokensToday ?? 0)} subtitle="Prompt + completion" icon={Coins} delay={100} />
        <KPICard title="Cost Today" value={fmtCurrency(c?.costToday ?? 0)} subtitle="Estimated USD" icon={DollarSign} delay={200} />
        <KPICard title="Avg Cost/Turn" value={fmtCurrency(c?.avgCostPerTurn ?? 0)} subtitle="Per chat turn" icon={TrendingUp} delay={300} />
        <KPICard title="Avg Context Util" value={`${((c?.avgContextUtil ?? 0) * 100).toFixed(1)}%`} subtitle="Context window usage" icon={BarChart3} delay={400} tooltip="Fraction of model context window used per turn." />
      </div>

      {/* Token time series */}
      <Card delay={500}>
        <TitleWithInfo tooltip="Daily prompt vs completion token usage (last 30 days).">Token Usage Over Time</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Stacked area: prompt vs completion</p>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={c?.tokenTimeSeries ?? []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: COLORS.textMuted, fontSize: 10 }} tickFormatter={fmtDate} />
              <YAxis tick={{ fill: COLORS.textMuted, fontSize: 12 }} />
              <Tooltip contentStyle={{ background: COLORS.surface, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Legend />
              <Area type="monotone" dataKey="prompt_tokens" name="Prompt" stackId="1" stroke={COLORS.cyan} fill={COLORS.cyan} fillOpacity={0.3} />
              <Area type="monotone" dataKey="completion_tokens" name="Completion" stackId="1" stroke={COLORS.purple} fill={COLORS.purple} fillOpacity={0.3} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Daily cost table */}
      <Card delay={600}>
        <TitleWithInfo tooltip="Daily aggregated cost and token counts.">Daily Cost Breakdown</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Last 30 days</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr style={{ color: COLORS.textMuted }}>
                <th className="text-left py-2 px-3 font-medium">Date</th>
                <th className="text-right py-2 px-3 font-medium">Turns</th>
                <th className="text-right py-2 px-3 font-medium">Tokens</th>
                <th className="text-right py-2 px-3 font-medium">Total Cost</th>
                <th className="text-right py-2 px-3 font-medium">Avg/Turn</th>
              </tr>
            </thead>
            <tbody>
              {(c?.costPerDay ?? []).slice(0, 15).map((row) => (
                <tr key={row.date} className="border-t border-white/5">
                  <td className="py-2 px-3" style={{ color: COLORS.textPrimary }}>{row.date}</td>
                  <td className="py-2 px-3 text-right" style={{ color: COLORS.textMuted }}>{row.turns}</td>
                  <td className="py-2 px-3 text-right" style={{ color: COLORS.cyan }}>{fmtTokens(row.total_tokens)}</td>
                  <td className="py-2 px-3 text-right" style={{ color: COLORS.green }}>{fmtCurrency(row.total_cost)}</td>
                  <td className="py-2 px-3 text-right" style={{ color: COLORS.textMuted }}>{fmtCurrency(row.avg_cost_per_turn)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Context utilization histogram */}
      <Card delay={700}>
        <TitleWithInfo tooltip="Distribution of context window utilization.">Context Utilization Distribution</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>How much of the context window is being used</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={c?.contextUtilBins ?? []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="range" tick={{ fill: COLORS.textMuted, fontSize: 10 }} />
              <YAxis tick={{ fill: COLORS.textMuted, fontSize: 12 }} />
              <Tooltip contentStyle={{ background: COLORS.surface, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Bar dataKey="count" fill={COLORS.purple} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
