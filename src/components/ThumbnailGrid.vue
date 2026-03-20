<template>
  <div class="thumbnail-overlay" @click.self="close">
    <div class="thumbnail-panel">
      <div class="panel-header">
        <h3>{{ folderName }} ({{ images.length }}张)</h3>
        <button class="close-btn" @click="close">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      
      <div class="thumbnails-wrapper" ref="containerRef">
        <div class="thumbnails-grid">
          <div 
            v-for="(img, index) in images" 
            :key="img.path"
            class="thumb-item"
            :class="{ active: index === currentIndex, selected: isSelected(index) }"
            @click="selectImage(index)"
            @dblclick="selectAndClose(index)"
          >
            <div class="thumb-img-wrapper">
              <img 
                v-if="thumbnails[index]"
                :src="thumbnails[index]"
                :alt="img.name"
                class="thumb-img"
                @error="(e) => e.target.style.display = 'none'"
              />
              <div v-else class="thumb-placeholder">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
                  <circle cx="8.5" cy="8.5" r="1.5"/>
                  <polyline points="21 15 16 10 5 21"/>
                </svg>
              </div>
            </div>
            <div class="thumb-name">{{ img.name }}</div>
          </div>
        </div>
      </div>
      
      <div class="panel-footer">
        <span class="nav-hint">↑↓←→ 导航 · Enter 选择 · Esc 关闭</span>
        <span class="current-info" v-if="currentIndex >= 0">
          {{ currentIndex + 1 }} / {{ images.length }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick, computed } from 'vue'

const props = defineProps({
  images: {
    type: Array,
    required: true
  },
  currentIndex: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['close', 'select'])

const containerRef = ref(null)
const thumbnails = ref({})
const selectedIndex = ref(-1)

const folderName = computed(() => {
  if (props.images.length > 0) {
    const path = props.images[0].path
    const parts = path.replace(/\\/g, '/').split('/')
    return parts.length > 1 ? parts[parts.length - 2] : ''
  }
  return ''
})

const isSelected = (index) => {
  return selectedIndex.value === index || (selectedIndex.value === -1 && index === props.currentIndex)
}

const loadThumbnails = async () => {
  // 非 Electron 环境，直接用路径
  if (!window.require) {
    for (let i = 0; i < props.images.length; i++) {
      thumbnails.value[i] = props.images[i].path
    }
    return
  }
  
  const { ipcRenderer } = window.require('electron')
  
  for (let i = 0; i < props.images.length; i++) {
    if (!thumbnails.value[i]) {
      try {
        const thumb = await ipcRenderer.invoke('read-thumbnail', props.images[i].path, 200)
        if (thumb) {
          thumbnails.value[i] = thumb
        } else {
          thumbnails.value[i] = props.images[i].path
        }
      } catch (error) {
        console.warn('Failed to load thumbnail, using file path:', error)
        thumbnails.value[i] = props.images[i].path
      }
    }
  }
}

const selectImage = (index) => {
  selectedIndex.value = index
  scrollToIndex(index)
}

const selectAndClose = (index) => {
  emit('select', index)
  close()
}

const scrollToIndex = (index) => {
  nextTick(() => {
    const container = containerRef.value
    if (!container) return
    
    const items = container.querySelectorAll('.thumb-item')
    if (items[index]) {
      items[index].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' })
    }
  })
}

const handleKeyDown = (e) => {
  const containerWidth = containerRef.value ? containerRef.value.clientWidth : 0
  const cols = Math.floor(containerWidth / 132) || 8
  const rows = Math.ceil(props.images.length / cols)
  let newIndex = selectedIndex.value === -1 ? props.currentIndex : selectedIndex.value
  
  switch (e.key) {
    case 'ArrowUp':
      newIndex = Math.max(0, newIndex - cols)
      e.preventDefault()
      break
    case 'ArrowDown':
      newIndex = Math.min(props.images.length - 1, newIndex + cols)
      e.preventDefault()
      break
    case 'ArrowLeft':
      newIndex = Math.max(0, newIndex - 1)
      e.preventDefault()
      break
    case 'ArrowRight':
      newIndex = Math.min(props.images.length - 1, newIndex + 1)
      e.preventDefault()
      break
    case 'Enter':
      if (selectedIndex.value >= 0) {
        selectAndClose(selectedIndex.value)
      }
      return
    case 'Escape':
      close()
      return
    case 'Home':
      newIndex = 0
      e.preventDefault()
      break
    case 'End':
      newIndex = props.images.length - 1
      e.preventDefault()
      break
    case 'PageUp':
      newIndex = Math.max(0, newIndex - cols * 3)
      e.preventDefault()
      break
    case 'PageDown':
      newIndex = Math.min(props.images.length - 1, newIndex + cols * 3)
      e.preventDefault()
      break
    default:
      return
  }
  
  selectedIndex.value = newIndex
  scrollToIndex(newIndex)
}

const close = () => {
  emit('close')
}

onMounted(() => {
  console.log('ThumbnailGrid mounted, currentIndex:', props.currentIndex)
  selectedIndex.value = props.currentIndex
  loadThumbnails()
  
  window.addEventListener('keydown', handleKeyDown)
  console.log('Keydown listener added')
  
  nextTick(() => {
    scrollToIndex(props.currentIndex)
  })
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyDown)
  console.log('ThumbnailGrid unmounted, keydown listener removed')
})
</script>

