<script setup lang="ts">
import { ref, onMounted, onUnmounted, h } from 'vue'
import { NButton, NIcon, NDropdown, NInput, useMessage } from 'naive-ui'
import { 
  SearchOutlined, 
  BellOutlined, 
  UserOutlined, 
  SettingOutlined,
  HistoryOutlined,
  ClockCircleOutlined,
  StarOutlined,
  AppstoreOutlined
} from '@vicons/antd'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()
const message = useMessage()

const searchQuery = ref('')
const showSearch = ref(true)
const originalHeader = ref<HTMLElement | null>(null)

// 快捷入口菜单
const quickMenuOptions = [
  {
    label: '历史记录',
    key: 'history'
  },
  {
    label: '稍后再看',
    key: 'watchlater'
  },
  {
    label: '我的收藏',
    key: 'favorite'
  },
  {
    label: '订阅动态',
    key: 'subscriptions'
  }
]

// 处理搜索
function handleSearch() {
  if (searchQuery.value.trim()) {
    window.open(`https://search.bilibili.com/all?keyword=${encodeURIComponent(searchQuery.value)}`, '_blank')
    message.success(`正在搜索: ${searchQuery.value}`)
  }
}

// 处理快捷入口点击
function handleQuickMenuClick(key: string) {
  const urls: Record<string, string> = {
    history: 'https://www.bilibili.com/account/history',
    watchlater: 'https://www.bilibili.com/watchlater',
    favorite: 'https://space.bilibili.com/favlist',
    subscriptions: 'https://t.bilibili.com/'
  }
  
  if (urls[key]) {
    window.open(urls[key], '_blank')
  }
}

// 打开设置面板
function openSettings() {
  // 这里可以触发设置面板的显示
  const event = new CustomEvent('open-settings-panel')
  window.dispatchEvent(event)
}

// 隐藏原始导航栏
function hideOriginalHeader() {
  const selectors = [
    '.bili-header',
    '#i_cecream',
    '.nav-bar',
    '.top-nav-bar'
  ]
  
  selectors.forEach(selector => {
    const elements = document.querySelectorAll(selector)
    elements.forEach(el => {
      el.classList.add('bili-hide')
    })
  })
}

// 显示原始导航栏
function showOriginalHeader() {
  const elements = document.querySelectorAll('.bili-hide')
  elements.forEach(el => {
    el.classList.remove('bili-hide')
  })
}

onMounted(() => {
  hideOriginalHeader()
})

onUnmounted(() => {
  showOriginalHeader()
})
</script>

<template>
  <header class="optimized-header fixed top-0 left-0 w-full h-14 bg-[var(--card-background)] shadow-lg z-50 flex items-center justify-between px-6">
    <!-- 左侧 Logo 和导航 -->
    <div class="flex items-center gap-6">
      <div class="logo flex items-center gap-2">
        <div class="w-8 h-8 rounded-lg bg-[var(--primary-color)] flex-center text-white font-bold">
          B
        </div>
        <span class="text-lg font-semibold text-[var(--text-color)]">bilibili</span>
      </div>
      
      <!-- 快捷导航 -->
      <nav class="hidden md:flex items-center gap-4">
        <a href="https://www.bilibili.com/" class="text-[var(--text-color)] hover:text-[var(--primary-color)] transition-colors">首页</a>
        <a href="https://www.bilibili.com/anime/" class="text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors">番剧</a>
        <a href="https://www.bilibili.com/v/live/" class="text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors">直播</a>
        <a href="https://www.bilibili.com/game/" class="text-[var(--text-secondary)] hover:text-[var(--primary-color)] transition-colors">游戏中心</a>
        
        <!-- 更多下拉菜单 -->
        <NDropdown :options="quickMenuOptions" @select="handleQuickMenuClick">
          <div class="flex items-center gap-1 cursor-pointer text-[var(--text-secondary)] hover:text-[var(--primary-color)]">
            <span>更多</span>
            <NIcon :size="16">
              <CaretDownOutlined />
            </NIcon>
          </div>
        </NDropdown>
      </nav>
    </div>
    
    <!-- 中间搜索框 -->
    <div class="flex-1 max-w-2xl mx-8">
      <NInput
        v-model:value="searchQuery"
        placeholder="搜索视频、UP主、番剧..."
        size="large"
        round
        :input-props="{ onKeyup: (e: KeyboardEvent) => e.key === 'Enter' && handleSearch() }"
        class="search-input"
      >
        <template #prefix>
          <NIcon class="text-[var(--text-secondary)]">
            <SearchOutlined />
          </NIcon>
        </template>
        <template #suffix>
          <NButton text type="primary" @click="handleSearch">
            搜索
          </NButton>
        </template>
      </NInput>
    </div>
    
    <!-- 右侧功能区 -->
    <div class="flex items-center gap-4">
      <!-- 通知按钮 -->
      <NDropdown
        :options="[
          { label: '系统通知', key: 'system' },
          { label: '回复我的', key: 'reply' },
          { label: '@我的', key: 'at' },
          { label: '收到的赞', key: 'like' }
        ]"
        placement="bottom-end"
      >
        <NButton quaternary circle>
          <NIcon :size="20">
            <BellOutlined />
          </NIcon>
        </NButton>
      </NDropdown>
      
      <!-- 用户按钮 -->
      <NButton quaternary circle>
        <NIcon :size="20">
          <UserOutlined />
        </NIcon>
      </NButton>
      
      <!-- 设置按钮 -->
      <NButton quaternary circle @click="openSettings">
        <NIcon :size="20">
          <SettingOutlined />
        </NIcon>
      </NButton>
    </div>
  </header>
</template>



<style scoped>
.optimized-header {
  backdrop-filter: blur(10px);
  background: rgba(var(--card-background-rgb, 255, 255, 255), 0.95);
}

:deep(.dark-mode .optimized-header) {
  background: rgba(24, 25, 28, 0.95);
}

.search-input {
  --n-border: 1px solid var(--border-color);
  --n-border-hover: 1px solid var(--primary-color);
  --n-border-focus: 1px solid var(--primary-color);
}

.logo {
  cursor: pointer;
  transition: transform 0.2s ease;
}

.logo:hover {
  transform: scale(1.02);
}

nav a {
  position: relative;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.2s ease;
}

nav a:hover {
  background: rgba(var(--primary-color-rgb, 0, 161, 214), 0.1);
}
</style>
