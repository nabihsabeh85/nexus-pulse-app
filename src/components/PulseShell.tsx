'use client';

import { MemoryRouter } from 'react-router-dom';
import { AppRouter } from '../routes/AppRouter';

export function PulseShell({ subPath = '' }: { subPath?: string }) {
  return (
    <MemoryRouter initialEntries={[subPath || '/']}>
      <AppRouter />
    </MemoryRouter>
  );
}
