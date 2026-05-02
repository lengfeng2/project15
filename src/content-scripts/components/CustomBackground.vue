<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useThemeStore } from '@/stores/theme'

const settingsStore = useSettingsStore()
const themeStore = useThemeStore()

const backgroundElement = ref<HTMLDivElement | null>(null)

// 预设背景选项
const presetBackgrounds = [
  {
    id: 'gradient-blue',
    name: '蓝色渐变',
    value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    id: 'gradient-pink',
    name: '粉色渐变',
    value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    id: 'gradient-green',
    name: '绿色渐变',
    value: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  },
  {
    id: 'gradient-orange',
    name: '橙色渐变',
    value: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)'
  },
  {
    id: 'gradient-dark',
    name: '深色渐变',
    value: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)'
  },
  {
    id: 'gradient-light',
    name: '浅色渐变',
    value: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)'
  }
]

// 应用背景
function applyBackground() {
  if (!settingsStore.settings.enableCustomBackground) {
    removeBackground()
    return
  }
  
  const customUrl = settingsStore.settings.customBackgroundUrl
  
  // 创建或获取背景元素
  if (!backgroundElement.value) {
    backgroundElement.value = document.createElement('div')
    backgroundElement.value.id = 'bilibili-optimizer-background'
    backgroundElement.value.style.cssText = `
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      z-index: -1;
      pointer-events: none;
      transition: all 0.5s ease;
    `
    document.body.appendChild(backgroundElement.value)
  }
  
  // 应用背景样式
  if (customUrl && customUrl.trim()) {
    // 使用用户自定义 URL
    backgroundElement.value.style.background = `url('${customUrl}') center/cover no-repeat`
    backgroundElement.value.style.backgroundAttachment = 'fixed'
  } else {
    // 使用预设背景，根据主题色选择
    const preset = getPresetByTheme()
    backgroundElement.value.style.background = preset.value
  }
  
  // 调整页面透明度以显示背景
  adjustPageOpacity()
}

// 根据主题获取预设背景
function getPresetByTheme() {
  if (themeStore.isDark) {
    return presetBackgrounds.find(p => p.id === 'gradient-dark') || presetBackgrounds[4]
  }
  
  // 根据主题色选择
  const primaryColor = themeStore.primaryColor.toLowerCase()
  
  if (primaryColor.includes('blue') || primaryColor.includes('#00a1d6')) {
    return presetBackgrounds[0] // 蓝色渐变
  } else if (primaryColor.includes('pink') || primaryColor.includes('red')) {
    return presetBackgrounds[1] // 粉色渐变
  } else if (primaryColor.includes('green')) {
    return presetBackgrounds[2] // 绿色渐变
  } else if (primaryColor.includes('orange') || primaryColor.includes('yellow')) {
    return presetBackgrounds[3] // 橙色渐变
  }
  
  return presetBackgrounds[5] // 默认浅色渐变
}

// 调整页面元素透明度
function adjustPageOpacity() {
  // 找到主要内容区域并调整透明度，使背景可见
  const mainSelectors = [
    '.bili-feed4-layout',
    '.main-container',
    '#i_cecream',
    '.bili-layout',
    '.container'
  ]
  
  mainSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector)
    elements.forEach(el => {
      const style = getComputedStyle(el)
      if (style.backgroundColor !== 'transparent') {
        // 添加半透明背景效果
        ;(el as HTMLElement).style.backgroundColor = 'rgba(255, 255, 255, 0.95)'
        ;(el as HTMLElement).style.backdropFilter = 'blur(10px)'
      }
    })
  })
  
  // 暗色模式调整
  if (themeStore.isDark) {
    mainSelectors.forEach(selector => {
      const elements = document.querySelectorAll(selector)
      elements.forEach(el => {
        ;(el as HTMLElement).style.backgroundColor = 'rgba(24, 25, 28, 0.95)'
      })
    })
  }
}

// 移除背景
function removeBackground() {
  if (backgroundElement.value) {
    backgroundElement.value.remove()
    backgroundElement.value = null
  }
  
  // 恢复页面透明度
  const mainSelectors = [
    '.bili-feed4-layout',
    '.main-container',
    '#i_cecream',
    '.bili-layout',
    '.container'
  ]
  
  mainSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector)
    elements.forEach(el => {
      ;(el as HTMLElement).style.backgroundColor = ''
      ;(el as HTMLElement).style.backdropFilter = ''
    })
  })
}

// 监听设置变化
watch(
  () => [
    settingsStore.settings.enableCustomBackground,
    settingsStore.settings.customBackgroundUrl,
    themeStore.isDark,
    themeStore.primaryColor
  ],
  () => {
    applyBackground()
  }
)

onMounted(() => {
  if (settingsStore.settings.enableCustomBackground) {
    applyBackground()
  }
})

onUnmounted(() => {
  removeBackground()
})
</script>

<template>
  <div class="custom-background" style="display: none;">
    <!-- 这个组件主要通过 JS 操作 DOM 来实现背景 -->
  </div>
</template>

<style scoped>
/* 组件本身不渲染任何内容 */
</style>
