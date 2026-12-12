import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import tailwind from '@tailwindcss/vite'
import { storyAPI } from '../server/api'

export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    {
      name: 'cap-sur-l-ile-api',
      configureServer(server) {
        server.middlewares.use(storyAPI())
      },
      configurePreviewServer(server) {
        server.middlewares.use(storyAPI())
      },
    },
  ],
  server: {
    fs: {
      deny: [
        '.env',
        '.env.*',
        '**/.envrc',
        '**/.story-data/**',
        '**/server/**',
        '*.{crt,pem}',
        '**/.git/**',
      ],
    },
    watch: { ignored: ['**/.story-data/**'] },
  },
})
