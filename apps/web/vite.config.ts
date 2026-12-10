import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const platformRoot = fileURLToPath(new URL('../..', import.meta.url))

export default defineConfig({
  envDir: platformRoot,
  plugins: [
    react(),
  ],
  build: { manifest: true },
  server: {
    fs: { allow: [platformRoot] },
  },
})
