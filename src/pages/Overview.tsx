'use client';

import { useMemo } from 'react';
import {
  LayoutDashboard, Users, ThumbsUp, Clock, CheckCircle, AlertCircle,
} from 'lucide-react';
import { COLORS } from '../theme';
import { Card, Badge, PageHeader } from '../components/ui';
import { ObservabilityCard } from '../components/ObservabilityCard';
import { useApiData } from '../hooks/useApiData';

export default function Overview() {
  const { data, loading } = useApiData();
  const ov = data.overview;
  const adoption = data.adoption;
  const fb = data.feedback;

  const adoptionScore = useMemo(() => {
    const stickiness = ov?.stickiness ?? 0;
    const stickinessScore = Math.min(100, (stickiness / 50) * 100);
    const positiveRate = ov?.positiveRate ?? 0;
    const wau = ov?.wau ?? 0;
    const wauScore = Math.min(100, (wau / 150) * 100);
    const overall = stickinessScore * 0.4 + positiveRate * 0.3 + wauScore * 0.3;
    return {
      overall: Math.round(overall),
      breakdown: {
        wau: ov?.wau ?? 0,
        stickiness: `${stickiness.toFixed(1)}%`,
        positiveRate: `${positiveRate.toFixed(1)}%`,
      },
    };
  }, [ov]);

  const health = useMemo(() => {
    const avg = adoptionScore.overall;
    if (avg >= 70) return { label: 'All Systems Healthy', icon: CheckCircle, color: COLORS.green };
    if (avg >= 50) return { label: 'Needs Attention', icon: AlertCircle, color: '#EAB308' };
    return { label: 'Action Required', icon: AlertCircle, color: COLORS.red };
  }, [adoptionScore]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full mx-auto mb-4" />
          <p style={{ color: COLORS.textMuted }}>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Dashboard Overview"
        subtitle="Capstone chat metrics at a glance"
        icon={LayoutDashboard}
        badge={<Badge><Clock size={12} /> Updated: {new Date().toLocaleDateString()}</Badge>}
      />

      {/* Health Banner */}
      <Card delay={50}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl" style={{ background: `${health.color}20` }}>
              <health.icon size={24} style={{ color: health.color }} />
            </div>
            <div>
              <p className="text-sm" style={{ color: COLORS.textMuted }}>System Status</p>
              <p className="text-xl font-bold" style={{ color: health.color }}>{health.label}</p>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="text-center">
              <p className="text-xl font-bold" style={{ color: COLORS.cyan }}>{adoptionScore.overall}%</p>
              <p className="text-xs" style={{ color: COLORS.textMuted }}>Adoption</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-bold" style={{ color: COLORS.green }}>{ov?.positiveRate ?? 0}%</p>
              <p className="text-xs" style={{ color: COLORS.textMuted }}>Positive Feedback</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Observability Scores */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <ObservabilityCard
          title="User Adoption"
          score={adoptionScore.overall}
          icon={Users}
          color={COLORS.cyan}
          breakdown={adoptionScore.breakdown}
          delay={100}
        />
        <ObservabilityCard
          title="User Satisfaction"
          score={Math.round(ov?.positiveRate ?? 0)}
          icon={ThumbsUp}
          color={COLORS.green}
          breakdown={{
            total: ov?.feedbackTotal ?? 0,
            thumbsUp: ov?.thumbsUp ?? 0,
            thumbsDown: ov?.thumbsDown ?? 0,
          }}
          delay={150}
        />
      </div>

      {/* Divider */}
      <div className="flex items-center gap-4">
        <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.1)' }} />
        <span className="text-sm font-medium" style={{ color: COLORS.textMuted }}>Detailed Metrics</span>
        <div className="h-px flex-1" style={{ background: 'rgba(255,255,255,0.1)' }} />
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Queries', value: (ov?.totalQueries ?? 0).toLocaleString(), color: COLORS.textPrimary, sub: 'Last 30 days' },
          { label: 'Active Users', value: ov?.mau ?? 0, color: COLORS.cyan, sub: 'Monthly' },
          { label: 'Feedback', value: `${ov?.positiveRate ?? 0}%`, color: COLORS.green, sub: 'Positive' },
          { label: 'Stickiness', value: `${ov?.stickiness ?? 0}%`, color: COLORS.purple, sub: 'WAU/MAU ratio' },
        ].map((s, i) => (
          <Card key={s.label} delay={200 + i * 50}>
            <div className="text-center">
              <p className="text-sm" style={{ color: COLORS.textMuted }}>{s.label}</p>
              <p className="text-3xl font-bold mt-1" style={{ color: s.color }}>{s.value}</p>
              <p className="text-xs mt-1" style={{ color: COLORS.textMuted }}>{s.sub}</p>
            </div>
          </Card>
        ))}
      </div>

      {/* Adoption + Feedback summary cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card delay={400}>
          <div className="flex items-center gap-2 mb-4">
            <Users size={20} style={{ color: COLORS.cyan }} />
            <h3 className="font-semibold" style={{ color: COLORS.textPrimary }}>Adoption</h3>
          </div>
          <div className="space-y-4">
            {[
              ['WAU', adoption?.wau ?? 0],
              ['MAU', adoption?.mau ?? 0],
              ['Stickiness', `${adoption?.stickiness ?? 0}%`],
              ['Queries/User', adoption?.queriesPerUser ?? 0],
            ].map(([label, val]) => (
              <div key={label as string} className="flex justify-between items-center">
                <span className="text-sm" style={{ color: COLORS.textMuted }}>{label}</span>
                <span className="font-bold" style={{ color: COLORS.textPrimary }}>{val}</span>
              </div>
            ))}
          </div>
        </Card>
        <Card delay={450}>
          <div className="flex items-center gap-2 mb-4">
            <ThumbsUp size={20} style={{ color: COLORS.green }} />
            <h3 className="font-semibold" style={{ color: COLORS.textPrimary }}>Feedback</h3>
          </div>
          <div className="space-y-4">
            {[
              ['Total', fb?.summary?.total ?? 0, COLORS.textPrimary],
              ['Thumbs Up', fb?.summary?.thumbs_up ?? 0, COLORS.green],
              ['Thumbs Down', fb?.summary?.thumbs_down ?? 0, COLORS.red],
              ['Positive Rate', `${fb?.summary?.positive_rate ?? 0}%`, COLORS.green],
            ].map(([label, val, c]) => (
              <div key={label as string} className="flex justify-between items-center">
                <span className="text-sm" style={{ color: COLORS.textMuted }}>{label}</span>
                <span className="font-bold" style={{ color: c as string }}>{val}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
