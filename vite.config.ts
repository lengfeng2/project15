import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import webExtension from 'vite-plugin-web-extension'
import UnoCSS from 'unocss/vite'
import { resolve } from 'path'
import { copyFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'fs'

function copyDirectory(src: string, dest: string) {
  if (!existsSync(dest)) {
    mkdirSync(dest, { recursive: true })
  }
  
  const entries = readdirSync(src)
  for (const entry of entries) {
    const srcPath = resolve(src, entry)
    const destPath = resolve(dest, entry)
    const stat = statSync(srcPath)
    
    if (stat.isDirectory()) {
      copyDirectory(srcPath, destPath)
    } else {
      copyFileSync(srcPath, destPath)
    }
  }
}

export default defineConfig({
  plugins: [
    vue(),
    UnoCSS(),
    webExtension({
      manifest: resolve(__dirname, 'src/manifest.json'),
      browser: 'chrome',
      skipManifestValidation: true,
      transformManifest: (manifest) => {
        const result = JSON.parse(JSON.stringify(manifest))
        
        if (result.action?.default_popup) {
          result.action.default_popup = result.action.default_popup.replace(/^src\//, '')
        }
        
        if (result.background?.service_worker) {
          result.background.service_worker = result.background.service_worker.replace(/^src\//, '')
        }
        
        if (result.content_scripts) {
          result.content_scripts = result.content_scripts.map((cs: any) => ({
            ...cs,
            js: cs.js?.map((p: string) => p.replace(/^src\//, ''))
          }))
        }
        
        if (result.options_page) {
          result.options_page = result.options_page.replace(/^src\//, '')
        }
        
        return result
      }
    }),
    {
      name: 'post-build-move-files',
      closeBundle: () => {
        const distDir = resolve(__dirname, 'dist')
        const srcDir = resolve(distDir, 'src')
        
        if (existsSync(srcDir)) {
          const entries = readdirSync(srcDir)
          for (const entry of entries) {
            const srcPath = resolve(srcDir, entry)
            const destPath = resolve(distDir, entry)
            const stat = statSync(srcPath)
            
            if (stat.isDirectory()) {
              copyDirectory(srcPath, destPath)
            } else {
              copyFileSync(srcPath, destPath)
            }
          }
        }
      }
    }
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    minify: 'esbuild'
  }
})
