import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';

/**
 * Computes a deterministic short SHA-256 revision digest across curriculum
 * and syllabus source files so any lesson update forces a new Workbox
 * precache revision and invalidates stale curriculum caches on deployment.
 */
function computeCurriculumRevision(): string {
  const hash = crypto.createHash('sha256');
  const targetDirs = [
    path.resolve(process.cwd(), 'src/lib/curriculum'),
    path.resolve(process.cwd(), 'src/lib/syllabus'),
  ];

  const walkAndHash = (dirPath: string) => {
    if (!fs.existsSync(dirPath)) return;
    const entries = fs.readdirSync(dirPath, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
    for (const entry of entries) {
      const fullPath = path.join(dirPath, entry.name);
      if (entry.isDirectory()) {
        walkAndHash(fullPath);
      } else if (entry.isFile() && /\.(ts|tsx|json|md)$/.test(entry.name)) {
        const stat = fs.statSync(fullPath);
        hash.update(`${entry.name}:${stat.size}:${Math.floor(stat.mtimeMs)};`);
      }
    }
  };

  for (const dir of targetDirs) {
    walkAndHash(dir);
  }

  return hash.digest('hex').slice(0, 12);
}

const CURRICULUM_REVISION = computeCurriculumRevision();

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png'],
      manifest: {
        id: '/',
        name: 'Electronics Engineering Mentor',
        short_name: 'EE Mentor',
        description:
          'An AI-powered Electronics Engineering Mentor for learning, circuit analysis, practical lab tools, troubleshooting, and hardware design.',
        theme_color: '#020617', // slate-950
        background_color: '#020617', // slate-950
        display: 'standalone',
        orientation: 'any',
        categories: ['education', 'reference', 'productivity', 'utilities'],
        start_url: '/',
        scope: '/',
        icons: [
          {
            src: '/icon.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
          {
            src: '/icon.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        cacheId: `eem-pwa-${CURRICULUM_REVISION}`,
        cleanupOutdatedCaches: true,
        skipWaiting: true,
        clientsClaim: true,
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json,mjs}'],
        globIgnores: ['**/assets/aistudio/**', '**/books/*.pdf'],
        dontCacheBustURLsMatching: /\-[0-9a-fA-F]{8,}\.(js|css|mjs|woff2?)$/,
        maximumFileSizeToCacheInBytes: 60 * 1024 * 1024,
        navigateFallback: '/index.html',
        navigateFallbackDenylist: [/^\/api\//, /^\/books\//],
        manifestTransforms: [
          async (manifestEntries) => {
            const seenUrls = new Set<string>();
            const manifest = manifestEntries
              .filter((entry) => {
                if (seenUrls.has(entry.url)) return false;
                seenUrls.add(entry.url);
                return true;
              })
              .map((entry) => {
                if (
                  entry.url === 'index.html' ||
                  entry.url.endsWith('.html') ||
                  entry.url.includes('curriculum') ||
                  entry.url.includes('syllabus')
                ) {
                  return {
                    ...entry,
                    revision: `${entry.revision || 'rev'}-${CURRICULUM_REVISION}`,
                  };
                }
                return entry;
              });
            return { manifest, warnings: [] };
          },
        ],
        runtimeCaching: [
          {
            urlPattern: /^\/api\/.*/i,
            handler: 'NetworkOnly',
          },
          {
            urlPattern: ({ url }) =>
              /\/(curriculum|syllabus|lessons)\//i.test(url.pathname) ||
              url.pathname.endsWith('.json'),
            handler: 'NetworkFirst',
            options: {
              cacheName: `eem-curriculum-content-${CURRICULUM_REVISION}`,
              networkTimeoutSeconds: 3,
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 14, // 14 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^\/books\/.*\.pdf$/i,
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: `eem-textbooks-pdf-${CURRICULUM_REVISION}`,
              expiration: {
                maxEntries: 20,
                maxAgeSeconds: 60 * 60 * 24 * 30, // 30 days
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/cdn\.jsdelivr\.net\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'jsdelivr-math-engine-cache',
              expiration: {
                maxEntries: 30,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'gstatic-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365,
              },
              cacheableResponse: {
                statuses: [0, 200],
              },
            },
          },
        ],
      },
      devOptions: {
        enabled: true,
        type: 'module',
      },
    }),
  ],
  build: {
    rollupOptions: {
      output: {
        // Phase 4: content is split per chapter / folder-group / category
        // instead of three monolithic chunks (previously curriculum-content
        // was 1.23 MB and component-library-content 897 KB). The registries'
        // synchronous API is unchanged — every module is still statically
        // imported by its registry — but no single file exceeds ~500 KB and
        // each piece is cached/precached independently.
        manualChunks(id) {
          // Syllabus lesson data: one chunk per folder-group data file.
          const sylData = id.match(/\/src\/lib\/syllabus\/data\/folders(\d+)to(\d+)\.ts$/);
          if (sylData) {
            return `syllabus-folders-${sylData[1]}-${sylData[2]}`;
          }
          if (id.includes('/src/lib/syllabus/')) {
            return 'syllabus-content';
          }
          // Curriculum lesson data: one chunk per Stage-0 chapter.
          if (
            id.includes('/src/lib/curriculum/stage0/chapter1/') ||
            id.includes('/src/lib/curriculum/stage0/chapter1_intro')
          ) {
            return 'curriculum-ch1';
          }
          if (
            id.includes('/src/lib/curriculum/stage0/chapter2/') ||
            id.includes('/src/lib/curriculum/stage0/chapter2_quantities')
          ) {
            return 'curriculum-ch2';
          }
          if (
            id.includes('/src/lib/curriculum/stage0/chapter3/') ||
            id.includes('/src/lib/curriculum/stage0/chapter3_circuits')
          ) {
            return 'curriculum-ch3';
          }
          if (
            id.includes('/src/lib/curriculum/stage0/') ||
            id.includes('/src/lib/curriculum/curriculumData')
          ) {
            return 'curriculum-content';
          }
          // Component Library lesson data: one chunk per category.
          if (id.includes('/src/lib/componentLibrary/chapters/resistors/')) {
            return 'component-resistors';
          }
          if (id.includes('/src/lib/componentLibrary/chapters/capacitors/')) {
            return 'component-capacitors';
          }
          if (id.includes('/src/lib/componentLibrary/chapters/inductors/')) {
            return 'component-inductors';
          }
          return undefined;
        },
      },
    },
  },
  resolve: {
    dedupe: ['react', 'react-dom'],
  },
  optimizeDeps: {
    include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
  },
  server: {
    port: 3000,
    host: '0.0.0.0',
    hmr: false,
  },
});

