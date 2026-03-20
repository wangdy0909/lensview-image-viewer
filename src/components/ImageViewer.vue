<template>
  <div class="image-viewer" ref="viewerRef" @wheel="handleWheel">
    <div 
      class="image-wrapper"
      :style="wrapperStyle"
    >
      <img 
        :src="imageSrc"
        :alt="alt"
        :style="imageStyle"
        @load="handleImageLoad"
        @error="handleImageError"
        draggable="false"
        @mousedown="handleImageMouseDown"
      />
      
      <!-- 文字输入框 -->
      <div 
        v-if="showTextInput" 
        class="text-input-overlay"
        :style="textInputStyle"
      >
        <input 
          ref="textInputRef"
          v-model="textInputValue"
          @keydown.enter="confirmTextInput"
          @keydown.esc="cancelTextInput"
          @blur="confirmTextInput"
          placeholder="输入文字..."
          autofocus
        />
      </div>
    </div>
    
    <!-- 标注画布 - 放在wrapper外面 -->
    <canvas 
      v-if="showAnnotate"
      ref="canvasRef"
      class="annotation-canvas"
      :width="canvasWidth"
      :height="canvasHeight"
      @mousedown="startDraw"
      @mousemove="draw"
      @mouseup="endDraw"
      @mouseleave="endDraw"
    ></canvas>
    
    <!-- 裁剪画布 - 放在wrapper外面 -->
    <canvas 
      v-if="showCrop"
      ref="cropCanvasRef"
      class="crop-canvas"
      :width="canvasWidth"
      :height="canvasHeight"
      @mousedown="startCrop"
      @mousemove="updateCrop"
      @mouseup="endCrop"
      @mouseleave="endCrop"
    ></canvas>
    
    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-overlay">
      <div class="loading-spinner"></div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch, nextTick } from 'vue'

const props = defineProps({
  src: {
    type: String,
    required: true
  },
  zoom: {
    type: Number,
    default: 100
  },
  rotation: {
    type: Number,
    default: 0
  },
  flipX: {
    type: Boolean,
    default: false
  },
  flipY: {
    type: Boolean,
    default: false
  },
  filter: {
    type: String,
    default: 'none'
  },
  // 图片调整参数
  brightness: {
    type: Number,
    default: 100
  },
  contrast: {
    type: Number,
    default: 100
  },
  saturation: {
    type: Number,
    default: 100
  },
  hue: {
    type: Number,
    default: 0
  },
  blur: {
    type: Number,
    default: 0
  },
  showAnnotate: {
    type: Boolean,
    default: false
  },
  annotateTool: {
    type: String,
    default: 'pen'
  },
  annotateColor: {
    type: String,
    default: '#FF3B30'
  },
  annotateSize: {
    type: Number,
    default: 3
  },
  annotations: {
    type: Array,
    default: () => []
  },
  showCrop: {
    type: Boolean,
    default: false
  },
  cropRect: {
    type: Object,
    default: () => ({ x: 0, y: 0, width: 0, height: 0 })
  },
  cropRatio: {
    type: Object,
    default: () => ({ w: 0, h: 0 })
  }
})

const emit = defineEmits(['zoom-change', 'image-loaded', 'annotation-add', 'annotation-clear', 'crop-change'])

const viewerRef = ref(null)
const canvasRef = ref(null)
const isLoading = ref(true)
const isDragging = ref(false)
const isLoaded = ref(false)
const position = ref({ x: 0, y: 0 })
const dragStart = ref({ x: 0, y: 0 })
const lastPosition = ref({ x: 0, y: 0 })
const imageSrc = ref('')
const alt = ref('')
const imageSize = ref({ width: 0, height: 0 })

// 标注相关 - canvas尺寸跟随viewer
const canvasWidth = ref(800)
const canvasHeight = ref(600)
const isDrawing = ref(false)
const drawStart = ref({ x: 0, y: 0 })
const currentPath = ref([])

