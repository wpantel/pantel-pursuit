import { createHash } from 'node:crypto'
import { readdirSync, readFileSync } from 'node:fs'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** Writes sw.js with the list of built files to save for offline play. */
function offline(): Plugin {
  return {
    name: 'offline',
    apply: 'build',
    generateBundle(_, bundle) {
      const built = Object.keys(bundle).filter((file) => /\.(js|css)$|-latin-\d+-.*\.woff2$/.test(file))
      const files = ['/', ...[...built, ...readdirSync('public')].map((file) => `/${file}`)]
      // A new version makes phones save the site again, so it has to change whenever any file does.
      const hash = createHash('sha256').update(files.join())
      for (const file of ['index.html', 'src/sw.js', ...readdirSync('public').map((f) => `public/${f}`)]) {
        hash.update(readFileSync(file))
      }
      const source = readFileSync('src/sw.js', 'utf8')
      this.emitFile({
        type: 'asset',
        fileName: 'sw.js',
        source: `const FILES = ${JSON.stringify(files)}\nconst VERSION = '${hash.digest('hex').slice(0, 12)}'\n${source}`,
      })
    },
  }
}

export default defineConfig({ plugins: [react(), offline()] })
