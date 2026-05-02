import browser from 'webextension-polyfill'

// 消息处理
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
  // 处理来自内容脚本的消息
  switch (request.type) {
    case 'GET_SETTINGS':
      // 从存储中获取设置
      browser.storage.local.get().then((settings) => {
        sendResponse(settings)
      })
      return true
    
    case 'UPDATE_SETTINGS':
      // 更新存储中的设置
      browser.storage.local.set(request.settings).then(() => {
        sendResponse({ success: true })
      })
      return true
    
    default:
      return false
  }
})

// 插件安装时的初始化
browser.runtime.onInstalled.addListener(async () => {
  // 设置默认配置
  const defaultSettings = {
    theme: 'light',
    primaryColor: '#00A1D6',
    fontFamily: 'system-ui',
    displayDensity: 'comfortable',
    enableUIRebuild: true,
    enableCardBeauty: true,
    enableSidebar: true,
    enableRecommendationOptimization: true,
    enableFastForward: true
  }
  
  await browser.storage.local.set(defaultSettings)
  console.log('Bilibili 优化插件已安装，默认设置已初始化')
})