// 文字输入相关
const showTextInput = ref(false)
const textInputValue = ref('')
const textInputPosition = ref({ x: 0, y: 0 })
const textInputRef = ref(null)

// 裁剪相关
const cropCanvasRef = ref(null)
const isCropping = ref(false)
const cropStart = ref({ x: 0, y: 0 })
const currentCropRect = ref({ x: 0, y: 0, width: 0, height: 0 })

// 裁剪函数
const startCrop = (e) => {
  if (!props.showCrop) return
  isCropping.value = true
  const rect = cropCanvasRef.value.getBoundingClientRect()
  cropStart.value = {
    x: e.clientX - rect.left,
    y: e.clientY - rect.top
  }
  currentCropRect.value = {
    x: cropStart.value.x,
    y: cropStart.value.y,
    width: 0,
    height: 0
  }
}

const updateCrop = (e) => {
  if (!isCropping.value || !props.showCrop) return
  
  const rect = cropCanvasRef.value.getBoundingClientRect()
  const currentX = e.clientX - rect.left
  const currentY = e.clientY - rect.top
  const bounds = getImageDisplayBounds()
  
  let x = Math.min(cropStart.value.x, currentX)
  let y = Math.min(cropStart.value.y, currentY)
  let width = Math.abs(currentX - cropStart.value.x)
  let height = Math.abs(currentY - cropStart.value.y)
  
  // 如果有固定比例，保持比例约束
  if (props.cropRatio.w > 0 && props.cropRatio.h > 0) {
    const cropRatio = props.cropRatio.w / props.cropRatio.h
    
    // 从起点开始，保持比例
    if (width / height > cropRatio) {
      width = height * cropRatio
    } else {
      height = width / cropRatio
    }
    
    // 确保从起点开始
    x = cropStart.value.x
    y = cropStart.value.y
    
    // 如果是向左/上拖动
    if (currentX < cropStart.value.x) {
      x = cropStart.value.x - width
    }
    if (currentY < cropStart.value.y) {
      y = cropStart.value.y - height
    }
  }
  
  // 约束起点到图片区域
  x = Math.max(bounds.x, Math.min(bounds.x + bounds.width - width, x))
  y = Math.max(bounds.y, Math.min(bounds.y + bounds.height - height, y))
  
  currentCropRect.value = { x, y, width, height }
  emit('crop-change', currentCropRect.value)
  drawCropOverlay()
}

const endCrop = () => {
  isCropping.value = false
}

