<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { 
  NDrawer, 
  NDrawerContent, 
  NList, 
  NListItem, 
  NAvatar, 
  NButton,
  NIcon,
  NBadge,
  NEmpty,
  useMessage
} from 'naive-ui'
import { BellOutlined, MessageOutlined, HeartOutlined, UserAddOutlined } from '@vicons/antd'
import { useSettingsStore } from '@/stores/settings'

const settingsStore = useSettingsStore()
const message = useMessage()

const showDrawer = ref(false)
const activeTab = ref('all')
const unreadCount = ref(3)

const notifications = ref([
  {
    id: 1,
    type: 'reply',
    title: '回复了你的评论',
    content: '说得太对了，我也这么觉得！',
    user: '哔哩哔哩官方',
    avatar: 'https://picsum.photos/seed/bilibili/40/40',
    time: '5分钟前',
    read: false,
    videoTitle: '【4K】绝美风景，治愈你的心灵'
  },
  {
    id: 2,
    type: 'like',
    title: '点赞了你的视频',
    content: '',
    user: '二次元爱好者',
    avatar: 'https://picsum.photos/seed/fan1/40/40',
    time: '2小时前',
    read: false,
    videoTitle: '我的最新投稿，感谢支持！'
  },
  {
    id: 3,
    type: 'follow',
    title: '关注了你',
    content: '',
    user: '科技探索者',
    avatar: 'https://picsum.photos/seed/tech/40/40',
    time: '昨天',
    read: false,
    videoTitle: ''
  },
  {
    id: 4,
    type: 'system',
    title: '系统通知',
    content: '您的视频《新手教程》已通过审核，快去看看吧！',
    user: '系统消息',
    avatar: 'https://picsum.photos/seed/system/40/40',
    time: '3天前',
    read: true,
    videoTitle: ''
  }
])

const tabs = [
  { key: 'all', label: '全部', icon: BellOutlined },
  { key: 'reply', label: '回复', icon: MessageOutlined },
  { key: 'like', label: '点赞', icon: HeartOutlined },
  { key: 'follow', label: '关注', icon: UserAddOutlined }
]

const filteredNotifications = computed(() => {
  if (activeTab.value === 'all') {
    return notifications.value
  }
  return notifications.value.filter(n => n.type === activeTab.value)
})

const calculateUnread = () => {
  unreadCount.value = notifications.value.filter(n => !n.read).length
}

function openDrawer() {
  showDrawer.value = true
}

function closeDrawer() {
  showDrawer.value = false
}

function markAsRead(id: number) {
  const notification = notifications.value.find(n => n.id === id)
  if (notification && !notification.read) {
    notification.read = true
    calculateUnread()
    message.success('已标记为已读')
  }
}

function markAllAsRead() {
  notifications.value.forEach(n => {
    n.read = true
  })
  calculateUnread()
  message.success('已全部标记为已读')
}

function handleNotificationClick(notification: any) {
  markAsRead(notification.id)
  
  if (notification.videoTitle) {
    message.info('正在跳转到: ' + notification.videoTitle)
  }
}

function getTypeIcon(type: string) {
  const icons: Record<string, any> = {
    reply: MessageOutlined,
    like: HeartOutlined,
    follow: UserAddOutlined,
    system: BellOutlined
  }
  return icons[type] || BellOutlined
}

function handleOpenEvent(event: Event) {
  const customEvent = event as CustomEvent
  if (customEvent.detail?.type === 'notification') {
    openDrawer()
  }
}

onMounted(() => {
  calculateUnread()
  window.addEventListener('open-notification-drawer', handleOpenEvent)
})

onUnmounted(() => {
  window.removeEventListener('open-notification-drawer', handleOpenEvent)
})
</script>

<template>
  <div class="notification-drawer">
    <div class="notification-trigger" style="display: none;">
      <NBadge :value="unreadCount" :show-zero="false">
        <NButton quaternary circle @click="openDrawer">
          <NIcon :size="20">
            <BellOutlined />
          </NIcon>
        </NButton>
      </NBadge>
    </div>
    
    <NDrawer
      v-model:show="showDrawer"
      placement="right"
      :width="400"
      :mask-closable="true"
    >
      <NDrawerContent title="通知中心" :closable="true">
        <div class="tabs flex gap-2 mb-4 pb-4 border-b border-[var(--border-color)]">
          <NButton
            v-for="tab in tabs"
            :key="tab.key"
            :type="activeTab === tab.key ? 'primary' : 'default'"
            quaternary
            size="small"
            @click="activeTab = tab.key"
          >
            <NIcon :size="16" class="mr-1">
              <component :is="tab.icon" />
            </NIcon>
            {{ tab.label }}
            <NBadge
              v-if="tab.key === 'all'"
              :value="unreadCount"
              :show-zero="false"
              class="ml-1"
            />
          </NButton>
        </div>
        
        <div class="actions flex justify-between items-center mb-4">
          <span class="text-[var(--text-secondary)] text-sm">
            共 {{ filteredNotifications.length }} 条通知
          </span>
          <NButton
            text
            type="primary"
            size="small"
            @click="markAllAsRead"
            :disabled="unreadCount === 0"
          >
            全部已读
          </NButton>
        </div>
        
        <div class="notification-list overflow-y-auto" style="max-height: calc(100vh - 200px);">
          <NList v-if="filteredNotifications.length > 0" bordered>
            <NListItem
              v-for="notification in filteredNotifications"
              :key="notification.id"
              class="notification-item cursor-pointer transition-all"
              :class="{ 'bg-[var(--primary-color)] bg-opacity-5': !notification.read }"
              @click="handleNotificationClick(notification)"
            >
              <template #prefix>
                <NAvatar :src="notification.avatar" round />
              </template>
              
              <div class="flex-1">
                <div class="flex items-center justify-between">
                  <span class="font-medium">{{ notification.title }}</span>
                  <span class="text-[var(--text-secondary)] text-xs">
                    {{ notification.time }}
                  </span>
                </div>
                <div class="flex items-center justify-between mt-1">
                  <span class="text-sm text-[var(--text-secondary)]">
                    {{ notification.content || notification.videoTitle || '' }}
                  </span>
                  <div class="flex items-center gap-1">
                    <NIcon 
                      :size="14" 
                      class="text-[var(--text-secondary)]"
                      :class="{ 'text-[var(--primary-color)]': !notification.read }"
                    >
                      <component :is="getTypeIcon(notification.type)" />
                    </NIcon>
                    <NBadge 
                      v-if="!notification.read" 
                      :dot="true" 
                    />
                  </div>
                </div>
              </div>
            </NListItem>
          </NList>
          
          <NEmpty 
            v-else 
            description="暂无通知"
            class="mt-12"
          />
        </div>
      </NDrawerContent>
    </NDrawer>
  </div>
</template>

<style scoped>
.notification-item {
  transition: background-color 0.2s ease;
}

.notification-item:hover {
  background-color: rgba(var(--primary-color-rgb, 0, 161, 214), 0.08);
}

:deep(.n-drawer-content) {
  background-color: var(--card-background);
  color: var(--text-color);
}

:deep(.n-list-item) {
  border-bottom: 1px solid var(--border-color);
}

:deep(.n-list-item:last-child) {
  border-bottom: none;
}

::-webkit-scrollbar {
  width: 6px;
}

::-webkit-scrollbar-track {
  background: var(--border-color);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb {
  background: var(--text-secondary);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--primary-color);
}
</style>
