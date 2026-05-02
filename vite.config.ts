import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import webExtension from 'vite-plugin-web-extension'
import UnoCSS from 'unocss/vite'
import { resolve } from 'path'

export default defineConfig({
  plugins: [
    vue(),
    UnoCSS(),
    webExtension({
      manifest: 'src/manifest.json',
      additionalInputs: [
        'src/background/index.ts',
        'src/content-scripts/index.ts',
        'src/popup/index.html',
        'src/options/index.html'
      ]
    })
  ],
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  }
})