const drawCropOverlay = () => {
  const canvas = cropCanvasRef.value
  if (!canvas) return
  
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  // 更新canvas尺寸
  canvasWidth.value = canvas.width
  canvasHeight.value = canvas.height
  
  const bounds = getImageDisplayBounds()
  
  console.log('drawCropOverlay - bounds:', bounds)
  console.log('drawCropOverlay - currentCropRect:', currentCropRect.value)
  
  // 直接使用当前裁剪区域
  let cropX = currentCropRect.value.x
  let cropY = currentCropRect.value.y
  let cropW = currentCropRect.value.width
  let cropH = currentCropRect.value.height
  
  // 约束到图片范围内
  cropX = Math.max(bounds.x, cropX)
  cropY = Math.max(bounds.y, cropY)
  cropW = Math.min(bounds.x + bounds.width - cropX, cropW)
  cropH = Math.min(bounds.y + bounds.height - cropY, cropH)
  
  // 如果裁剪区域无效，清除并返回
  if (cropW <= 0 || cropH <= 0) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.clearRect(bounds.x, bounds.y, bounds.width, bounds.height)
    return
  }
  
  // 绘制半透明遮罩（在图片区域外）
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  
  // 清除图片显示区域
  ctx.clearRect(bounds.x, bounds.y, bounds.width, bounds.height)
  
  // 绘制半透明遮罩在图片内（裁剪区域外）
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)'
  ctx.fillRect(bounds.x, bounds.y, bounds.width, bounds.height)
  
  // 清除裁剪区域（显示原图）
  ctx.clearRect(cropX, cropY, cropW, cropH)
  
  // 绘制裁剪边框
  ctx.strokeStyle = '#007AFF'
  ctx.lineWidth = 2
  ctx.setLineDash([5, 5])
  ctx.strokeRect(cropX, cropY, cropW, cropH)
  
  // 绘制网格线
  ctx.setLineDash([])
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)'
  ctx.lineWidth = 1
  const thirdW = cropW / 3
  const thirdH = cropH / 3
  ctx.beginPath()
  ctx.moveTo(cropX + thirdW, cropY)
  ctx.lineTo(cropX + thirdW, cropY + cropH)
  ctx.moveTo(cropX + thirdW * 2, cropY)
  ctx.lineTo(cropX + thirdW * 2, cropY + cropH)
  ctx.moveTo(cropX, cropY + thirdH)
  ctx.lineTo(cropX + cropW, cropY + thirdH)
  ctx.moveTo(cropX, cropY + thirdH * 2)
  ctx.lineTo(cropX + cropW, cropY + thirdH * 2)
  ctx.stroke()
  
  // 绘制角落调整手柄
  ctx.fillStyle = '#007AFF'
  const handleSize = 8
  ctx.fillRect(cropX - handleSize/2, cropY - handleSize/2, handleSize, handleSize)
  ctx.fillRect(cropX + cropW - handleSize/2, cropY - handleSize/2, handleSize, handleSize)
  ctx.fillRect(cropX - handleSize/2, cropY + cropH - handleSize/2, handleSize, handleSize)
  ctx.fillRect(cropX + cropW - handleSize/2, cropY + cropH - handleSize/2, handleSize, handleSize)
}

// 更新canvas尺寸
const updateCanvasSize = () => {
  if (viewerRef.value) {
    canvasWidth.value = viewerRef.value.clientWidth
    canvasHeight.value = viewerRef.value.clientHeight
  }
}

// 获取图片在canvas上的显示位置
const getImageDisplayBounds = () => {
  const viewer = viewerRef.value
  if (!viewer) return { x: 0, y: 0, width: 800, height: 600, scale: 1 }
  
  const imgEl = viewer.querySelector('img')
  if (!imgEl) return { x: 0, y: 0, width: 800, height: 600, scale: 1 }
  
  const rect = imgEl.getBoundingClientRect()
  const viewerRect = viewer.getBoundingClientRect()
  
  // 计算相对于viewer（也是canvas）的偏移
  // canvas 坐标原点在 viewer 左上角
  const x = rect.left - viewerRect.left
  const y = rect.top - viewerRect.top
  
  return {
    x,
    y,
    width: rect.width,
    height: rect.height,
    scale: imageSize.value.width > 0 ? rect.width / imageSize.value.width : 1
  }
}

// 屏幕坐标转图片坐标
const screenToImage = (sx, sy) => {
  const bounds = getImageDisplayBounds()
  return {
    x: (sx - bounds.x) / bounds.scale,
    y: (sy - bounds.y) / bounds.scale
  }
}

// 图片坐标转屏幕坐标
const imageToScreen = (ix, iy) => {
  const bounds = getImageDisplayBounds()
  return {
    x: ix * bounds.scale + bounds.x,
    y: iy * bounds.scale + bounds.y
  }
}

