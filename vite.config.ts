/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// Kennung dieses Builds (D-002): steckt im Code und in version.json. Weichen beide ab, lädt die App neu.
const BUILD_ID = process.env.GITHUB_SHA?.slice(0, 12) || new Date().toISOString()

const versionFile = (): Plugin => ({
  name: 'version-file',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ id: BUILD_ID }) })
  },
})

// Content-Security-Policy (D-002): nur im Build, der Entwicklungsserver braucht Inline-Skripte und WebSockets.
// Neue externe Dienste hier eintragen (und in den Datenschutztext, sobald es ihn gibt: F-005).
const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "connect-src 'self' https://*.supabase.co wss://*.supabase.co",
  "worker-src 'self'",
  "manifest-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ')

const cspMeta = (): Plugin => ({
  name: 'csp-meta',
  apply: 'build',
  transformIndexHtml: () => [{ tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: CSP }, injectTo: 'head-prepend' }],
})

// BASE_PATH wird im GitHub-Pages-Workflow auf /humanwritten/ gesetzt (D-001)
export default defineConfig({
  base: process.env.BASE_PATH ?? '/',
  define: { __BUILD_ID__: JSON.stringify(BUILD_ID) },
  plugins: [
    react(),
    versionFile(),
    cspMeta(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false, // Registrierung in src/main.tsx (mit Update-Prüfung)
      includeAssets: ['favicon.svg', 'favicon-32.png', 'apple-touch-icon.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,woff2}'],
        // Dateien mit Endung (robots.txt …) nicht durch die App ersetzen
        navigateFallbackDenylist: [/\.[a-z0-9]+$/i],
      },
      manifest: {
        name: 'Human Written – selbst geschrieben, nachweisbar',
        short_name: 'Human Written',
        description: 'Texte selbst schreiben und mit einem Schreibverlauf belegen, dass sie hier getippt wurden.',
        theme_color: '#b45309',
        background_color: '#fbf8f3',
        display: 'standalone',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
    }),
  ],
})
