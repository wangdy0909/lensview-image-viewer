<template>
  <div class="ocr-panel" :class="{ show: showOCR }" @click="testClick">
    <div class="test-debug">DEBUG: showOCR={{ showOCR }}, panel clicked</div>
    <div class="ocr-header">
      <h3>图片文字识别 (OCR)</h3>
      <button class="close-btn" @click="handleClose" @mousedown.stop.prevent="handleClose">
        <span class="debug-text">X</span>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <line x1="18" y1="6" x2="6" y2="18"/>
          <line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
      </button>
    </div>
    
    <div class="ocr-content">
      <div class="ocr-controls">
        <select v-model="selectedLang" class="lang-select">
          <option value="eng">英文</option>
          <option value="chi_sim">简体中文</option>
          <option value="chi_tra">繁体中文</option>
          <option value="jpn">日文</option>
          <option value="kor">韩文</option>
        </select>
        
        <button 
          class="ocr-btn" 
          @click="performOCR" 
          :disabled="isProcessing || !hasImageData"
          :class="{ processing: isProcessing }"
        >
          <span v-if="isProcessing" class="spinner"></span>
          {{ isProcessing ? '识别中...' : '开始识别' }}
        </button>
        
        <button class="ocr-btn secondary" @click="copyText" :disabled="!ocrResult">
          复制文字
        </button>
      </div>
      
      <!-- 进度条 -->
      <div class="ocr-status" v-if="isProcessing">
        <div class="progress-bar">
          <div class="progress-fill" :style="{ width: progress + '%' }"></div>
        </div>
        <span class="progress-text">{{ progress }}% - {{ statusText }}</span>
      </div>
      
      <!-- 图片数据状态 -->
      <div class="data-status" :class="{ loaded: hasImageData }">
        <span class="status-dot"></span>
        <span>{{ hasImageData ? '图片已加载' : '等待图片加载...' }}</span>
        <span class="data-size" v-if="imageDataSize">{{ imageDataSize }}</span>
      </div>
      
      <!-- 图片数据不可用时的提示 -->
      <div class="no-image-hint" v-if="!hasImageData && !isProcessing">
        <p>⚠️ 图片数据未加载</p>
        <p class="small-text">请确保图片已成功加载后再进行OCR识别</p>
      </div>
      
      <!-- 错误提示 -->
      <div class="ocr-error" v-if="errorMessage">
        <span class="error-icon">⚠</span>
        <span>{{ errorMessage }}</span>
      </div>
      
      <!-- 识别完成提示 -->
      <div class="ocr-complete" v-if="!isProcessing && statusText.includes('完成')">
        <span class="complete-icon">✓</span>
        <span>{{ statusText }}</span>
      </div>
      
      <!-- 识别结果 -->
      <div class="ocr-result" v-if="ocrResult && ocrResult !== '(未识别到文字)'">
        <div class="result-header">
          <span>识别结果</span>
        </div>
        <textarea 
          class="result-textarea" 
          v-model="ocrResult" 
          readonly
        ></textarea>
      </div>
      
      <!-- 无文字提示 -->
      <div class="ocr-empty" v-if="ocrResult === '(未识别到文字)'">
        <p>未在图片中识别到文字</p>
        <p class="hint-text">可能原因：</p>
        <ul class="hint-list">
          <li>图片中没有文字</li>
          <li>文字与背景对比度较低</li>
          <li>选择的语言与图片文字不匹配</li>
          <li>文字过小或模糊</li>
        </ul>
      </div>
      
      <!-- 默认提示 -->
      <div class="ocr-hint" v-if="!ocrResult && !isProcessing">
        <p>点击"开始识别"按钮对图片进行文字识别</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import Tesseract from 'tesseract.js'

const props = defineProps({
  showOCR: {
    type: Boolean,
    default: false
  },
  imageData: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['close'])

console.log('OCRPanel props:', { showOCR: props.showOCR, hasImageData: !!props.imageData })

onMounted(() => {
  console.log('OCRPanel mounted, showOCR:', props.showOCR)
})

watch(() => props.imageData, (newVal) => {
  console.log('imageData changed:', !!newVal, 'length:', newVal?.length || 0)
}, { immediate: true })

const handleClose = () => {
  console.log('Close button clicked')
  emit('close')
}

const testClick = () => {
  console.log('Panel clicked')
}

const selectedLang = ref('eng')
const isProcessing = ref(false)
const progress = ref(0)
const statusText = ref('')
const ocrResult = ref('')
const errorMessage = ref('')

const hasImageData = computed(() => {
  return props.imageData && props.imageData.length > 0
})

const imageDataSize = computed(() => {
  if (!props.imageData) return ''
  const bytes = props.imageData.length * 0.75 // base64 解码后的近似大小
  if (bytes > 1024 * 1024) {
    return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  } else if (bytes > 1024) {
    return (bytes / 1024).toFixed(2) + ' KB'
  }
  return Math.round(bytes) + ' B'
})

const performOCR = async () => {
  console.log('OCR button clicked')
  console.log('Image data:', props.imageData ? 'Present' : 'Missing')
  console.log('Image data length:', props.imageData ? props.imageData.length : 0)
  console.log('Image data prefix:', props.imageData ? props.imageData.substring(0, 50) : 'N/A')
  
  if (!props.imageData) {
    alert('没有可识别的图片，请先加载图片后再试')
    return
  }
  
  if (!props.imageData.startsWith('data:image')) {
    console.error('Invalid image data format - missing data URL prefix')
    alert('图片数据格式不正确')
    return
  }
  
  isProcessing.value = true
  progress.value = 0
  statusText.value = '初始化中...'
  ocrResult.value = ''
  errorMessage.value = ''
  
  try {
    console.log('Starting OCR with language:', selectedLang.value)
    const result = await Tesseract.recognize(
      props.imageData,
      selectedLang.value,
      {
        logger: m => {
          console.log('OCR status:', m.status, 'progress:', m.progress)
          if (m.status === 'recognizing text') {
            progress.value = Math.round(m.progress * 100)
            statusText.value = `识别中...`
          } else {
            statusText.value = m.status
          }
        }
      }
    )
    
    console.log('OCR result:', result)
    console.log('Recognized text:', result.data.text)
    console.log('OCR confidence:', result.data.confidence)
    
    if (!result.data.text || result.data.text.trim() === '') {
      ocrResult.value = '(未识别到文字)'
      statusText.value = '未识别到文字'
    } else {
      ocrResult.value = result.data.text
      statusText.value = '识别完成'
    }
    progress.value = 100
  } catch (error) {
    console.error('OCR Error:', error)
    errorMessage.value = '识别失败: ' + error.message
    statusText.value = '识别失败'
  } finally {
    isProcessing.value = false
  }
}

const copyText = async () => {
  try {
    await navigator.clipboard.writeText(ocrResult.value)
    alert('文字已复制到剪贴板')
  } catch (error) {
    console.error('Copy failed:', error)
    alert('复制失败')
  }
}
</script>

<style scoped>
.ocr-panel {
  position: fixed;
  right: -400px;
  top: 0;
  width: 400px;
  height: 100%;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border-left: 1px solid var(--glass-border);
  transition: right 0.3s ease;
  z-index: 9999;
  display: flex;
  flex-direction: column;
}

.ocr-panel.show {
  right: 0;
}

.ocr-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--glass-border);
}

