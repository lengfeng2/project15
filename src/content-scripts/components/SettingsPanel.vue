<script setup lang="ts">
import { ref, watch, onMounted, onUnmounted } from 'vue'
import { 
  NDrawer,
  NDrawerContent,
  NTabs,
  NTabPane,
  NSwitch,
  NSelect,
  NInput,
  NButton,
  NIcon,
  NColorPicker,
  NSlider,
  NInputNumber,
  NDivider,
  NTag,
  useMessage
} from 'naive-ui'
import { 
  SettingOutlined, 
  PaletteOutlined, 
  LayoutOutlined, 
  VideoCameraOutlined,
  BellOutlined,
  InfoOutlined,
  CheckOutlined,
  ReloadOutlined
} from '@vicons/antd'
import { useSettingsStore } from '@/stores/settings'
import { useThemeStore } from '@/stores/theme'

const settingsStore = useSettingsStore()
const themeStore = useThemeStore()
const message = useMessage()

const showDrawer = ref(false)
const activeTab = ref('general')

// 临时设置状态（用于预览）
const tempSettings = ref({ ...settingsStore.settings })

// 主题选项
const themeOptions = [
  { label: '浅色模式', value: 'light' },
  { label: '暗色模式', value: 'dark' },
  { label: '跟随系统', value: 'auto' }
]

// 显示密度选项
const densityOptions = [
  { label: '紧凑', value: 'compact' },
  { label: '舒适', value: 'comfortable' },
  { label: '宽松', value: 'spacious' }
]

// 字体选项
const fontOptions = [
  { label: '系统默认', value: 'system-ui, -apple-system, sans-serif' },
  { label: '微软雅黑', value: '"Microsoft YaHei", sans-serif' },
  { label: '思源黑体', value: '"Source Han Sans", sans-serif' },
  { label: '苹方', value: '"PingFang SC", sans-serif' }
]

// 预设主题色
const presetColors = [
  '#00A1D6', // B站蓝
  '#FF6B6B', // 珊瑚红
  '#4ECDC4', // 青色
  '#45B7D1', // 天蓝色
  '#96CEB4', // 浅绿色
  '#FFEAA7', // 浅黄色
  '#DDA0DD', // 淡紫色
  '#F38181', // 三文鱼色
  '#AA96DA', // 薰衣草色
  '#FCBAD3'  // 浅粉色
]

// 屏蔽关键词输入
const keywordInput = ref('')

// 打开设置面板
function openPanel() {
  // 同步当前设置到临时状态
  tempSettings.value = { ...settingsStore.settings }
  showDrawer.value = true
}

// 关闭设置面板
function closePanel() {
  showDrawer.value = false
}

// 保存设置
async function saveSettings() {
  await settingsStore.updateSettings(tempSettings.value)
  message.success('设置已保存')
  closePanel()
}

// 重置设置
function resetSettings() {
  settingsStore.resetSettings()
  tempSettings.value = { ...settingsStore.settings }
  message.info('已重置为默认设置')
}

// 添加屏蔽关键词
function addBlockedKeyword() {
  const keyword = keywordInput.value.trim()
  if (keyword && !tempSettings.value.blockedKeywords.includes(keyword)) {
    tempSettings.value.blockedKeywords.push(keyword)
    keywordInput.value = ''
  }
}

// 移除屏蔽关键词
function removeBlockedKeyword(keyword: string) {
  const index = tempSettings.value.blockedKeywords.indexOf(keyword)
  if (index > -1) {
    tempSettings.value.blockedKeywords.splice(index, 1)
  }
}

// 处理键盘事件
function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    addBlockedKeyword()
  }
}

// 监听打开设置面板的事件
function handleOpenEvent() {
  openPanel()
}

onMounted(() => {
  window.addEventListener('open-settings-panel', handleOpenEvent)
})

onUnmounted(() => {
  window.removeEventListener('open-settings-panel', handleOpenEvent)
})
</script>