// 重绘所有已保存的标注
const redrawCanvas = () => {
  const canvas = canvasRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  
  props.annotations.forEach(ann => {
    ctx.strokeStyle = ann.color
    ctx.fillStyle = ann.color
    ctx.lineWidth = ann.size
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    
    if (ann.type === 'pen' && ann.points.length > 1) {
      ctx.beginPath()
      const start = imageToScreen(ann.points[0].x, ann.points[0].y)
      ctx.moveTo(start.x, start.y)
      for (let i = 1; i < ann.points.length; i++) {
        const pt = imageToScreen(ann.points[i].x, ann.points[i].y)
        ctx.lineTo(pt.x, pt.y)
      }
      ctx.stroke()
    } else if (ann.type === 'arrow') {
      const from = imageToScreen(ann.start.x, ann.start.y)
      const to = imageToScreen(ann.end.x, ann.end.y)
      drawArrow(ctx, from.x, from.y, to.x, to.y)
    } else if (ann.type === 'rect') {
      const from = imageToScreen(ann.start.x, ann.start.y)
      const to = imageToScreen(ann.end.x, ann.end.y)
      ctx.strokeRect(from.x, from.y, to.x - from.x, to.y - from.y)
    } else if (ann.type === 'circle') {
      const from = imageToScreen(ann.start.x, ann.start.y)
      const to = imageToScreen(ann.end.x, ann.end.y)
      const cx = (from.x + to.x) / 2
      const cy = (from.y + to.y) / 2
      const rx = Math.abs(to.x - from.x) / 2
      const ry = Math.abs(to.y - from.y) / 2
      ctx.beginPath()
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
      ctx.stroke()
    } else if (ann.type === 'text' && ann.text) {
      const pos = imageToScreen(ann.start.x, ann.start.y)
      ctx.font = `${ann.size * 4}px sans-serif`
      ctx.fillText(ann.text, pos.x, pos.y)
    }
  })
}

const startDraw = (e) => {
  if (!props.showAnnotate) return
  isDrawing.value = true
  updateCanvasSize()
  
  const canvas = canvasRef.value
  const rect = canvas.getBoundingClientRect()
  const sx = e.clientX - rect.left
  const sy = e.clientY - rect.top
  
  const imgPos = screenToImage(sx, sy)
  drawStart.value = { x: imgPos.x, y: imgPos.y }
  currentPath.value = [{ x: imgPos.x, y: imgPos.y }]
}

const draw = (e) => {
  if (!isDrawing.value || !props.showAnnotate) return
  updateCanvasSize()
  
  const canvas = canvasRef.value
  const ctx = canvas.getContext('2d')
  const rect = canvas.getBoundingClientRect()
  const sx = e.clientX - rect.left
  const sy = e.clientY - rect.top
  
  const imgPos = screenToImage(sx, sy)
  
  redrawCanvas()
  
  ctx.strokeStyle = props.annotateColor
  ctx.fillStyle = props.annotateColor
  ctx.lineWidth = props.annotateSize
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
  
  if (props.annotateTool === 'pen') {
    currentPath.value.push({ x: imgPos.x, y: imgPos.y })
    ctx.beginPath()
    const start = imageToScreen(currentPath.value[0].x, currentPath.value[0].y)
    ctx.moveTo(start.x, start.y)
    for (let i = 1; i < currentPath.value.length; i++) {
      const pt = imageToScreen(currentPath.value[i].x, currentPath.value[i].y)
      ctx.lineTo(pt.x, pt.y)
    }
    ctx.stroke()
  } else if (props.annotateTool === 'arrow') {
    const from = imageToScreen(drawStart.value.x, drawStart.value.y)
    const to = imageToScreen(imgPos.x, imgPos.y)
    drawArrow(ctx, from.x, from.y, to.x, to.y)
  } else if (props.annotateTool === 'rect') {
    const from = imageToScreen(drawStart.value.x, drawStart.value.y)
    const to = imageToScreen(imgPos.x, imgPos.y)
    ctx.strokeRect(from.x, from.y, to.x - from.x, to.y - from.y)
  } else if (props.annotateTool === 'circle') {
    const from = imageToScreen(drawStart.value.x, drawStart.value.y)
    const to = imageToScreen(imgPos.x, imgPos.y)
    const cx = (from.x + to.x) / 2
    const cy = (from.y + to.y) / 2
    const rx = Math.abs(to.x - from.x) / 2
    const ry = Math.abs(to.y - from.y) / 2
    ctx.beginPath()
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
    ctx.stroke()
  }
}

