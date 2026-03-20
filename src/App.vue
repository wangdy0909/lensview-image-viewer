<template>
  <div 
    class="app-container"
    @dragover.prevent="handleDragOver"
    @dragleave.prevent="handleDragLeave"
    @drop.prevent="handleDrop"
    :class="{ 'drag-over': isDragOver }"
  >
    <!-- 欢迎界面 -->
    <WelcomeScreen v-if="!images.length" @open="handleOpen" />
    
    <!-- 主界面 -->
    <MainView 
      v-else
      :images="images"
      :current-index="currentIndex"
      @navigate="handleNavigate"
      @navigate-to="handleNavigateTo"
      @zoom="handleZoom"
      @rotate="handleRotate"
      @flip="handleFlip"
      @filter="handleFilter"
      @toggle-fullscreen="handleToggleFullscreen"
      @toggle-slideshow="handleToggleSlideshow"
      @open="handleOpen"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, watch } from 'vue'
import WelcomeScreen from './components/WelcomeScreen.vue'
import MainView from './components/MainView.vue'

const images = ref([])
const currentIndex = ref(0)
const isDragOver = ref(false)

let ipcRenderer = null

onMounted(() => {
  console.log('App mounted')
  
  if (typeof window !== 'undefined' && window.require) {
    try {
      const electron = window.require('electron')
      ipcRenderer = electron.ipcRenderer
      console.log('Electron IPC available')
      
      ipcRenderer.on('images-loaded', (event, data) => {
        console.log('Images loaded via IPC:', data)
        images.value = data.images || []
        currentIndex.value = data.currentIndex || 0
      })
      
      console.log('IPC listener registered')
    } catch (error) {
      console.error('Failed to setup IPC:', error)
    }
  } else {
    console.log('Not in Electron environment')
  }
})

onUnmounted(() => {
  if (ipcRenderer) {
    ipcRenderer.removeAllListeners('images-loaded')
  }
})

watch([images, currentIndex], () => {
  if (images.value.length > 0 && currentIndex.value < images.value.length) {
    const name = images.value[currentIndex.value]?.name || 'LensView'
    if (ipcRenderer) {
      ipcRenderer.invoke('set-title', 'LensView - ' + name)
    }
  } else {
    if (ipcRenderer) {
      ipcRenderer.invoke('set-title', 'LensView')
    }
  }
}, { immediate: true })

const handleOpen = () => {
  console.log('handleOpen called')
  if (ipcRenderer) {
    ipcRenderer.send('open-files-dialog')
  }
}

const handleDragOver = (e) => {
  console.log('Drag over')
  isDragOver.value = true
}

const handleDragLeave = (e) => {
  console.log('Drag leave')
  isDragOver.value = false
}

const handleDrop = async (e) => {
  console.log('Drop event')
  isDragOver.value = false
  
  if (!ipcRenderer) {
    console.log('Not in Electron environment, cannot handle drop')
    return
  }
  
  const files = e.dataTransfer.files
  if (files.length === 0) {
    console.log('No files dropped')
    return
  }
  
  console.log('Files dropped:', files.length)
  
  // 转换文件路径并发送到主进程
  const filePaths = []
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    // 浏览器环境下使用 file.name，但在 Electron 中需要使用 file.path
    if (file.path) {
      filePaths.push(file.path)
      console.log('File path:', file.path)
    } else {
      console.log('File has no path (browser environment?):', file.name)
    }
  }
  
  if (filePaths.length > 0) {
    try {
      const result = await ipcRenderer.invoke('open-dropped-files', filePaths)
      console.log('Dropped files processed:', result)
    } catch (error) {
      console.error('Error processing dropped files:', error)
    }
  }
}

const handleNavigate = (direction) => {
  if (typeof direction === 'number') {
    if (direction >= 0 && direction < images.value.length) {
      currentIndex.value = direction
    }
  } else if (direction === 'prev' && currentIndex.value > 0) {
    currentIndex.value--
  } else if (direction === 'next' && currentIndex.value < images.value.length - 1) {
    currentIndex.value++
  }
}

const handleNavigateTo = (path) => {
  const index = images.value.findIndex(img => img.path === path)
  if (index !== -1) {
    currentIndex.value = index
  }
}

const handleZoom = (type) => {}

const handleRotate = (degrees) => {}

const handleFlip = (direction) => {}

const handleFilter = (filter) => {}

const handleToggleFullscreen = () => {}

const handleToggleSlideshow = () => {}
</script>

<style scoped>
.app-container {
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: var(--bg-primary);
}

.app-container.drag-over {
  background: rgba(0, 122, 255, 0.1);
}

.app-container.drag-over::after {
  content: '释放以打开图片';
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  font-size: 24px;
  color: var(--accent-color);
  z-index: 10000;
  pointer-events: none;
}
</style>
