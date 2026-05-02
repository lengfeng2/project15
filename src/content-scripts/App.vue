<script setup lang="ts">
import { onMounted, onUnmounted } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useThemeStore } from '@/stores/theme'
import HeaderOptimizer from './components/HeaderOptimizer.vue'
import SidebarMenu from './components/SidebarMenu.vue'
import NotificationDrawer from './components/NotificationDrawer.vue'
import SettingsPanel from './components/SettingsPanel.vue'
import VideoCardBeautifier from './components/VideoCardBeautifier.vue'
import RecommendationOptimizer from './components/RecommendationOptimizer.vue'
import CustomBackground from './components/CustomBackground.vue'

const settingsStore = useSettingsStore()
const themeStore = useThemeStore()

// 初始化设置
onMounted(async () => {
  await settingsStore.initializeSettings()
  themeStore.applyTheme()
})

onUnmounted(() => {
  // 清理
})
</script>

<template>
  <div class="bilibili-optimizer">
    <!-- 自定义背景 -->
    <CustomBackground v-if="settingsStore.settings.enableCustomBackground" />
    
    <!-- 首页 UI 重构 -->
    <div v-if="settingsStore.settings.enableUIRebuild" class="ui-rebuild">
      <!-- 顶部导航优化 -->
      <HeaderOptimizer v-if="settingsStore.settings.enableHeaderOptimization" />
      
      <!-- 侧边栏菜单 -->
      <SidebarMenu v-if="settingsStore.settings.enableSidebar" />
      
      <!-- 视频卡片美化 -->
      <VideoCardBeautifier v-if="settingsStore.settings.enableCardBeauty" />
      
      <!-- 推荐流优化 -->
      <RecommendationOptimizer v-if="settingsStore.settings.enableRecommendationOptimization" />
    </div>
    
    <!-- 通知抽屉 -->
    <NotificationDrawer v-if="settingsStore.settings.enableNotificationDrawer" />
    
    <!-- 设置面板 -->
    <SettingsPanel />
  </div>
</template>

<style scoped>
.bilibili-optimizer {
  position: relative;
  pointer-events: auto;
}

.ui-rebuild {
  width: 100%;
  height: 100%;
}
</style>