const endDraw = (e) => {
  if (!isDrawing.value || !props.showAnnotate) return
  isDrawing.value = false
  
  const canvas = canvasRef.value
  const rect = canvas.getBoundingClientRect()
  const sx = e.clientX - rect.left
  const sy = e.clientY - rect.top
  
  const imgPos = screenToImage(sx, sy)
  
  let annotation = null
  
  if (props.annotateTool === 'pen' && currentPath.value.length > 1) {
    annotation = {
      type: 'pen',
      color: props.annotateColor,
      size: props.annotateSize,
      points: [...currentPath.value]
    }
  } else if (props.annotateTool === 'arrow') {
    annotation = {
      type: 'arrow',
      color: props.annotateColor,
      size: props.annotateSize,
      start: { ...drawStart.value },
      end: { x: imgPos.x, y: imgPos.y }
    }
  } else if (props.annotateTool === 'rect') {
    annotation = {
      type: 'rect',
      color: props.annotateColor,
      size: props.annotateSize,
      start: { ...drawStart.value },
      end: { x: imgPos.x, y: imgPos.y }
    }
  } else if (props.annotateTool === 'circle') {
    annotation = {
      type: 'circle',
      color: props.annotateColor,
      size: props.annotateSize,
      start: { ...drawStart.value },
      end: { x: imgPos.x, y: imgPos.y }
    }
  } else if (props.annotateTool === 'text') {
    // 显示文字输入框
    showTextInput.value = true
    textInputValue.value = ''
    textInputPosition.value = { x: imgPos.x, y: imgPos.y }
    setTimeout(() => {
      if (textInputRef.value) textInputRef.value.focus()
    }, 10)
    currentPath.value = []
    redrawCanvas()
    return
  }
  
  if (annotation) {
    emit('annotation-add', annotation)
  }
  
  currentPath.value = []
  redrawCanvas()
}

// 确认文字输入
const confirmTextInput = () => {
  if (textInputValue.value.trim()) {
    const annotation = {
      type: 'text',
      color: props.annotateColor,
      size: props.annotateSize,
      start: textInputPosition.value,
      text: textInputValue.value.trim()
    }
    emit('annotation-add', annotation)
    redrawCanvas()
  }
  showTextInput.value = false
  textInputValue.value = ''
}

// 取消文字输入
const cancelTextInput = () => {
  showTextInput.value = false
  textInputValue.value = ''
}

// 文字输入框样式
const textInputStyle = computed(() => {
  const bounds = getImageDisplayBounds()
  const screenPos = imageToScreen(textInputPosition.value.x, textInputPosition.value.y)
  return {
    left: screenPos.x + 'px',
    top: screenPos.y + 'px'
  }
})

// 图片拖动
const handleImageMouseDown = (e) => {
  if (props.showAnnotate) return // 标注模式下不拖动
  if (e.button !== 0) return
  
  isDragging.value = true
  dragStart.value = { x: e.clientX, y: e.clientY }
  lastPosition.value = { ...position.value }
  
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
}

const wrapperStyle = computed(() => ({
  transform: `translate(${position.value.x}px, ${position.value.y}px) scale(${props.zoom / 100})`,
  cursor: isDragging.value ? 'grabbing' : 'grab'
}))

const imageStyle = computed(() => {
  const transforms = []
  
  if (props.rotation !== 0) {
    transforms.push(`rotate(${props.rotation}deg)`)
  }
  
  if (props.flipX || props.flipY) {
    const scaleX = props.flipX ? -1 : 1
    const scaleY = props.flipY ? -1 : 1
    transforms.push(`scale(${scaleX}, ${scaleY})`)
  }
  
  return {
    transform: transforms.join(' '),
    filter: getFilterStyle()
  }
})

