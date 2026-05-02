<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NButton, NIcon, NTooltip } from 'naive-ui'
import { 
  HomeOutlined, 
  AppstoreOutlined, 
  HistoryOutlined, 
  StarOutlined,
  ThunderboltOutlined,
  TrophyOutlined,
  VideoCameraOutlined,
  PictureOutlined,
  BookOutlined,
  BulbOutlined,
  CarOutlined,
  HeartOutlined,
  SoundOutlined,
  PlayCircleOutlined
} from '@vicons/antd'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()

const isCollapsed = ref(false)
const activeKey = ref('home')

const menuItems = computed(() => [
  {
    title: '首页',
    key: 'home',
    icon: HomeOutlined,
    url: 'https://www.bilibili.com/'
  },
  {
    title: '推荐',
    key: 'recommend',
    icon: AppstoreOutlined,
    url: 'https://www.bilibili.com/'
  },
  {
    title: '热门',
    key: 'hot',
    icon: ThunderboltOutlined,
    url: 'https://www.bilibili.com/v/popular/all'
  },
  {
    title: '排行榜',
    key: 'ranking',
    icon: TrophyOutlined,
    url: 'https://www.bilibili.com/v/popular/rank/all'
  },
  {
    type: 'divider' as const
  },
  {
    title: '番剧',
    key: 'anime',
    icon: VideoCameraOutlined,
    url: 'https://www.bilibili.com/anime/'
  },
  {
    title: '国创',
    key: 'guochuang',
    icon: VideoCameraOutlined,
    url: 'https://www.bilibili.com/guochuang/'
  },
  {
    title: '音乐',
    key: 'music',
    icon: SoundOutlined,
    url: 'https://www.bilibili.com/v/music/'
  },
  {
    title: '舞蹈',
    key: 'dance',
    icon: PictureOutlined,
    url: 'https://www.bilibili.com/v/dance/'
  },
  {
    title: '游戏',
    key: 'game',
    icon: PlayCircleOutlined,
    url: 'https://www.bilibili.com/game/'
  },
  {
    title: '知识',
    key: 'knowledge',
    icon: BookOutlined,
    url: 'https://www.bilibili.com/v/knowledge/'
  },
  {
    title: '科技',
    key: 'tech',
    icon: BulbOutlined,
    url: 'https://www.bilibili.com/v/tech/'
  },
  {
    title: '生活',
    key: 'life',
    icon: HeartOutlined,
    url: 'https://www.bilibili.com/v/life/'
  },
  {
    title: '汽车',
    key: 'car',
    icon: CarOutlined,
    url: 'https://www.bilibili.com/v/car/'
  },
  {
    type: 'divider' as const
  },
  {
    title: '历史记录',
    key: 'history',
    icon: HistoryOutlined,
    url: 'https://www.bilibili.com/account/history'
  },
  {
    title: '我的收藏',
    key: 'favorite',
    icon: StarOutlined,
    url: 'https://space.bilibili.com/favlist'
  }
])

function toggleCollapse() {
  isCollapsed.value = !isCollapsed.value
}

function handleMenuClick(item: any) {
  if (item.url) {
    activeKey.value = item.key
    window.location.href = item.url
  }
}

function hideOriginalSidebar() {
  const selectors = [
    '.left-container',
    '.bili-sidebar',
    '#navigator'
  ]
  
  selectors.forEach(selector => {
    const elements = document.querySelectorAll(selector)
    elements.forEach(el => {
      el.classList.add('bili-hide')
    })
  })
}

onMounted(() => {
  hideOriginalSidebar()
})
</script>

<template>
  <aside 
    class="sidebar-menu fixed left-0 top-14 bottom-0 bg-[var(--card-background)] shadow-lg z-40 transition-all duration-300 flex flex-col"
    :class="{ 'w-56': !isCollapsed, 'w-16': isCollapsed }"
  >
    <div class="flex justify-end p-3 border-b border-[var(--border-color)]">
      <NButton quaternary circle size="small" @click="toggleCollapse">
        <NIcon :size="16">
          <component :is="isCollapsed ? 'CaretRightOutlined' : 'CaretLeftOutlined'" />
        </NIcon>
      </NButton>
    </div>
    
    <nav class="flex-1 overflow-y-auto p-2">
      <div v-for="item in menuItems" :key="item.key || item.type">
        <div 
          v-if="item.type === 'divider'" 
          class="my-2 border-t border-[var(--border-color)]"
        />
        
        <template v-else>
          <NTooltip 
            v-if="isCollapsed" 
            :placement="'right'"
          >
            <template #trigger>
              <NButton
                quaternary
                block
                :class="{ 
                  'bg-[var(--primary-color)] bg-opacity-10 text-[var(--primary-color)]': activeKey === item.key 
                }"
                class="justify-center mb-1"
                @click="handleMenuClick(item)"
              >
                <NIcon :size="20">
                  <component :is="item.icon" />
                </NIcon>
              </NButton>
            </template>
            {{ item.title }}
          </NTooltip>
          
          <NButton
            v-else
            quaternary
            block
            :class="{ 
              'bg-[var(--primary-color)] bg-opacity-10 text-[var(--primary-color)]': activeKey === item.key 
            }"
            class="justify-start mb-1 pl-3"
            @click="handleMenuClick(item)"
          >
            <NIcon :size="20" class="mr-3">
              <component :is="item.icon" />
            </NIcon>
            <span>{{ item.title }}</span>
          </NButton>
        </template>
      </div>
    </nav>
    
    <div class="p-3 border-t border-[var(--border-color)]">
      <div v-if="!isCollapsed" class="text-xs text-[var(--text-secondary)] text-center">
        Bilibili 优化插件 v1.0.0
      </div>
    </div>
  </aside>
</template>

<script lang="ts">
import { CaretLeftOutlined, CaretRightOutlined } from '@vicons/antd'

export default {
  components: {
    CaretLeftOutlined,
    CaretRightOutlined
  }
}
</script>

<style scoped>
.sidebar-menu {
  backdrop-filter: blur(10px);
}

:deep(.n-button) {
  transition: all 0.2s ease;
}

:deep(.n-button:hover) {
  background-color: rgba(var(--primary-color-rgb, 0, 161, 214), 0.05);
}

::-webkit-scrollbar {
  width: 4px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 2px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--text-secondary);
}
</style>
