<script setup lang="ts">
import { ref, onMounted, nextTick } from 'vue'
import { 
  NButton, 
  NIcon, 
  NSwitch, 
  NTag, 
  useMessage,
  NDivider,
  NConfigProvider,
  darkTheme
} from 'naive-ui'
import { 
  SettingOutlined, 
  EyeOutlined,
  ThunderboltOutlined,
  StarOutlined,
  ReloadOutlined,
  BulbOutlined
} from '@vicons/antd'
import { useSettingsStore } from '@/stores/settings'
import { useThemeStore } from '@/stores/theme'
import browser from 'webextension-polyfill'

const settingsStore = useSettingsStore()
const themeStore = useThemeStore()
const message = useMessage()

const isInitialized = ref(false)

onMounted(async () => {
  await settingsStore.initializeSettings()
  await nextTick()
  themeStore.applyTheme()
  isInitialized.value = true
})

function openSettings() {
  browser.runtime.openOptionsPage()
  window.close()
}

function toggleDarkMode() {
  const newTheme = themeStore.isDark ? 'light' : 'dark'
  settingsStore.updateSettings({ theme: newTheme as 'light' | 'dark' | 'auto' })
  message.success('已切换到' + (newTheme === 'dark' ? '暗色' : '亮色') + '模式')
}

function quickToggleFeature(feature: keyof typeof settingsStore.settings, label: string) {
  const newValue = !settingsStore.settings[feature]
  settingsStore.updateSettings({ [feature]: newValue })
  message.success(label + '已' + (newValue ? '启用' : '禁用'))
}

async function refreshPage() {
  try {
    const [tab] = await browser.tabs.query({ active: true, currentWindow: true })
    if (tab.id) {
      await browser.tabs.reload(tab.id)
      message.success('页面已刷新')
    }
  } catch (error) {
    message.error('刷新页面失败')
  }
}
</script>

<template>
  <NConfigProvider
    :theme="themeStore.isDark ? darkTheme : undefined"
    :theme-overrides="{
      common: {
        primaryColor: themeStore.primaryColor
      }
    }"
  >
    <div class="popup-container min-h-[400px] bg-[var(--background-color)] text-[var(--text-color)]">
      <div class="header flex items-center justify-between p-4 border-b border-[var(--border-color)]">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-lg bg-[var(--primary-color)] flex-center text-white font-bold text-lg">
            B
          </div>
          <div>
            <h1 class="font-bold text-base">Bilibili 优化插件</h1>
            <p class="text-xs text-[var(--text-secondary)]">v1.0.0</p>
          </div>
        </div>
        <NButton quaternary circle @click="openSettings">
          <NIcon :size="18">
            <SettingOutlined />
          </NIcon>
        </NButton>
      </div>
      
      <div v-if="isInitialized" class="quick-settings p-4 space-y-4">
        <div class="theme-toggle flex items-center justify-between p-3 rounded-lg bg-[var(--card-background)] shadow-sm">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-full bg-opacity-20 flex-center" :style="{ backgroundColor: 'rgba(0, 161, 214, 0.1)' }">
              <NIcon :size="20" class="text-[var(--primary-color)]">
                <component :is="themeStore.isDark ? 'BulbOutlined' : 'StarOutlined'" />
              </NIcon>
            </div>
            <div>
              <p class="font-medium text-sm">{{ themeStore.isDark ? '暗色模式' : '亮色模式' }}</p>
              <p class="text-xs text-[var(--text-secondary)]">点击切换主题</p>
            </div>
          </div>
          <NSwitch 
            :value="themeStore.isDark"
            @update:value="toggleDarkMode"
          />
        </div>
        
        <NDivider />
        
        <div class="features-section">
          <h3 class="text-sm font-medium text-[var(--text-secondary)] mb-3">快速开关</h3>
          <div class="space-y-2">
            <div class="feature-item flex items-center justify-between p-3 rounded-lg hover:bg-[var(--card-background)] transition-colors">
              <div class="flex items-center gap-3">
                <NIcon :size="18" class="text-[var(--text-secondary)]">
                  <EyeOutlined />
                </NIcon>
                <span class="text-sm">UI 重构</span>
              </div>
              <NSwitch 
                :value="settingsStore.settings.enableUIRebuild"
                @update:value="() => quickToggleFeature('enableUIRebuild', 'UI 重构')"
              />
            </div>
            
            <div class="feature-item flex items-center justify-between p-3 rounded-lg hover:bg-[var(--card-background)] transition-colors">
              <div class="flex items-center gap-3">
                <NIcon :size="18" class="text-[var(--text-secondary)]">
                  <StarOutlined />
                </NIcon>
                <span class="text-sm">卡片美化</span>
              </div>
              <NSwitch 
                :value="settingsStore.settings.enableCardBeauty"
                @update:value="() => quickToggleFeature('enableCardBeauty', '卡片美化')"
              />
            </div>
            
            <div class="feature-item flex items-center justify-between p-3 rounded-lg hover:bg-[var(--card-background)] transition-colors">
              <div class="flex items-center gap-3">
                <NIcon :size="18" class="text-[var(--text-secondary)]">
                  <ThunderboltOutlined />
                </NIcon>
                <span class="text-sm">推荐优化</span>
              </div>
              <NSwitch 
                :value="settingsStore.settings.enableRecommendationOptimization"
                @update:value="() => quickToggleFeature('enableRecommendationOptimization', '推荐优化')"
              />
            </div>
          </div>
        </div>
        
        <NDivider />
        
        <div class="status-section">
          <h3 class="text-sm font-medium text-[var(--text-secondary)] mb-3">当前状态</h3>
          <div class="flex flex-wrap gap-2">
            <NTag v-if="settingsStore.settings.enableUIRebuild" type="success" size="small">
              UI 重构
            </NTag>
            <NTag v-if="settingsStore.settings.enableCardBeauty" type="success" size="small">
              卡片美化
            </NTag>
            <NTag v-if="settingsStore.settings.enableSidebar" type="success" size="small">
              侧边栏
            </NTag>
            <NTag v-if="settingsStore.settings.enableRecommendationOptimization" type="success" size="small">
              推荐优化
            </NTag>
            <NTag v-if="settingsStore.settings.enableCustomBackground" type="warning" size="small">
              自定义背景
            </NTag>
            <NTag v-if="themeStore.isDark" type="info" size="small">
              暗色模式
            </NTag>
          </div>
        </div>
      </div>
      
      <div class="footer p-4 border-t border-[var(--border-color)]">
        <NButton block type="primary" @click="refreshPage">
          <NIcon class="mr-2">
            <ReloadOutlined />
          </NIcon>
          刷新页面应用设置
        </NButton>
      </div>
    </div>
  </NConfigProvider>
</template>

<style scoped>
.popup-container {
  background-color: var(--background-color);
  color: var(--text-color);
  transition: background-color 0.3s ease, color 0.3s ease;
}

:deep(.n-switch) {
  --n-rail-color-active: var(--primary-color);
}

.feature-item {
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.feature-item:hover {
  background-color: rgba(var(--primary-color-rgb, 0, 161, 214), 0.05);
}
</style>
