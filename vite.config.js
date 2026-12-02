import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Em desenvolvimento, o Vite repassa /api e /uploads para o Apache do XAMPP (porta 8080),
// onde o backend fica em C:\xampp\htdocs\entrefans\entrefans\backend
const backend = { target: 'http://localhost:8080', rewrite: (caminho) => '/entrefans/entrefans/backend' + caminho }

export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': backend, '/uploads': backend } },
})
