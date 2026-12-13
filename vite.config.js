import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const ADSENSE_CLIENT = 'ca-pub-3527173535512943'

/* AdSense goes into index.html for the WEBSITE build only (`npm run build:web`,
   i.e. --mode web). The plain build is what `npx cap sync` copies into the iOS
   and Android apps, which use AdMob and must never load AdSense. Ad requests
   start paused; src/ads/webAds.js resumes them once sign-in is known and the
   user is not a premium account. */
function adsenseForWeb(mode) {
  return {
    name: 'adsense-web-only',
    transformIndexHtml(html) {
      if (mode !== 'web') return html
      const tags =
        '    <script>window.__webAds=1;(window.adsbygoogle=window.adsbygoogle||[]).pauseAdRequests=1;</script>\n' +
        `    <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}" crossorigin="anonymous"></script>\n`
      return html.replace('  </head>', tags + '  </head>')
    },
  }
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), adsenseForWeb(mode)],
  build: {
    rollupOptions: {
      output: {
        // React rarely changes; keeping it in its own chunk means an edit to the question bank
        // doesn't force returning students to re-download the framework.
        manualChunks(id) {
          if (id.includes('node_modules') && (id.includes('/react') || id.includes('/scheduler'))) {
            return 'react'
          }
        },
      },
    },
  },
}))