const getFilterStyle = () => {
  // 如果有调整参数，使用调整滤镜
  if (props.brightness !== 100 || props.contrast !== 100 || 
      props.saturation !== 100 || props.hue !== 0 || props.blur !== 0) {
    return `brightness(${props.brightness}%) contrast(${props.contrast}%) saturate(${props.saturation}%) hue-rotate(${props.hue}deg) blur(${props.blur}px)`
  }
  
  // 否则使用预定义滤镜
  const filters = {
    none: 'none',
    grayscale: 'grayscale(100%)',
    sepia: 'sepia(100%)',
    invert: 'invert(100%)',
    contrast: 'contrast(150%) saturate(120%)'
  }
  return filters[props.filter] || 'none'
}

const handleImageLoad = () => {
  isLoading.value = false
  isLoaded.value = true
  centerImage()
  
  const img = viewerRef.value ? viewerRef.value.querySelector('img') : null
  if (img) {
    imageSize.value = {
      width: img.naturalWidth,
      height: img.naturalHeight
    }
  }
  
  updateCanvasSize()
  emit('image-loaded', imageSrc.value)
}

const handleImageError = () => {
  isLoading.value = false
  alt.value = '图片加载失败'
}

const centerImage = () => {
  if (!viewerRef.value) return
  
  position.value = { x: 0, y: 0 }
}

const handleWheel = (e) => {
  e.preventDefault()
  
  const delta = e.deltaY > 0 ? -10 : 10
  const newZoom = Math.max(10, Math.min(500, props.zoom + delta))
  
  emit('zoom-change', newZoom)
}

const handleMouseDown = (e) => {
  if (e.button !== 0) return
  
  isDragging.value = true
  dragStart.value = { x: e.clientX, y: e.clientY }
  lastPosition.value = { ...position.value }
  
  window.addEventListener('mousemove', handleMouseMove)
  window.addEventListener('mouseup', handleMouseUp)
}

const handleMouseMove = (e) => {
  if (!isDragging.value) return
  
  const deltaX = (e.clientX - dragStart.value.x) * (100 / props.zoom)
  const deltaY = (e.clientY - dragStart.value.y) * (100 / props.zoom)
  
  position.value = {
    x: lastPosition.value.x + deltaX,
    y: lastPosition.value.y + deltaY
  }
}

const handleMouseUp = () => {
  isDragging.value = false
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
}

const handleKeyboard = (e) => {
  if (props.filter !== 'none') return
  
  const step = 50 / (props.zoom / 100)
  
  switch (e.key) {
    case 'ArrowUp':
      position.value.y += step
      e.preventDefault()
      break
    case 'ArrowDown':
      position.value.y -= step
      e.preventDefault()
      break
    case 'ArrowLeft':
      position.value.x += step
      e.preventDefault()
      break
    case 'ArrowRight':
      position.value.x -= step
      e.preventDefault()
      break
  }
}

// 将文件路径转换为可访问的 URL
const setupImageSource = async () => {
  // 在 Electron 中，通过IPC读取图片为base64
  if (window.require) {
    try {
      const { ipcRenderer } = window.require('electron')
      console.log('Reading image from IPC:', props.src)
      const base64Data = await ipcRenderer.invoke('read-image-data', props.src)
      if (base64Data) {
        imageSrc.value = base64Data
        console.log('Image data loaded successfully')
        // 延迟发送事件，确保 img 标签已更新
        setTimeout(() => {
          emit('image-loaded', imageSrc.value)
        }, 100)
      } else {
        console.error('Failed to load image data - empty response')
        handleImageError()
      }
    } catch (error) {
      console.error('IPC error:', error)
      handleImageError()
    }
  } else {
    console.log('Not in Electron environment')
    imageSrc.value = props.src
    setTimeout(() => {
      emit('image-loaded', imageSrc.value)
    }, 100)
  }
  alt.value = props.src.split('/').pop()
}

