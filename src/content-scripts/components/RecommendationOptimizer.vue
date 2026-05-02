<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { NButton, NIcon, useMessage } from 'naive-ui'
import { ReloadOutlined, FilterOutlined } from '@vicons/antd'

const settingsStore = useSettingsStore()
const message = useMessage()

const observer = ref<MutationObserver | null>(null)
const hiddenVideos = ref<Set<string>>(new Set())

// 推荐流区域选择器
const feedSelectors = [
  '.recommend-container',
  '.feed-container',
  '.main-content',
  '#recommend-app',
  '[class*="recommend"]',
  '[class*="feed"]'
]

// 需要优化的元素
function optimizeFeed() {
  // 1. 隐藏不喜欢的视频（根据关键词屏蔽）
  const blockedKeywords = settingsStore.settings.blockedKeywords || []
  
  if (blockedKeywords.length > 0) {
    const videoCards = document.querySelectorAll('.bili-video-card, .video-card, .feed-card')
    
    videoCards.forEach((card) => {
      const title = card.textContent?.textContent || ''
      const shouldHide = blockedKeywords.some(keyword => 
        title.toLowerCase().includes(keyword.toLowerCase())
      )
      
      if (shouldHide && !hiddenVideos.value.has(getCardId(card))) {
        const cardId = getCardId(card)
        hiddenVideos.value.add(cardId)
        
        // 可以选择隐藏或降低透明度
        if (settingsStore.settings.enableRecommendationOptimization) {
          ;(card as HTMLElement).style.opacity = '0.3'
          ;(card as HTMLElement).style.pointerEvents = 'none'
        }
      }
    })
  }
  
  // 2. 优化视频预览功能 - 添加快进按钮
  addVideoPreviewControls()
  
  // 3. 优化推荐流布局
  optimizeLayout()
}

// 获取卡片唯一标识
function getCardId(card: Element): string {
  // 尝试获取视频链接作为 ID
  const link = card.querySelector('a')?.href || ''
  if (link) {
    // 提取 BV 号或 av 号
    const bvMatch = link.match(/BV[a-zA-Z0-9]+/)
    const avMatch = link.match(/av\d+/)
    if (bvMatch) return bvMatch[0]
    if (avMatch) return avMatch[0]
  }
  
  // 如果没有链接，使用元素的位置作为 ID
  return `card-${card.getBoundingClientRect().top}-${card.getBoundingClientRect().left}`
}

// 添加视频预览控制
function addVideoPreviewControls() {
  const previewContainers = document.querySelectorAll('.video-preview, [class*="preview"]')
  
  previewContainers.forEach((container) => {
    if (container.classList.contains('has-controls')) return
    container.classList.add('has-controls')
    
    // 创建控制条
    const controlsBar = document.createElement('div')
    controlsBar.className = 'preview-controls'
    controlsBar.style.cssText = `
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 36px;
      background: linear-gradient(transparent, rgba(0, 0, 0, 0.8));
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      opacity: 0;
      transition: opacity 0.2s ease;
      z-index: 20;
    `
    
    // 快退按钮
    const rewindBtn = createPreviewButton('⏮', '-10s')
    rewindBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      adjustVideoPlayback(container, -10)
    })
    
    // 暂停/播放按钮
    const playPauseBtn = createPreviewButton('⏸', '暂停')
    playPauseBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      toggleVideoPlayback(container)
    })
    
    // 快进按钮
    const forwardBtn = createPreviewButton('⏭', '+10s')
    forwardBtn.addEventListener('click', (e) => {
      e.stopPropagation()
      adjustVideoPlayback(container, 10)
    })
    
    controlsBar.appendChild(rewindBtn)
    controlsBar.appendChild(playPauseBtn)
    controlsBar.appendChild(forwardBtn)
    
    // 显示/隐藏控制条
    container.addEventListener('mouseenter', () => {
      controlsBar.style.opacity = '1'
    })
    
    container.addEventListener('mouseleave', () => {
      controlsBar.style.opacity = '0'
    })
    
    // 确保容器是相对定位
    const containerStyle = getComputedStyle(container)
    if (containerStyle.position === 'static') {
      (container as HTMLElement).style.position = 'relative'
    }
    
    container.appendChild(controlsBar)
  })
}

// 创建预览按钮
function createPreviewButton(emoji: string, label: string) {
  const btn = document.createElement('button')
  btn.title = label
  btn.style.cssText = `
    background: transparent;
    border: none;
    color: white;
    cursor: pointer;
    font-size: 16px;
    padding: 4px 8px;
    border-radius: 4px;
    transition: background 0.2s ease;
  `
  btn.textContent = emoji
  
  btn.addEventListener('mouseenter', () => {
    btn.style.background = 'rgba(255, 255, 255, 0.2)'
  })
  
  btn.addEventListener('mouseleave', () => {
    btn.style.background = 'transparent'
  })
  
  return btn
}

// 调整视频播放进度
function adjustVideoPlayback(container: Element, seconds: number) {
  const video = container.querySelector('video')
  if (video) {
    video.currentTime = Math.max(0, video.currentTime + seconds)
    message.info(`${seconds > 0 ? '快进' : '快退'} ${Math.abs(seconds)} 秒')
  }
}

// 切换视频播放/暂停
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

// 优化布局
function optimizeLayout() {
  // 根据显示密度调整间距
  const density = settingsStore.settings.displayDensity
  
  const gridValues = {
    compact: { gap: '8px', padding: '8px' },
    comfortable: { gap: '16px', padding: '16px' },
    spacious: { gap: '24px', padding: '24px' }
  }
  
  const values = gridValues[density]
  
  // 应用到推荐流容器
  feedSelectors.forEach(selector => {
    const containers = document.querySelectorAll(selector)
    containers.forEach(container => {
      ;(container as HTMLElement).style.gap = values.gap
      ;(container as HTMLElement).style.padding = values.padding
    })
  })
}

// 刷新推荐
function refreshRecommendations() {
  message.info('正在刷新推荐...')
  
  // 尝试找到刷新按钮并点击
  const refreshButtons = document.querySelectorAll(
    '.refresh-btn, [class*="refresh"], button[aria-label*="刷新"], .icon-refresh'
  )
  
  if (refreshButtons.length > 0) {
    ;(refreshButtons[0] as HTMLElement).click()
  } else {
    // 如果没有找到刷新按钮，刷新页面
    window.location.reload()
  }
}

// 监听 DOM 变化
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

// 监听设置变化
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
    <!-- 浮动工具栏 -->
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
        @click="() => {
          const event = new CustomEvent('open-settings-panel')
          window.dispatchEvent(event)
        }"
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