.ocr-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.close-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  border: 1px solid var(--glass-border);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: var(--accent-color);
}

.close-btn:active {
  transform: scale(0.95);
}

.test-debug {
  background: red;
  color: white;
  padding: 10px;
  font-size: 12px;
  position: absolute;
  top: 0;
  left: 0;
  z-index: 10000;
}

.ocr-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 20px;
  overflow-y: auto;
}

.ocr-controls {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 20px;
}

.lang-select {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--glass-border);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
}

.ocr-btn {
  padding: 12px 16px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.ocr-btn:not(.secondary) {
  background: linear-gradient(135deg, #007AFF, #5856D6);
  color: white;
}

.ocr-btn:not(.secondary):hover:not(:disabled) {
  opacity: 0.9;
}

.ocr-btn:not(.secondary):disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.ocr-btn.secondary {
  background: rgba(255, 255, 255, 0.1);
  color: var(--text-primary);
}

.ocr-btn.secondary:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
}

.ocr-btn.secondary:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.ocr-btn.processing {
  opacity: 0.8;
  cursor: wait;
}

.spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.ocr-status {
  margin-bottom: 16px;
}

.progress-bar {
  height: 6px;
  background: var(--bg-secondary);
  border-radius: 3px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #007AFF, #5856D6);
  transition: width 0.3s ease;
  border-radius: 3px;
}

.progress-text {
  font-size: 12px;
  color: var(--text-muted);
}

.ocr-result {
  flex: 1;
  display: flex;
  flex-direction: column;
}

.result-header {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.result-textarea {
  flex: 1;
  padding: 12px;
  border-radius: 8px;
  border: 1px solid var(--glass-border);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 14px;
  line-height: 1.6;
  resize: none;
  min-height: 200px;
}

.result-textarea:focus {
  outline: none;
  border-color: var(--accent-color);
}

.ocr-hint {
  text-align: center;
  color: var(--text-muted);
  font-size: 14px;
  padding: 40px 20px;
}

.ocr-complete {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px;
  background: rgba(0, 122, 255, 0.1);
  border-radius: 8px;
  color: #007AFF;
  font-size: 14px;
  margin-bottom: 16px;
}

.complete-icon {
  font-size: 18px;
}

.ocr-empty {
  padding: 20px;
  background: rgba(255, 149, 0, 0.1);
  border-radius: 8px;
  color: #FF9500;
}

.ocr-error {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px;
  background: rgba(255, 59, 48, 0.1);
  border-radius: 8px;
  color: #FF3B30;
  font-size: 14px;
  margin-bottom: 16px;
}

.error-icon {
  font-size: 18px;
  flex-shrink: 0;
}

.data-status {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  background: rgba(255, 149, 0, 0.1);
  border-radius: 6px;
  font-size: 12px;
  color: #FF9500;
  margin-bottom: 16px;
}

.data-status.loaded {
  background: rgba(52, 199, 89, 0.1);
  color: #34C759;
}

.status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
}

.data-size {
  margin-left: auto;
  opacity: 0.7;
}

.no-image-hint {
  padding: 16px;
  background: rgba(255, 149, 0, 0.1);
  border-radius: 8px;
  color: #FF9500;
  margin-bottom: 16px;
  text-align: center;
}

.no-image-hint p {
  margin: 0 0 8px 0;
  font-size: 14px;
}

.no-image-hint .small-text {
  font-size: 12px;
  opacity: 0.8;
}

.ocr-empty p {
  margin: 0 0 12px 0;
  font-size: 14px;
}

.hint-text {
  font-size: 12px !important;
  color: var(--text-muted);
  margin-bottom: 8px !important;
}

.hint-list {
  margin: 0;
  padding-left: 20px;
  font-size: 12px;
  color: var(--text-muted);
}

.hint-list li {
  margin-bottom: 4px;
}
</style>
