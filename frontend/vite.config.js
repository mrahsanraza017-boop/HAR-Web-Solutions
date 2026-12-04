import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function inlineBuiltCssPlugin() {
  return {
    name: 'inline-built-css',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || typeof htmlAsset.source !== 'string') return;
      let html = htmlAsset.source;
      for (const [fileName, chunk] of Object.entries(bundle)) {
        if (fileName.endsWith('.css') && chunk.type === 'asset' && typeof chunk.source === 'string') {
          const escaped = fileName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
          const linkRegex = new RegExp(`<link[^>]*rel=["']stylesheet["'][^>]*href=["']/?${escaped}["'][^>]*>`, 'i');
          if (linkRegex.test(html)) {
            html = html.replace(linkRegex, `<style>${chunk.source}</style>`);
            // Keep the CSS asset in the output bundle so Vite's __vitePreload helper
            // for lazy chunks does not 404 when preloading CSS dependencies.
          }
        }
      }
      htmlAsset.source = html;
    }
  };
}

export default defineConfig({
  plugins: [react(), inlineBuiltCssPlugin()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:8000',
        changeOrigin: true
      },
      '/whatsapp-api': {
        target: 'http://127.0.0.1:8001',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/whatsapp-api/, '/api')
      }
    }
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          'vendor-react': ['react', 'react-dom'],
          'vendor-icons': ['lucide-react']
        }
      }
    }
  }
})
