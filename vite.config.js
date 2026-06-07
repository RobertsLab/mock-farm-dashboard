import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The base path must match the GitHub Pages repository name so that
// assets resolve correctly when served from https://<user>.github.io/<repo>/
export default defineConfig({
  plugins: [react()],
  base: '/shellfish-farm-dashboard/',
})
