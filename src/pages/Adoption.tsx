'use client';

import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { Users, UserCheck, Target, BarChart3, Clock, Calendar, Download } from 'lucide-react';
import { COLORS } from '../theme';
import { Card, KPICard, Badge, PageHeader, TitleWithInfo } from '../components/ui';
import { useApiData } from '../hooks/useApiData';
import { downloadCSV } from '../utils/csv';
import { fmtDate, fmtMs } from '../utils/formatters';

export default function Adoption() {
  const { data, loading } = useApiData();
  const ad = data.adoption;

  const handleExport = () => {
    const headers = ['Date', 'Query Count'];
    const rows = (ad?.queryTrend ?? []).map((d) => [d.date, d.count]);
    downloadCSV(headers, rows, `nexus-adoption-${new Date().toISOString().split('T')[0]}.csv`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-cyan-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p style={{ color: COLORS.textMuted }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Adoption & Engagement"
        subtitle={`Production usage metrics from ${(ad?.totalQueries ?? 0).toLocaleString()} total queries`}
        icon={Users}
        badge={
          <div className="flex items-center gap-2">
            <Badge variant={(ad?.stickiness ?? 0) > 25 ? 'success' : 'warning'}>
              <Target size={12} /> {ad?.stickiness ?? 0}% stickiness
            </Badge>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border hover:bg-white/10 active:scale-95"
              style={{ borderColor: 'rgba(34,211,238,0.3)', color: COLORS.cyan }}
            >
              <Download size={14} /> Export CSV
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Weekly Active Users" value={ad?.wau ?? 0} subtitle="Last 7 days" icon={UserCheck} delay={100} tooltip="Unique sessions in the past 7 days." />
        <KPICard title="Monthly Active Users" value={ad?.mau ?? 0} subtitle="Last 30 days" icon={Users} delay={200} tooltip="Unique sessions in the past 30 days." />
        <KPICard title="Stickiness" value={`${ad?.stickiness ?? 0}%`} subtitle="WAU / MAU ratio" icon={Target} trend={(ad?.stickiness ?? 0) > 25 ? 'positive' : 'negative'} trendLabel={(ad?.stickiness ?? 0) > 25 ? 'Above 25% target' : 'Below 25% target'} delay={300} tooltip="Higher = more engaged users." />
        <KPICard title="Queries per User" value={ad?.queriesPerUser ?? 0} subtitle="Avg per session" icon={BarChart3} delay={400} tooltip="Average queries per unique session." />
      </div>

      <Card delay={500}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <TitleWithInfo tooltip="Daily query volume over the past 30 days.">Daily Query Volume</TitleWithInfo>
            <p className="text-sm mt-1" style={{ color: COLORS.textMuted }}>Last 30 days</p>
          </div>
          <Badge><Calendar size={12} /> 30-day window</Badge>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ad?.queryTrend ?? []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: COLORS.textMuted, fontSize: 10 }} tickFormatter={fmtDate} />
              <YAxis tick={{ fill: COLORS.textMuted, fontSize: 12 }} />
              <Tooltip contentStyle={{ background: COLORS.surface, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} labelStyle={{ color: COLORS.textPrimary }} itemStyle={{ color: COLORS.cyan }} />
              <Bar dataKey="count" fill={COLORS.cyan} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card delay={600}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <TitleWithInfo tooltip="Average end-to-end response time.">Average Response Time</TitleWithInfo>
            <p className="text-sm mt-1" style={{ color: COLORS.textMuted }}>Pipeline latency</p>
          </div>
          <div className="p-3 rounded-lg" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <Clock size={24} style={{ color: COLORS.orange }} />
          </div>
        </div>
        <div className="text-center py-8">
          <p className="text-5xl font-extrabold tracking-tight" style={{ color: COLORS.textPrimary }}>
            {((ad?.avgResponseTimeMs ?? 0) / 1000).toFixed(1)}
            <span className="text-2xl font-normal" style={{ color: COLORS.textMuted }}>s</span>
          </p>
          <p className="text-sm mt-2" style={{ color: COLORS.textMuted }}>{fmtMs(ad?.avgResponseTimeMs ?? 0)} average</p>
        </div>
      </Card>
    </div>
  );
}