<style scoped>
.thumbnail-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.15s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.thumbnail-panel {
  background: var(--bg-secondary);
  border-radius: 12px;
  width: 95%;
  max-width: 1400px;
  max-height: 85vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  animation: slideUp 0.2s ease;
}

@keyframes slideUp {
  from { transform: translateY(20px); opacity: 0; }
  to { transform: translateY(0); opacity: 1; }
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid var(--border-color);
  background: var(--bg-tertiary);
  flex-shrink: 0;
}

.panel-header h3 {
  margin: 0;
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
}

.close-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 6px;
  color: var(--text-secondary);
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.15s;
}

.close-btn:hover {
  background: var(--hover-bg);
  color: var(--text-primary);
}

.thumbnails-wrapper {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 16px;
}

.thumbnails-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));
  gap: 12px;
  justify-items: center;
}

.thumb-item {
  cursor: pointer;
  border-radius: 8px;
  overflow: hidden;
  background: var(--bg-primary);
  border: 2px solid transparent;
  transition: all 0.15s ease;
  width: 100%;
  max-width: 140px;
}

.thumb-item:hover {
  border-color: var(--accent-color);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
}

.thumb-item.active {
  border-color: var(--accent-color);
  box-shadow: 0 0 0 2px var(--accent-color);
}

.thumb-item.selected {
  border-color: var(--accent-color);
  background: rgba(0, 122, 255, 0.1);
}

.thumb-img-wrapper {
  width: 100%;
  aspect-ratio: 1;
  background: var(--bg-tertiary);
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.thumb-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.thumb-placeholder {
  color: var(--text-muted);
  opacity: 0.5;
}

.thumb-name {
  padding: 8px 6px;
  font-size: 11px;
  color: var(--text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  text-align: center;
  background: var(--bg-secondary);
}

.panel-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 20px;
  border-top: 1px solid var(--border-color);
  background: var(--bg-tertiary);
  font-size: 12px;
  color: var(--text-muted);
  flex-shrink: 0;
}

.nav-hint {
  opacity: 0.7;
}

.current-info {
  font-weight: 500;
  color: var(--text-secondary);
}

/* 滚动条样式 */
.thumbnails-wrapper::-webkit-scrollbar {
  width: 8px;
}

.thumbnails-wrapper::-webkit-scrollbar-track {
  background: transparent;
}

.thumbnails-wrapper::-webkit-scrollbar-thumb {
  background: var(--border-color);
  border-radius: 4px;
}

.thumbnails-wrapper::-webkit-scrollbar-thumb:hover {
  background: var(--text-muted);
}
</style>
