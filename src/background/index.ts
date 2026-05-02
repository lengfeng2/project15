import browser from 'webextension-polyfill'

interface MessageRequest {
  type: string
  settings?: Record<string, any>
}

browser.runtime.onMessage.addListener((request: unknown, _sender, sendResponse) => {
  const msg = request as MessageRequest
  
  switch (msg.type) {
    case 'GET_SETTINGS':
      browser.storage.local.get().then((settings) => {
        sendResponse(settings)
      })
      return true
    
    case 'UPDATE_SETTINGS':
      browser.storage.local.set(msg.settings || {}).then(() => {
        sendResponse({ success: true })
      })
      return true
    
    default:
      return true
  }
})

browser.runtime.onInstalled.addListener(async () => {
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
