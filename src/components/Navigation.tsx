'use client';

import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  Gauge,
  DollarSign,
  Globe,
  RefreshCw,
  Activity,
} from 'lucide-react';
import { COLORS } from '../theme';

const navItems = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/adoption', label: 'Adoption', icon: Users },
  { path: '/feedback', label: 'Feedback', icon: MessageSquare },
  { path: '/pipeline', label: 'Pipeline', icon: Gauge },
  { path: '/cost', label: 'Cost & Tokens', icon: DollarSign },
  { path: '/domains', label: 'Domains & Cache', icon: Globe },
];

export function Navigation({
  lastUpdated,
  isSyncing,
  onSync,
}: {
  lastUpdated: Date | null;
  isSyncing: boolean;
  onSync: () => void;
}) {
  const location = useLocation();
  const currentPage = navItems.find((i) => i.path === location.pathname);

  const fmtTime = (d: Date | null) => {
    if (!d) return 'Never';
    const diff = Math.floor((Date.now() - d.getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    return d.toLocaleTimeString();
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-white/10" style={{ background: COLORS.surface }}>
      <div className="max-w-7xl mx-auto px-6">
        {/* Top bar */}
        <div className="flex items-center justify-between py-4 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg" style={{ background: 'rgba(124,58,237,0.2)' }}>
              <Activity size={24} style={{ color: COLORS.purple }} />
            </div>
            <div>
              <h1 className="text-lg font-bold" style={{ color: COLORS.textPrimary }}>Nexus Pulse</h1>
              <p className="text-xs" style={{ color: COLORS.textMuted }}>Capstone Metrics & Telemetry</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-xs" style={{ color: COLORS.textMuted }}>Updated: {fmtTime(lastUpdated)}</div>
            <button
              onClick={onSync}
              disabled={isSyncing}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border ${isSyncing ? 'opacity-50 cursor-not-allowed' : 'hover:bg-white/10 active:scale-95'}`}
              style={{ borderColor: 'rgba(124,58,237,0.3)', color: COLORS.purple }}
            >
              <RefreshCw size={14} className={isSyncing ? 'animate-spin' : ''} />
              {isSyncing ? 'Syncing...' : 'Refresh'}
            </button>
            <div className="flex items-center gap-2 text-sm pl-4 border-l border-white/10">
              <span style={{ color: COLORS.textMuted }}>Dashboard</span>
              <span style={{ color: COLORS.textMuted }}>/</span>
              <span style={{ color: COLORS.purple }}>{currentPage?.label || 'Overview'}</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-1 py-2 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${isActive ? 'bg-white/10' : 'hover:bg-white/5'}`}
                style={{ color: isActive ? COLORS.purple : COLORS.textMuted }}
              >
                <Icon size={16} />
                {item.label}
              </NavLink>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
