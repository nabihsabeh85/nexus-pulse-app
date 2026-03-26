'use client';

import { useState, useMemo } from 'react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import {
  MessageSquare, ThumbsUp, ThumbsDown, Search, Filter, ChevronDown, ChevronUp, Tag, X,
} from 'lucide-react';
import { COLORS } from '../theme';
import { Card, KPICard, Badge, PageHeader, TitleWithInfo } from '../components/ui';
import { useApiData } from '../hooks/useApiData';
import { fmtDate } from '../utils/formatters';

const TAG_COLORS: Record<string, { bg: string; text: string; border: string }> = {
  accurate: { bg: 'rgba(34,197,94,0.15)', text: '#22c55e', border: 'rgba(34,197,94,0.3)' },
  clear: { bg: 'rgba(59,130,246,0.15)', text: '#3b82f6', border: 'rgba(59,130,246,0.3)' },
  complete: { bg: 'rgba(34,211,238,0.15)', text: '#22d3ee', border: 'rgba(34,211,238,0.3)' },
  helpful: { bg: 'rgba(168,85,247,0.15)', text: '#a855f7', border: 'rgba(168,85,247,0.3)' },
  hallucination: { bg: 'rgba(239,68,68,0.15)', text: '#ef4444', border: 'rgba(239,68,68,0.3)' },
  incomplete: { bg: 'rgba(234,179,8,0.15)', text: '#eab308', border: 'rgba(234,179,8,0.3)' },
  confusing: { bg: 'rgba(251,146,60,0.15)', text: '#fb923c', border: 'rgba(251,146,60,0.3)' },
  wrong_source: { bg: 'rgba(244,63,94,0.15)', text: '#f43f5e', border: 'rgba(244,63,94,0.3)' },
  not_relevant: { bg: 'rgba(236,72,153,0.15)', text: '#ec4899', border: 'rgba(236,72,153,0.3)' },
  other: { bg: 'rgba(107,114,128,0.15)', text: '#9ca3af', border: 'rgba(107,114,128,0.3)' },
};

function getTagStyle(tag: string) {
  return TAG_COLORS[tag] ?? TAG_COLORS.other;
}

