import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  // Docker/Azure serves from the domain root. The GitHub Pages workflow sets
  // VITE_BASE=/linkedin-profile-image/ because Pages serves from a sub-path.
  base: process.env.VITE_BASE || '/',
  plugins: [react()],
  server: {
    host: true
  }
})