onMounted(() => {
  console.log('ImageViewer mounted')
  console.log('Props:', { src: props.src, zoom: props.zoom })
  setupImageSource()
  window.addEventListener('keydown', handleKeyboard)
  window.addEventListener('resize', updateCanvasSize)
  updateCanvasSize()
})

// 监听图片路径变化,重新加载
watch(() => props.src, () => {
  console.log('Image src changed:', props.src)
  isLoading.value = true
  isLoaded.value = false
  setupImageSource()
})

// 监听zoom变化,更新canvas
watch(() => props.zoom, () => {
  updateCanvasSize()
  redrawCanvas()
})

// 监听crop模式变化,初始化裁剪区域
watch(() => props.showCrop, (newVal) => {
  if (newVal) {
    updateCanvasSize()
    nextTick(() => {
      setTimeout(() => {
        updateCanvasSize()
        initCropRect()
      }, 100)
    })
  } else {
    currentCropRect.value = { x: 0, y: 0, width: 0, height: 0 }
  }
})

const initCropRect = () => {
  const bounds = getImageDisplayBounds()
  if (bounds.width > 0 && bounds.height > 0) {
    let width = bounds.width - 20
    let height = bounds.height - 20
    let x = bounds.x + 10
    let y = bounds.y + 10
    
    // 如果有固定比例，裁剪框应完全覆盖图片（以比例约束取最大区域）
    if (props.cropRatio.w > 0 && props.cropRatio.h > 0) {
      const imgRatio = bounds.width / bounds.height
      const cropRatio = props.cropRatio.w / props.cropRatio.h
      
      // 取图片尺寸作为基准
      width = bounds.width - 20
      height = bounds.height - 20
      
      // 根据比例调整，确保完全覆盖图片
      if (imgRatio > cropRatio) {
        // 图片更宽，以高度为准，宽度延伸超出图片（会被裁剪遮挡）
        width = height * cropRatio
      } else {
        // 图片更高，以宽度为准，高度延伸超出图片
        height = width / cropRatio
      }
      
      // 居中定位
      x = bounds.x + (bounds.width - width) / 2
      y = bounds.y + (bounds.height - height) / 2
    }
    
    currentCropRect.value = { x, y, width, height }
    emit('crop-change', currentCropRect.value)
    setTimeout(() => drawCropOverlay(), 50)
  }
}

// 监听cropRatio变化,调整裁剪框
watch(() => props.cropRatio, () => {
  if (props.showCrop) {
    updateCanvasSize()
    initCropRect()
  }
}, { deep: true })

// 图片加载后初始化裁剪区域
watch(() => imageSize.value.width, (newVal) => {
  if (newVal > 0 && props.showCrop) {
    nextTick(() => {
      setTimeout(() => {
        updateCanvasSize()
        initCropRect()
      }, 100)
    })
  }
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyboard)
  window.removeEventListener('resize', updateCanvasSize)
  window.removeEventListener('mousemove', handleMouseMove)
  window.removeEventListener('mouseup', handleMouseUp)
})
</script>

<style scoped>
.image-viewer {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  position: relative;
}

.image-wrapper {
  transition: transform 0.1s ease;
  display: flex;
  align-items: center;
  justify-content: center;
}

.image-wrapper img {
  max-width: 90vw;
  max-height: 90vh;
  object-fit: contain;
  user-select: none;
  transition: filter 0.3s ease;
}

.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(26, 26, 26, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 3px solid rgba(255, 255, 255, 0.1);
  border-top-color: var(--accent-color);
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.annotation-canvas,
.crop-canvas {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: auto;
}

.annotation-canvas {
  cursor: crosshair;
  z-index: 5;
}

.crop-canvas {
  cursor: crosshair;
  z-index: 6;
}

.text-input-overlay {
  position: absolute;
  z-index: 10;
}

.text-input-overlay input {
  padding: 4px 8px;
  border: 2px solid var(--accent-color);
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.8);
  color: white;
  font-size: 14px;
  outline: none;
  min-width: 100px;
}
</style>
