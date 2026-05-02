<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useThemeStore } from '@/stores/theme'

const settingsStore = useSettingsStore()
const themeStore = useThemeStore()

const observer = ref<MutationObserver | null>(null)

// 视频卡片选择器
const cardSelectors = [
  '.bili-video-card',
  '.video-card',
  '.bili-card',
  '.feed-card',
  '[class*="video-card"]',
  '[class*="bili-video-card"]'
]

// 美化视频卡片
function beautifyVideoCards() {
  const allCards = document.querySelectorAll(cardSelectors.join(', '))
  
  allCards.forEach((card) => {
    // 跳过已经美化过的卡片
    if (card.classList.contains('beautified')) return
    
    card.classList.add('beautified')
    
    // 应用美化样式
    card.style.borderRadius = '12px'
    card.style.overflow = 'hidden'
    card.style.transition = 'all 0.3s ease'
    card.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.08)'
    
    // 添加悬停效果
    card.addEventListener('mouseenter', () => {
      card.style.transform = 'translateY(-4px)'
      card.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)'
    })
    
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'translateY(0)'
      card.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.08)'
    })
    
    // 美化封面图
    const cover = card.querySelector('.cover, [class*="cover"], img')
    if (cover) {
      cover.style.borderRadius = '8px'
      cover.style.transition = 'transform 0.3s ease'
    }
    
    // 优化时长标签
    const duration = card.querySelector('.duration, [class*="duration"]')
    if (duration) {
      duration.style.background = 'rgba(0, 0, 0, 0.7)'
      duration.style.padding = '2px 6px'
      duration.style.borderRadius = '4px'
      duration.style.fontSize = '12px'
      duration.style.color = '#fff'
    }
    
    // 优化 UP 主头像
    const avatar = card.querySelector('.avatar, [class*="avatar"]')
    if (avatar) {
      avatar.style.borderRadius = '50%'
      avatar.style.border = '2px solid var(--primary-color)'
    }
    
    // 添加快速操作按钮（稍后看、收藏等）
    addQuickActions(card)
  })
}

// 添加快速操作按钮
function addQuickActions(card: Element) {
  const quickActionsContainer = document.createElement('div')
  quickActionsContainer.className = 'quick-actions'
  quickActionsContainer.style.cssText = `
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    gap: 4px;
    opacity: 0;
    transition: opacity 0.2s ease;
    z-index: 10;
  `
  
  // 稍后看按钮
  const watchLaterBtn = createActionButton('🕐', '稍后再看')
  watchLaterBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    // 这里可以实现稍后看功能
    console.log('添加到稍后看')
  })
  
  // 不喜欢按钮
  const dislikeBtn = createActionButton('👎', '不喜欢')
  dislikeBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    // 这里可以实现不喜欢/屏蔽功能
    console.log('标记为不喜欢')
    card.style.opacity = '0.3'
    card.style.pointerEvents = 'none'
  })
  
  quickActionsContainer.appendChild(watchLaterBtn)
  quickActionsContainer.appendChild(dislikeBtn)
  
  // 显示/隐藏快速操作
  card.addEventListener('mouseenter', () => {
    quickActionsContainer.style.opacity = '1'
  })
  
  card.addEventListener('mouseleave', () => {
    quickActionsContainer.style.opacity = '0'
  })
  
  // 确保卡片是相对定位
  const cardStyle = getComputedStyle(card)
  if (cardStyle.position === 'static') {
    (card as HTMLElement).style.position = 'relative'
  }
  
  card.appendChild(quickActionsContainer)
}

// 创建操作按钮
function createActionButton(emoji: string, title: string) {
  const btn = document.createElement('button')
  btn.title = title
  btn.style.cssText = `
    width: 28px;
    height: 28px;
    border: none;
    border-radius: 50%;
    background: rgba(0, 0, 0, 0.7);
    color: white;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 14px;
    transition: all 0.2s ease;
  `
  btn.textContent = emoji
  
  btn.addEventListener('mouseenter', () => {
    btn.style.background = 'var(--primary-color)'
    btn.style.transform = 'scale(1.1)'
  })
  
  btn.addEventListener('mouseleave', () => {
    btn.style.background = 'rgba(0, 0, 0, 0.7)'
    btn.style.transform = 'scale(1)'
  })
  
  return btn
}

// 监听 DOM 变化，美化新添加的卡片
function setupObserver() {
  observer.value = new MutationObserver((mutations) => {
    mutations.forEach((mutation) => {
      if (mutation.addedNodes.length > 0) {
        beautifyVideoCards()
      }
    })
  })
  
  observer.value.observe(document.body, {
    childList: true,
    subtree: true
  })
}

// 应用显示密度
function applyDensity() {
  const density = themeStore.displayDensity
  
  // 根据密度调整卡片间距
  const cards = document.querySelectorAll('.beautified')
  cards.forEach((card) => {
    const margins = {
      compact: '8px',
      comfortable: '12px',
      spacious: '16px'
    }
    ;(card as HTMLElement).style.margin = `0 ${margins[density]} ${margins[density]} 0`
  })
}

// 监听设置变化
watch(
  () => [
    settingsStore.settings.enableCardBeauty,
    themeStore.displayDensity
  ],
  () => {
    if (settingsStore.settings.enableCardBeauty) {
      beautifyVideoCards()
      applyDensity()
    }
  }
)

onMounted(() => {
  if (settingsStore.settings.enableCardBeauty) {
    beautifyVideoCards()
    applyDensity()
    setupObserver()
  }
})

onUnmounted(() => {
  observer.value?.disconnect()
})
</script>

<template>
  <div class="video-card-beautifier" style="display: none;">
    <!-- 这个组件主要是通过 JS 操作 DOM 来美化视频卡片 -->
  </div>
</template>

<style scoped>
/* 组件本身不渲染任何内容，主要通过 JS 操作 DOM */
</style>
