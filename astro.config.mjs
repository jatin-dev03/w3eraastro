// @ts-check
import { defineConfig } from 'astro/config';
import path from 'node:path';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  integrations: [react()],
  output: 'static',
  trailingSlash: 'always',
  site: 'https://www.w3era.com',
  build: { format: 'directory' },
  vite: {
    plugins: [tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve('./src'),
        'next/link': path.resolve('./src/lib/next-shims/link.tsx'),
        'next/image': path.resolve('./src/lib/next-shims/image.tsx'),
        'next/navigation': path.resolve('./src/lib/next-shims/navigation.ts'),
        'next/dynamic': path.resolve('./src/lib/next-shims/dynamic.tsx'),
      },
    },
  },
});
