import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import fs from 'fs';
import { createRequire } from 'module';

const frameworkRoot = path.resolve(__dirname, '../NexusOSFramework/packages');
const hasLocalFramework = fs.existsSync(frameworkRoot);
const require = createRequire(import.meta.url);

function resolveFrameworkDeps() {
  return {
    name: 'resolve-framework-deps',
    resolveId(source: string, importer: string | undefined) {
      if (!hasLocalFramework) return null;
      if (!importer || !importer.includes('NexusOSFramework')) return null;
      if (source.startsWith('.') || source.startsWith('/')) return null;
      if (source.startsWith('@nexus-os/')) return null;
      try {
        return require.resolve(source);
      } catch {
        return null;
      }
    },
  };
}

const frameworkAliases = hasLocalFramework
  ? {
      '@nexus-os/core': path.join(frameworkRoot, 'core/src/index.ts'),
      '@nexus-os/ui': path.join(frameworkRoot, 'ui/src/index.ts'),
      '@nexus-os/chat-kit': path.join(frameworkRoot, 'chat-kit/src/index.ts'),
      '@nexus-os/runtime': path.join(frameworkRoot, 'runtime/src/index.ts'),
    }
  : {};

export default defineConfig({
  plugins: [resolveFrameworkDeps(), react()],
  root: 'dev',
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      ...frameworkAliases,
    },
  },
  server: {
    proxy: {
      '/api': 'http://localhost:8000',
    },
    fs: {
      allow: ['.', ...(hasLocalFramework ? [frameworkRoot] : [])],
    },
  },
});