<template>
  <div class="settings-panel">
    <!-- 设置按钮（通常由其他组件触发） -->
    
    <!-- 设置抽屉 -->
    <NDrawer
      v-model:show="showDrawer"
      placement="right"
      :width="500"
      :mask-closable="true"
    >
      <NDrawerContent title="设置面板" :closable="true">
        <!-- 底部操作栏 -->
        <template #footer>
          <div class="footer-actions flex justify-end gap-3">
            <NButton @click="resetSettings">
              <NIcon class="mr-1"><ReloadOutlined /></NIcon>
              重置
            </NButton>
            <NButton type="primary" @click="saveSettings">
              <NIcon class="mr-1"><CheckOutlined /></NIcon>
              保存设置
            </NButton>
          </div>
        </template>
        
        <!-- 标签页 -->
        <NTabs v-model:value="activeTab" type="line">
          <!-- 常规设置 -->
          <NTabPane name="general" tab="常规设置">
            <template #tab>
              <span class="flex items-center">
                <NIcon class="mr-2"><SettingOutlined /></NIcon>
                常规设置
              </span>
            </template>
            
            <div class="space-y-6">
              <!-- 主题设置 -->
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center mb-2">
                  <span class="font-medium">主题模式</span>
                </div>
                <NSelect
                  v-model:value="tempSettings.theme"
                  :options="themeOptions"
                  placeholder="选择主题模式"
                  style="width: 100%;"
                />
              </div>
              
              <!-- 主题色 -->
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center mb-2">
                  <span class="font-medium">主题色</span>
                </div>
                <div class="flex items-center gap-3">
                  <NColorPicker
                    v-model:value="tempSettings.primaryColor"
                    :show-alpha="false"
                  />
                  <div class="flex gap-2 flex-wrap">
                    <div
                      v-for="color in presetColors"
                      :key="color"
                      class="w-8 h-8 rounded-full cursor-pointer border-2 transition-all"
                      :class="{ 'border-black dark:border-white': tempSettings.primaryColor === color, 'border-transparent': tempSettings.primaryColor !== color }"
                      :style="{ backgroundColor: color }"
                      @click="tempSettings.primaryColor = color"
                    />
                  </div>
                </div>
              </div>
              
              <!-- 字体设置 -->
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center mb-2">
                  <span class="font-medium">字体设置</span>
                </div>
                <NSelect
                  v-model:value="tempSettings.fontFamily"
                  :options="fontOptions"
                  placeholder="选择字体"
                  style="width: 100%;"
                />
              </div>
              
              <!-- 显示密度 -->
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center mb-2">
                  <span class="font-medium">显示密度</span>
                </div>
                <NSelect
                  v-model:value="tempSettings.displayDensity"
                  :options="densityOptions"
                  placeholder="选择显示密度"
                  style="width: 100%;"
                />
              </div>
              
              <NDivider />
              
              <!-- 功能开关 -->
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">首页 UI 重构</span>
                  <NSwitch v-model:value="tempSettings.enableUIRebuild" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  启用后将替换 Bilibili 原始首页布局
                </p>
              </div>
              
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">视频卡片美化</span>
                  <NSwitch v-model:value="tempSettings.enableCardBeauty" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  优化视频卡片的视觉效果和交互体验
                </p>
              </div>
              
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">顶部导航优化</span>
                  <NSwitch v-model:value="tempSettings.enableHeaderOptimization" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  替换原始顶部导航栏，提供更简洁的体验
                </p>
              </div>
              
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">侧边栏菜单</span>
                  <NSwitch v-model:value="tempSettings.enableSidebar" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  显示可折叠的侧边栏导航菜单
                </p>
              </div>
            </div>
          </NTabPane>
          
          <!-- 推荐设置 -->
          <NTabPane name="recommendation" tab="推荐设置">
            <template #tab>
              <span class="flex items-center">
                <NIcon class="mr-2"><VideoCameraOutlined /></NIcon>
                推荐设置
              </span>
            </template>
            
            <div class="space-y-6">
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">推荐流优化</span>
                  <NSwitch v-model:value="tempSettings.enableRecommendationOptimization" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  优化推荐视频的展示方式和交互体验
                </p>
              </div>
              
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">预览视频快进</span>
                  <NSwitch v-model:value="tempSettings.enableFastForward" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  为首页预览视频添加快进/快退控制
                </p>
              </div>
              
              <NDivider />
              
              <!-- 屏蔽关键词 -->
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center mb-2">
                  <span class="font-medium">屏蔽关键词</span>
                </div>
                <p class="text-xs text-[var(--text-secondary)] mb-2">
                  标题中包含以下关键词的视频将被降低推荐优先级
                </p>
                <div class="flex gap-2 mb-3">
                  <NInput
                    v-model:value="keywordInput"
                    placeholder="输入关键词后按回车添加"
                    @keydown="handleKeydown"
                    style="flex: 1;"
                  />
                  <NButton type="primary" @click="addBlockedKeyword">
                    添加
                  </NButton>
                </div>
                <div class="flex flex-wrap gap-2">
                  <NTag
                    v-for="keyword in tempSettings.blockedKeywords"
                    :key="keyword"
                    closable
                    @close="removeBlockedKeyword(keyword)"
                  >
                    {{ keyword }}
                  </NTag>
                  <span
                    v-if="tempSettings.blockedKeywords.length === 0"
                    class="text-xs text-[var(--text-secondary)]"
                  >
                    暂无屏蔽关键词
                  </span>
                </div>
              </div>
              
              <NDivider />
              
              <!-- 播放设置 -->
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">自动跳过片头</span>
                  <NSwitch v-model:value="tempSettings.autoSkipIntro" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  视频播放时自动跳过片头
                </p>
              </div>
              
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">自动连播</span>
                  <NSwitch v-model:value="tempSettings.autoPlayNext" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  视频播放结束后自动播放下一个推荐视频
                </p>
              </div>
            </div>
          </NTabPane>
          
          <!-- 外观设置 -->
          <NTabPane name="appearance" tab="外观设置">
            <template #tab>
              <span class="flex items-center">
                <NIcon class="mr-2"><PaletteOutlined /></NIcon>
                外观设置
              </span>
            </template>
            
            <div class="space-y-6">
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">自定义背景</span>
                  <NSwitch v-model:value="tempSettings.enableCustomBackground" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  使用自定义背景图片或渐变背景
                </p>
              </div>
              
              <div
                v-if="tempSettings.enableCustomBackground"
                class="setting-item mt-4"
              >
                <div class="setting-label flex justify-between items-center mb-2">
                  <span class="font-medium">背景图片 URL</span>
                </div>
                <NInput
                  v-model:value="tempSettings.customBackgroundUrl"
                  placeholder="输入背景图片 URL（留空使用预设渐变）"
                  style="width: 100%;"
                />
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  支持 jpg、png、webp 等格式
                </p>
              </div>
              
              <NDivider />
              
              <!-- 通知设置 -->
              <div class="setting-item">
                <div class="setting-label flex justify-between items-center">
                  <span class="font-medium">通知抽屉</span>
                  <NSwitch v-model:value="tempSettings.enableNotificationDrawer" />
                </div>
                <p class="text-xs text-[var(--text-secondary)] mt-1">
                  启用通知抽屉功能，集中管理各类通知
                </p>
              </div>
            </div>
          </NTabPane>
          
          <!-- 关于 -->
          <NTabPane name="about" tab="关于">
            <template #tab>
              <span class="flex items-center">
                <NIcon class="mr-2"><InfoOutlined /></NIcon>
                关于
              </span>
            </template>
            
            <div class="space-y-6 text-center">
              <div class="text-6xl mb-4">
              </div>
              <h2 class="text-2xl font-bold mb-2">Bilibili 体验优化插件</h2>
              <p class="text-[var(--text-secondary)] mb-6">版本 1.0.0</p>
              
              <NDivider />
              
              <div class="text-left space-y-3">
                <p class="text-sm">
                  <strong>功能特性：</strong>
                </p>
                <ul class="list-disc list-inside text-sm text-[var(--text-secondary)] space-y-1">
                  <li>首页 UI 重构，更简洁的浏览体验</li>
                  <li>视频卡片美化，提升视觉效果</li>
                  <li>暗色模式支持，保护眼睛</li>
                  <li>自定义主题色，个性化设置</li>
                  <li>推荐流优化，屏蔽不喜欢的内容</li>
                  <li>通知抽屉，集中管理消息</li>
                  <li>自定义背景，打造专属页面</li>
                </ul>
              </div>
              
              <NDivider />
              
              <p class="text-xs text-[var(--text-secondary)]">
                本插件仅供学习交流使用，请勿用于商业用途。<br />
                如有问题或建议，欢迎反馈。
              </p>
            </div>
          </NTabPane>
        </NTabs>
      </NDrawerContent>
    </NDrawer>
  </div>
</template>

<style scoped>
.setting-item {
  padding: 8px 0;
}

.setting-label {
  font-size: 14px;
}

:deep(.n-drawer-content) {
  background-color: var(--card-background);
  color: var(--text-color);
}

:deep(.n-tabs-tab) {
  color: var(--text-secondary);
}

:deep(.n-tabs-tab--active) {
  color: var(--primary-color);
}

:deep(.n-divider) {
  border-color: var(--border-color);
}

.footer-actions {
  padding-top: 16px;
  border-top: 1px solid var(--border-color);
}

/* 预设颜色选择器 */
.setting-item .w-8 {
  transition: transform 0.2s ease;
}

.setting-item .w-8:hover {
  transform: scale(1.1);
}
</style>
