<template>
  <div class="welcome-screen">
    <div class="welcome-content">
      <div class="logo">
        <svg width="120" height="120" viewBox="0 0 120 120" fill="none">
          <circle cx="60" cy="60" r="50" stroke="url(#gradient)" stroke-width="4"/>
          <circle cx="60" cy="60" r="35" stroke="url(#gradient)" stroke-width="3"/>
          <circle cx="60" cy="60" r="20" fill="url(#gradient)"/>
          <defs>
            <linearGradient id="gradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style="stop-color:#007AFF"/>
              <stop offset="100%" style="stop-color:#5856D6"/>
            </linearGradient>
          </defs>
        </svg>
      </div>
      
      <h1 class="app-title">LensView</h1>
      <p class="app-subtitle">专业的跨平台图片浏览器</p>
      
      <div class="features">
        <div class="feature-item">
          <span class="feature-icon">📸</span>
          <span class="feature-text">支持多种图片格式</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">🔍</span>
          <span class="feature-text">流畅的缩放与旋转</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">✨</span>
          <span class="feature-text">丰富的滤镜效果</span>
        </div>
        <div class="feature-item">
          <span class="feature-icon">🎬</span>
          <span class="feature-text">幻灯片播放</span>
        </div>
      </div>
      
      <button class="open-btn" @click="handleOpen">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
        打开图片
      </button>
      
      <div class="shortcuts-hint">
        <p>或按 <kbd>Cmd</kbd> + <kbd>O</kbd> 打开</p>
      </div>
    </div>
  </div>
</template>

<script setup>
const handleOpen = () => {
  // 触发打开文件对话框
  // 检测是否在 Electron 环境中
  if (window.require) {
    // 在 Electron 中通过 IPC 触发打开文件对话框
    const { ipcRenderer } = window.require('electron')
    ipcRenderer.send('open-files-dialog')
  } else {
    // 在浏览器中显示提示
    alert('请在 Electron 桌面应用中使用此功能\n\n在浏览器中只能预览界面')
  }
}
</script>

<style scoped>
.welcome-screen {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--bg-primary) 0%, #2a2a3a 100%);
}

.welcome-content {
  text-align: center;
  animation: fadeIn 0.6s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.logo {
  margin-bottom: 24px;
}

.logo svg {
  filter: drop-shadow(0 4px 12px rgba(0, 122, 255, 0.3));
}

.app-title {
  font-size: 48px;
  font-weight: 700;
  background: linear-gradient(135deg, #007AFF, #5856D6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 8px;
}

.app-subtitle {
  font-size: 18px;
  color: var(--text-secondary);
  margin-bottom: 48px;
}

.features {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  margin-bottom: 48px;
  max-width: 400px;
  margin-left: auto;
  margin-right: auto;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.feature-item:hover {
  background: rgba(255, 255, 255, 0.08);
  transform: translateY(-2px);
}

.feature-icon {
  font-size: 24px;
}

.feature-text {
  font-size: 14px;
  color: var(--text-secondary);
}

.open-btn {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 14px 32px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #007AFF, #5856D6);
  color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 122, 255, 0.3);
  transition: all 0.3s ease;
}

.open-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(0, 122, 255, 0.4);
}

.open-btn:active {
  transform: translateY(0);
}

.shortcuts-hint {
  margin-top: 24px;
  color: var(--text-muted);
  font-size: 14px;
}

.shortcuts-hint kbd {
  display: inline-block;
  padding: 4px 8px;
  margin: 0 2px;
  font-size: 12px;
  font-family: inherit;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
}
</style>
