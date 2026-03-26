import React from 'react';
import { Activity } from 'lucide-react';

import { PulseShell } from './components/PulseShell';

const PulseIcon = (props: { className?: string }) => React.createElement(Activity, props);

export const PulseApp = {
  id: 'pulse-app',
  name: 'Nexus Pulse',
  description: 'Capstone metrics & telemetry dashboard',
  icon: PulseIcon,
  version: '0.1.0',

  routes: [
    {
      path: '/pulse',
      component: PulseShell,
      nav: { label: 'Nexus Pulse', icon: PulseIcon, order: 30 },
      layout: 'full' as const,
    },
  ],

  manifest: {
    displayName: 'Nexus Pulse',
    version: '0.1.0',
    lastUpdated: '2026-03-25',
    team: 'Data & AI',
    tags: ['analytics', 'metrics', 'telemetry'],
    requiredParams: [
      {
        key: 'PULSE_BACKEND_URL',
        label: 'Pulse Backend URL',
        description: 'URL of the Nexus Pulse FastAPI backend',
        required: true,
        sensitive: false,
        defaultValue: 'http://localhost:8000',
      },
    ],
  },
};

export default PulseApp;
