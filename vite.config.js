import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Em desenvolvimento, repassa /api e /uploads para o Apache do XAMPP
const backend = {
  target: 'http://localhost:8080',
  rewrite: caminho => '/entrefans/entrefans/backend' + caminho,
}

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': backend, '/uploads': backend } },
})