export default function Feedback() {
  const { data, loading } = useApiData();
  const fb = data.feedback;

  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterTag, setFilterTag] = useState('all');
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());
  const [displayCount, setDisplayCount] = useState(50);

  const tagData = useMemo(() => {
    const items = fb?.tagBreakdown ?? [];
    const total = items.reduce((s, i) => s + i.count, 0);
    return items.map((i) => ({
      ...i,
      percentage: total > 0 ? ((i.count / total) * 100).toFixed(1) : '0',
      style: getTagStyle(i.tag),
    }));
  }, [fb?.tagBreakdown]);

  const filtered = useMemo(() => {
    return (fb?.feedbackItems ?? []).filter((item) => {
      if (filterType === 'up' && item.rating !== 1) return false;
      if (filterType === 'down' && item.rating !== -1) return false;
      if (filterTag !== 'all' && !(item.feedback_tags ?? []).includes(filterTag)) return false;
      if (searchTerm && !(item.feedback_text ?? '').toLowerCase().includes(searchTerm.toLowerCase())) return false;
      return true;
    });
  }, [fb?.feedbackItems, filterType, filterTag, searchTerm]);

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

  const toggleRow = (key: string) => {
    const next = new Set(expandedRows);
    next.has(key) ? next.delete(key) : next.add(key);
    setExpandedRows(next);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        title="User Feedback Analysis"
        subtitle={`${fb?.summary?.total ?? 0} feedback items analyzed`}
        icon={MessageSquare}
        badge={
          <Badge variant={(fb?.summary?.positive_rate ?? 0) > 50 ? 'success' : 'danger'}>
            <ThumbsUp size={12} /> {fb?.summary?.positive_rate ?? 0}% positive
          </Badge>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard title="Total Feedback" value={fb?.summary?.total ?? 0} subtitle="Last 30 days" icon={MessageSquare} delay={100} />
        <KPICard title="Thumbs Up" value={fb?.summary?.thumbs_up ?? 0} subtitle={`${fb?.summary?.positive_rate ?? 0}% of total`} icon={ThumbsUp} trend="positive" trendLabel="Positive" delay={200} />
        <KPICard title="Thumbs Down" value={fb?.summary?.thumbs_down ?? 0} subtitle={`${(100 - (fb?.summary?.positive_rate ?? 0)).toFixed(1)}% of total`} icon={ThumbsDown} delay={300} />
        <KPICard title="Tags Used" value={tagData.length} subtitle="Distinct tags" icon={Filter} delay={400} />
      </div>

      {/* Tag cards */}
      <Card delay={500}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <TitleWithInfo tooltip="Pre-defined feedback tags from Capstone.">Feedback by Tag</TitleWithInfo>
            <p className="text-sm mt-1" style={{ color: COLORS.textMuted }}>Click to filter</p>
          </div>
          {filterTag !== 'all' && (
            <button onClick={() => setFilterTag('all')} className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-all hover:bg-white/10" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: COLORS.cyan }}>
              <X size={14} /> Clear filter
            </button>
          )}
        </div>
        {tagData.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
            {tagData.map((t) => (
              <button
                key={t.tag}
                onClick={() => setFilterTag(filterTag === t.tag ? 'all' : t.tag)}
                className={`p-4 rounded-xl text-left transition-all hover:scale-[1.02] ${filterTag === t.tag ? 'ring-2' : ''}`}
                style={{ background: t.style.bg, border: `1px solid ${filterTag === t.tag ? t.style.text : t.style.border}` }}
              >
                <div className="flex items-center gap-2 mb-2">
                  <Tag size={14} style={{ color: t.style.text }} />
                  <span className="text-xs font-medium truncate" style={{ color: t.style.text }}>{t.tag}</span>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold" style={{ color: t.style.text }}>{t.count}</span>
                  <span className="text-xs" style={{ color: COLORS.textMuted }}>({t.percentage}%)</span>
                </div>
                <div className="mt-2 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <div className="h-full rounded-full" style={{ width: `${t.percentage}%`, background: t.style.text }} />
                </div>
              </button>
            ))}
          </div>
        ) : (
          <div className="h-32 flex items-center justify-center rounded-xl" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <p className="text-sm" style={{ color: COLORS.textMuted }}>No tags available yet.</p>
          </div>
        )}
      </Card>

      {/* Trend */}
      <Card delay={600}>
        <TitleWithInfo tooltip="Feedback volume over time.">Feedback Trend</TitleWithInfo>
        <p className="text-sm mt-1 mb-6" style={{ color: COLORS.textMuted }}>Positive vs negative over last 30 days</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={fb?.trend ?? []} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: COLORS.textMuted, fontSize: 10 }} tickFormatter={fmtDate} />
              <YAxis tick={{ fill: COLORS.textMuted, fontSize: 12 }} />
              <Tooltip contentStyle={{ background: COLORS.surface, border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
              <Bar dataKey="positive" name="Positive" fill={COLORS.green} stackId="a" />
              <Bar dataKey="negative" name="Negative" fill={COLORS.red} stackId="a" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Feedback table */}
      <Card delay={700}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <TitleWithInfo tooltip="Filterable list of feedback items.">Feedback Details</TitleWithInfo>
            <p className="text-sm mt-1" style={{ color: COLORS.textMuted }}>
              Showing {Math.min(displayCount, filtered.length)} of {filtered.length} items
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: COLORS.textMuted }} />
              <input type="text" placeholder="Search feedback..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="pl-9 pr-4 py-2 rounded-lg text-sm w-48" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: COLORS.textPrimary }} />
            </div>
            <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="px-4 py-2 rounded-lg text-sm" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: COLORS.textPrimary }}>
              <option value="all">All Types</option>
              <option value="up">Thumbs Up</option>
              <option value="down">Thumbs Down</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          {filtered.slice(0, displayCount).map((item, idx) => {
            const key = `${idx}-${item.id}`;
            return (
              <div key={key} className="rounded-lg border border-white/5 overflow-hidden transition-all" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <div className="flex items-center gap-4 p-4 cursor-pointer hover:bg-white/5" onClick={() => toggleRow(key)}>
                  <div className="p-2 rounded-lg" style={{ background: item.rating === 1 ? 'rgba(34,197,94,0.15)' : 'rgba(239,68,68,0.15)' }}>
                    {item.rating === 1 ? <ThumbsUp size={16} style={{ color: COLORS.green }} /> : <ThumbsDown size={16} style={{ color: COLORS.red }} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm truncate" style={{ color: COLORS.textPrimary }}>{item.feedback_text || 'No comment'}</p>
                    <span className="text-xs" style={{ color: COLORS.textMuted }}>{new Date(item.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex gap-1 flex-wrap">
                    {(item.feedback_tags ?? []).map((t) => (
                      <span key={t} className="px-2 py-0.5 rounded-full text-xs" style={{ background: getTagStyle(t).bg, color: getTagStyle(t).text }}>{t}</span>
                    ))}
                  </div>
                  {expandedRows.has(key) ? <ChevronUp size={16} style={{ color: COLORS.textMuted }} /> : <ChevronDown size={16} style={{ color: COLORS.textMuted }} />}
                </div>
                {expandedRows.has(key) && (
                  <div className="px-4 pb-4 border-t border-white/5" style={{ background: 'rgba(0,0,0,0.2)' }}>
                    <div className="pt-4 space-y-3">
                      <div>
                        <p className="text-xs font-medium mb-1" style={{ color: COLORS.textMuted }}>Full Comment</p>
                        <p className="text-sm" style={{ color: COLORS.textPrimary }}>{item.feedback_text || 'No comment provided'}</p>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2">
                        <div><p className="text-xs" style={{ color: COLORS.textMuted }}>Turn ID</p><p className="text-sm font-mono" style={{ color: COLORS.textMuted }}>{item.turn_id}</p></div>
                        <div><p className="text-xs" style={{ color: COLORS.textMuted }}>Timestamp</p><p className="text-sm" style={{ color: COLORS.textPrimary }}>{new Date(item.created_at).toLocaleString()}</p></div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filtered.length > displayCount && (
          <div className="flex items-center justify-center gap-4 mt-6">
            <button onClick={() => setDisplayCount((p) => p + 50)} className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:bg-white/10" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: COLORS.textPrimary }}>Load More (+50)</button>
            <button onClick={() => setDisplayCount(filtered.length)} className="px-4 py-2 rounded-lg text-sm font-medium transition-all hover:bg-white/10" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: COLORS.cyan }}>Show All ({filtered.length})</button>
          </div>
        )}
      </Card>
    </div>
  );
}
