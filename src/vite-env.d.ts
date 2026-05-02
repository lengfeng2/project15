/// <reference types="vite/client" />

declare module '*.vue' {
  import type { DefineComponent } from 'vue'
  const component: DefineComponent<{}, {}, any>
  export default component
}

// 浏览器扩展 API 类型声明
declare namespace browser {
  namespace runtime {
    function sendMessage(message: any): Promise<any>
    const onMessage: {
      addListener(callback: (message: any, sender: any, sendResponse: any) => void): void
    }
    const onInstalled: {
      addListener(callback: (details: any) => void): void
    }
    function openOptionsPage(): Promise<void>
  }
  
  namespace storage {
    namespace local {
      function get(keys?: string | string[] | null): Promise<any>
      function set(items: any): Promise<void>
    }
  }
  
  namespace tabs {
    function query(queryInfo: any): Promise<any[]>
    function reload(tabId?: number, reloadProperties?: any): Promise<void>
  }
}
