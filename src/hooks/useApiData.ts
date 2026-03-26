'use client';

import { useState, useEffect, useCallback } from 'react';
import type { DashboardData } from '../types';

const POLL_INTERVAL = 5 * 60 * 1000; // 5 minutes

let _apiBase = '';

/** Call once at app init to set the API base (e.g. '/api/pulse' in shell mode). */
export function setApiBase(base: string) {
  _apiBase = base.replace(/\/+$/, '');
}

async function fetchJson<T>(path: string): Promise<T> {
  const res = await fetch(`${_apiBase}${path}`);
  if (!res.ok) throw new Error(`${path}: ${res.status}`);
  return res.json();
}

export function useApiData() {
  const [data, setData] = useState<DashboardData>({
    overview: null,
    adoption: null,
    feedback: null,
    pipeline: null,
    cost: null,
    domains: null,
    status: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);

  const fetchAllData = useCallback(async () => {
    try {
      const [overview, adoption, feedback, pipeline, cost, domains, status] = await Promise.all([
        fetchJson('/api/overview'),
        fetchJson('/api/adoption'),
        fetchJson('/api/feedback'),
        fetchJson('/api/pipeline'),
        fetchJson('/api/cost'),
        fetchJson('/api/domains'),
        fetchJson('/api/status'),
      ]);
      setData({ overview, adoption, feedback, pipeline, cost, domains, status } as DashboardData);
      setLastUpdated(new Date());
      setError(null);
    } catch (err) {
      console.error('Failed to fetch dashboard data:', err);
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  const triggerSync = useCallback(async (full = false) => {
    setIsSyncing(true);
    try {
      const res = await fetch(`${_apiBase}/api/sync?full=${full}`, { method: 'POST' });
      if (!res.ok) throw new Error('Sync failed');
      await fetchAllData();
    } catch (err) {
      console.error('Sync failed:', err);
      setError(err instanceof Error ? err.message : 'Sync failed');
    } finally {
      setIsSyncing(false);
    }
  }, [fetchAllData]);

  useEffect(() => { fetchAllData(); }, [fetchAllData]);
  useEffect(() => {
    const id = setInterval(fetchAllData, POLL_INTERVAL);
    return () => clearInterval(id);
  }, [fetchAllData]);

  return { data, loading, error, lastUpdated, isSyncing, refetch: fetchAllData, triggerSync };
}
