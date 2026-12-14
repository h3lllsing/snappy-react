import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Production keeps the Q&A audit pages out of the build entirely unless
// VITE_QA=true is set explicitly. The stub is a build-time detail; no QA
// source module is included in the production graph.
function qaDisabledPlugin() {
  const stub = fileURLToPath(new URL('./src/pages/QaDisabled.jsx', import.meta.url))

  return {
    name: 'qa-disabled',
    enforce: 'pre',
    resolveId(source) {
      return /^\.\/pages\/Qa(Audit|Hub)/.test(source) ? stub : null
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const qaEnabled = env.VITE_QA === 'true'

  return {
    plugins: [react(), tailwindcss(), ...(qaEnabled ? [] : [qaDisabledPlugin()])],
    server: {
      port: 5173,
      proxy: {
        '/api': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/sanctum': { target: 'http://127.0.0.1:8000', changeOrigin: true },
        '/broadcasting': { target: 'http://127.0.0.1:8000', changeOrigin: true },
      },
    },
  }
})
