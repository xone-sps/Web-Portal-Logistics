import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import path from 'path';

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  envPrefix: 'VITE_',

  // Build optimizations
  build: {
    // Chunk size warning limit
    chunkSizeWarningLimit: 1000,

    // Rollup options for better code splitting
    rollupOptions: {
      output: {
        // Manual chunks for better caching
        manualChunks: {
          // Vendor chunks
          'vue-vendor': ['vue', 'vue-router', 'pinia'],
          'ant-design': ['ant-design-vue'],
          'utils-vendor': ['dayjs', 'axios', 'lodash'],

          // Feature chunks
          // 'parcel-pages': [
          //   './src/pages/parcel/inboundParcel/InboundIndex.vue',
          //   './src/pages/parcel/inboundParcel/InboundProcessing.vue',
          //   './src/pages/parcel/inboundParcel/InboundArrived.vue',
          //   './src/pages/parcel/inboundParcel/InboundDelivered.vue',
          //   './src/pages/parcel/outboundParcel/OutboundIndex.vue',
          //   './src/pages/parcel/outboundParcel/OutboundProcessing.vue',
          //   './src/pages/parcel/outboundParcel/OutboundArrived.vue',
          //   './src/pages/parcel/outboundParcel/OutboundDelivered.vue',
          // ],
          // 'cod-pages': [
          //   './src/pages/cod/AllCod.vue',
          //   './src/pages/cod/Summary.vue',
          //   './src/pages/cod/PendingCod.vue',
          //   './src/pages/cod/CompleteCod.vue',
          // ],
        },

        // Naming pattern for chunks
        chunkFileNames: 'assets/js/[name]-[hash].js',
        entryFileNames: 'assets/js/[name]-[hash].js',
        assetFileNames: 'assets/[ext]/[name]-[hash].[ext]',
      },
    },

    // Source map for production debugging (optional)
    sourcemap: false,

    // Minification (using esbuild which is faster and built-in)
    minify: 'esbuild',
    target: 'es2015',
  },

  // esbuild options for proper unicode handling
  esbuild: {
    charset: 'utf8',
  },

  // Development server optimizations
  server: {
    port: 5173,
    strictPort: false,
    hmr: {
      overlay: true,
    },
  },
});
