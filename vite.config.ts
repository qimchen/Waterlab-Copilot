import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from "vite-tsconfig-paths";
import { traeBadgePlugin } from 'vite-plugin-trae-solo-badge';

// https://vite.dev/config/
export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 5173,
    fs: {
      // 允许加载项目外部依赖
      strict: false,
    },
    watch: {
      // 忽略 node_modules 与 pnpm store，避免文件监视器超限
      ignored: [
        '**/node_modules/**',
        '**/.pnpm-store/**',
        '**/dist/**',
        '**/.git/**',
      ],
      usePolling: false,
    },
  },
  optimizeDeps: {
    // 关闭 esbuild 持久化缓存以避免崩溃
    holdUntilCrawlEnd: true,
  },
  build: {
    sourcemap: 'hidden',
  },
  plugins: [
    react({
      babel: {
        plugins: [
          'react-dev-locator',
        ],
      },
    }),
    traeBadgePlugin({
      variant: 'dark',
      position: 'bottom-right',
      prodOnly: true,
      clickable: true,
      clickUrl: 'https://www.trae.ai/solo?showJoin=1',
      autoTheme: true,
      autoThemeTarget: '#root'
    }),
    tsconfigPaths()
  ],
})
