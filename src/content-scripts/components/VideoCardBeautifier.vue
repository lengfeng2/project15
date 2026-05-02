<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useThemeStore } from '@/stores/theme'

const settingsStore = useSettingsStore()
const themeStore = useThemeStore()

const observer = ref<MutationObserver | null>(null)

const cardSelectors = [
  '.bili-video-card',
  '.video-card',
  '.bili-card',
  '.feed-card',
  '[class*="video-card"]',
  '[class*="bili-video-card"]'
]

function beautifyVideoCards() {
  const allCards = document.querySelectorAll(cardSelectors.join(', '))
  
  allCards.forEach((card) => {
    if (card.classList.contains('beautified')) return
    
    card.classList.add('beautified')
    
    const cardEl = card as HTMLElement
    cardEl.style.borderRadius = '12px'
    cardEl.style.overflow = 'hidden'
    cardEl.style.transition = 'all 0.3s ease'
    cardEl.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.08)'
    
    card.addEventListener('mouseenter', () => {
      cardEl.style.transform = 'translateY(-4px)'
      cardEl.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.15)'
    })
    
    card.addEventListener('mouseleave', () => {
      cardEl.style.transform = 'translateY(0)'
      cardEl.style.boxShadow = '0 2px 12px rgba(0, 0, 0, 0.08)'
    })
    
    const cover = card.querySelector('.cover, [class*="cover"], img')
    if (cover) {
      const coverEl = cover as HTMLElement
      coverEl.style.borderRadius = '8px'
      coverEl.style.transition = 'transform 0.3s ease'
    }
    
    const duration = card.querySelector('.duration, [class*="duration"]')
    if (duration) {
      const durationEl = duration as HTMLElement
      durationEl.style.background = 'rgba(0, 0, 0, 0.7)'
      durationEl.style.padding = '2px 6px'
      durationEl.style.borderRadius = '4px'
      durationEl.style.fontSize = '12px'
      durationEl.style.color = '#fff'
    }
    
    const avatar = card.querySelector('.avatar, [class*="avatar"]')
    if (avatar) {
      const avatarEl = avatar as HTMLElement
      avatarEl.style.borderRadius = '50%'
      avatarEl.style.border = '2px solid var(--primary-color)'
    }
    
    addQuickActions(card)
  })
}

function addQuickActions(card: Element) {
  const cardEl = card as HTMLElement
  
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
  
  const watchLaterBtn = createActionButton('🕐', '稍后再看')
  watchLaterBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    console.log('添加到稍后看')
  })
  
  const dislikeBtn = createActionButton('👎', '不喜欢')
  dislikeBtn.addEventListener('click', (e) => {
    e.stopPropagation()
    console.log('标记为不喜欢')
    cardEl.style.opacity = '0.3'
    cardEl.style.pointerEvents = 'none'
  })
  
  quickActionsContainer.appendChild(watchLaterBtn)
  quickActionsContainer.appendChild(dislikeBtn)
  
  card.addEventListener('mouseenter', () => {
    quickActionsContainer.style.opacity = '1'
  })
  
  card.addEventListener('mouseleave', () => {
    quickActionsContainer.style.opacity = '0'
  })
  
  const cardStyle = getComputedStyle(card)
  if (cardStyle.position === 'static') {
    cardEl.style.position = 'relative'
  }
  
  card.appendChild(quickActionsContainer)
}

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

function applyDensity() {
  const density = themeStore.displayDensity
  
  const cards = document.querySelectorAll('.beautified')
  cards.forEach((card) => {
    const margins: Record<string, string> = {
      compact: '8px',
      comfortable: '12px',
      spacious: '16px'
    }
    const cardEl = card as HTMLElement
    cardEl.style.margin = '0 ' + margins[density] + ' ' + margins[density] + ' 0'
  })
}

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
  </div>
</template>

<style scoped>
</style>
