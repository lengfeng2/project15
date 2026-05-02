<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { NButton, NIcon, useMessage } from 'naive-ui'
import { ReloadOutlined, FilterOutlined } from '@vicons/antd'

const settingsStore = useSettingsStore()
const message = useMessage()

const observer = ref<MutationObserver | null>(null)
const hiddenVideos = ref<Set<string>>(new Set())

const feedSelectors = [
  '.recommend-container',
  '.feed-container',
  '.main-content',
  '#recommend-app',
  '[class*="recommend"]',
  '[class*="feed"]'
]

function optimizeFeed() {
  const blockedKeywords = settingsStore.settings.blockedKeywords || []
  
  if (blockedKeywords.length > 0) {
    const videoCards = document.querySelectorAll('.bili-video-card, .video-card, .feed-card')
    
    videoCards.forEach((card) => {
      const cardEl = card as HTMLElement
      const title = cardEl.textContent || ''
      const shouldHide = blockedKeywords.some(keyword => 
        title.toLowerCase().includes(keyword.toLowerCase())
      )
      
      if (shouldHide && !hiddenVideos.value.has(getCardId(card))) {
        const cardId = getCardId(card)
        hiddenVideos.value.add(cardId)
        
        if (settingsStore.settings.enableRecommendationOptimization) {
          cardEl.style.opacity = '0.3'
          cardEl.style.pointerEvents = 'none'
        }
      }
    })
  }
  
  addVideoPreviewControls()
  optimizeLayout()
}

function getCardId(card: Element): string {
  const link = card.querySelector('a')?.href || ''
  if (link) {
    const bvMatch = link.match(/BV[a-zA-Z0-9]+/)
    const avMatch = link.match(/av\d+/)
    if (bvMatch) return bvMatch[0]
    if (avMatch) return avMatch[0]
  }
  
  return 'card-' + card.getBoundingClientRect().top + '-' + card.getBoundingClientRect().left
}

function addVideoPreviewControls() {
  const previewContainers = document.querySelectorAll('.video-preview, [class*="preview"]')
  
  previewContainers.forEach((container) => {
    if (container.classList.contains('has-controls')) return
    container.classList.add('has-controls')
    
    const controlsBar = document.createElement('div')
    controlsBar.className = 'preview-controls'
    controlsBar.style.cssText = 'position: absolute; bottom: 0; left: 0; right: 0; height: 36px; background: linear-gradient(transparent, rgba(0, 0, 0, 0.8)); display: flex; align-items: center; justify-content: center; gap: 16px; opacity: 0; transition: opacity 0.2s ease; z-index: 20;'
    
    const rewindBtn = createPreviewButton('⏮', '-10s')
    rewindBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      adjustVideoPlayback(container, -10)
    })
    
    const playPauseBtn = createPreviewButton('⏸', '暂停')
    playPauseBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      toggleVideoPlayback(container)
    })
    
    const forwardBtn = createPreviewButton('⏭', '+10s')
    forwardBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      adjustVideoPlayback(container, 10)
    })
    
    controlsBar.appendChild(rewindBtn)
    controlsBar.appendChild(playPauseBtn)
    controlsBar.appendChild(forwardBtn)
    
    container.addEventListener('mouseenter', () => {
      controlsBar.style.opacity = '1'
    })
    
    container.addEventListener('mouseleave', () => {
      controlsBar.style.opacity = '0'
    })
    
    const containerStyle = getComputedStyle(container)
    if (containerStyle.position === 'static') {
      (container as HTMLElement).style.position = 'relative'
    }
    
    container.appendChild(controlsBar)
  })
}

function createPreviewButton(emoji: string, label: string) {
  const btn = document.createElement('button')
  btn.title = label
  btn.style.cssText = 'background: transparent; border: none; color: white; cursor: pointer; font-size: 16px; padding: 4px 8px; border-radius: 4px; transition: background 0.2s ease;'
  btn.textContent = emoji
  
  btn.addEventListener('mouseenter', () => {
    btn.style.background = 'rgba(255, 255, 255, 0.2)'
  })
  
  btn.addEventListener('mouseleave', () => {
    btn.style.background = 'transparent'
  })
  
  return btn
}

function adjustVideoPlayback(container: Element, seconds: number) {
  const video = container.querySelector('video')
  if (video) {
    video.currentTime = Math.max(0, video.currentTime + seconds)
    message.info((seconds > 0 ? '快进' : '快退') + ' ' + Math.abs(seconds) + ' 秒')
  }
}

function toggleVideoPlayback(container: Element) {
  const video = container.querySelector('video')
  if (video) {
    if (video.paused) {
      video.play()
      message.info('播放')
    } else {
      video.pause()
      message.info('暂停')
    }
  }
}

function optimizeLayout() {
  const density = settingsStore.settings.displayDensity
  
  const gridValues: Record<string, { gap: string; padding: string }> = {
    compact: { gap: '8px', padding: '8px' },
    comfortable: { gap: '16px', padding: '16px' },
    spacious: { gap: '24px', padding: '24px' }
  }
  
  const values = gridValues[density] || gridValues.comfortable
  
  feedSelectors.forEach(selector => {
    const containers = document.querySelectorAll(selector)
    containers.forEach(container => {
      const containerEl = container as HTMLElement
      containerEl.style.gap = values.gap
      containerEl.style.padding = values.padding
    })
  })
}

function refreshRecommendations() {
  message.info('正在刷新推荐...')
  
  const refreshButtons = document.querySelectorAll(
    '.refresh-btn, [class*="refresh"], button[aria-label*="刷新"], .icon-refresh'
  )
  
  if (refreshButtons.length > 0) {
    (refreshButtons[0] as HTMLElement).click()
  } else {
    window.location.reload()
  }
}

function openSettingsPanel() {
  const event = new CustomEvent('open-settings-panel')
  window.dispatchEvent(event)
}

function setupObserver() {
  observer.value = new MutationObserver(() => {
    if (settingsStore.settings.enableRecommendationOptimization) {
      optimizeFeed()
    }
  })
  
  observer.value.observe(document.body, {
    childList: true,
    subtree: true
  })
}

watch(
  () => [
    settingsStore.settings.enableRecommendationOptimization,
    settingsStore.settings.displayDensity,
    settingsStore.settings.blockedKeywords
  ],
  () => {
    if (settingsStore.settings.enableRecommendationOptimization) {
      optimizeFeed()
    }
  }
)

onMounted(() => {
  if (settingsStore.settings.enableRecommendationOptimization) {
    optimizeFeed()
    setupObserver()
  }
})

onUnmounted(() => {
  observer.value?.disconnect()
})
</script>

<template>
  <div class="recommendation-optimizer">
    <div 
      v-if="settingsStore.settings.enableRecommendationOptimization"
      class="floating-toolbar fixed right-6 bottom-6 z-50 flex flex-col gap-3"
    >
      <NButton
        type="primary"
        circle
        size="large"
        @click="refreshRecommendations"
        title="刷新推荐"
      >
        <NIcon :size="20">
          <ReloadOutlined />
        </NIcon>
      </NButton>
      
      <NButton
        quaternary
        circle
        size="large"
        title="筛选设置"
        @click="openSettingsPanel"
      >
        <NIcon :size="20">
          <FilterOutlined />
        </NIcon>
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.floating-toolbar {
  backdrop-filter: blur(10px);
}

:deep(.n-button) {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}
</style>
