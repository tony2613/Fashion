import { resolve } from 'node:path'
import { defineConfig } from 'vite'

// Static multi-page build. The storefront and admin scripts live in public/
// so Vite copies them verbatim into dist/ — see README for why they are not
// bundled: they are classic scripts registered on window for inline handlers.
export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        admin: resolve(import.meta.dirname, 'admin.html')
      }
    }
  }
})
