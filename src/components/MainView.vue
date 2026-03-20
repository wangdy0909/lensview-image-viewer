<template>
  <div class="main-view" :class="{ 'fullscreen': isFullscreen }">
    <!-- 窗口拖动区域 -->
    <div class="window-drag-region" v-show="!isFullscreen"></div>
    
    <!-- 顶部标题栏 -->
    <div class="title-bar" v-show="!isFullscreen && currentImage">
      <div class="title-bar-content">
        <span class="title-text">{{ currentImage.name }}</span>
        <span class="title-counter" v-if="images.length > 0">{{ currentIndex + 1 }} / {{ images.length }}</span>
      </div>
    </div>
    
    <!-- 顶部工具栏 -->
    <div class="toolbar toolbar-top" v-show="showUI">
      <button class="toolbar-btn" @click="$emit('open')" title="打开">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
          <polyline points="17 8 12 3 7 8"/>
          <line x1="12" y1="3" x2="12" y2="15"/>
        </svg>
      </button>
      <div class="divider"></div>
      <button class="toolbar-btn" @click="navigate(-1)" :disabled="currentIndex === 0" title="上一张">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="navigate(1)" :disabled="currentIndex === images.length - 1" title="下一张">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
      <div class="divider"></div>
      <button class="toolbar-btn" @click="rotate(-90)" title="左旋转">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/>
          <path d="M3 3v5h5"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="rotate(90)" title="右旋转">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12a9 9 0 1 1-9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/>
          <path d="M21 3v5h-5"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="toggleTheme" :title="'外观: ' + themeLabel">
        <svg v-if="currentTheme === 'dark'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
        </svg>
        <svg v-else-if="currentTheme === 'light'" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="5"/>
          <line x1="12" y1="1" x2="12" y2="3"/>
          <line x1="12" y1="21" x2="12" y2="23"/>
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
          <line x1="1" y1="12" x2="3" y2="12"/>
          <line x1="21" y1="12" x2="23" y2="12"/>
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
        </svg>
        <svg v-else width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2"/>
          <line x1="8" y1="21" x2="16" y2="21"/>
          <line x1="12" y1="17" x2="12" y2="21"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="toggleSettings" :class="{ active: showSettings }" title="设置">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"/>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="toggleFullscreen" :title="isFullscreen ? '退出全屏' : '全屏'">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path v-if="!isFullscreen" d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3"/>
          <path v-else d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="toggleSlideshow" :class="{ active: isSlideshow }" title="幻灯片">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polygon points="5 3 19 12 5 21 5 3"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="toggleInfo" :class="{ active: showInfo }" title="图片信息">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="16" x2="12" y2="12"/>
          <line x1="12" y1="8" x2="12.01" y2="8"/>
        </svg>
      </button>
      <button class="toolbar-btn" @click="toggleOCR" :class="{ active: showOCR }" title="OCR文字识别">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M4 7V4h3M20 7V4h-3M4 17v3h3M20 17v3h-3"/>
          <path d="M9 10h6M9 14h6"/>
        </svg>
      </button>
    </div>
    
    <!-- 主图片区域 -->
    <div class="image-container" @mousemove="handleMouseMove" @mouseleave="handleMouseLeave">
      <ImageViewer
        v-if="currentImage"
        :src="currentImage.path"
        :zoom="zoom"
        :rotation="rotation"
        :flip-x="flipX"
        :flip-y="flipY"
        :filter="currentFilter"
        :brightness="adjustBrightness"
        :contrast="adjustContrast"
        :saturation="adjustSaturation"
        :hue="adjustHue"
        :blur="adjustBlur"
        :show-annotate="showAnnotate"
        :annotate-tool="annotateTool"
        :annotate-color="annotateColor"
        :annotate-size="annotateSize"
        :annotations="annotations"
        :show-crop="showCrop"
        :crop-rect="cropRect"
        :crop-ratio="cropRatio"
        @zoom-change="zoom = $event"
        @image-loaded="handleImageLoaded"
        @annotation-add="onAnnotationAdd"
        @annotation-clear="annotations = []"
        @crop-change="cropRect = $event"
      />
      
      <!-- 左右导航按钮 -->
      <button 
        v-show="showUI" 
        class="nav-button nav-prev"
        @click="navigate(-1)"
        :disabled="currentIndex === 0"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="15 18 9 12 15 6"/>
        </svg>
      </button>
      
      <button 
        v-show="showUI" 
        class="nav-button nav-next"
        @click="navigate(1)"
        :disabled="currentIndex === images.length - 1"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <polyline points="9 18 15 12 9 6"/>
        </svg>
      </button>
    </div>
    
    <!-- 底部工具栏 -->
    <div class="toolbar toolbar-bottom" v-show="showUI">
      <div class="toolbar-section">
        <button class="toolbar-btn" @click="zoomChange('out')" title="缩小">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </button>
        <div class="zoom-input-wrapper">
          <input 
            type="number" 
            v-model.number="zoom" 
            @change="applyZoomPreset"
            @keydown.enter="applyZoomPreset"
            min="10" 
            max="500" 
            class="zoom-input"
          />
          <span class="zoom-unit">%</span>
        </div>
        <button class="toolbar-btn" @click="zoomChange('in')" title="放大">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="11" cy="11" r="8"/>
            <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            <line x1="11" y1="8" x2="11" y2="14"/>
            <line x1="8" y1="11" x2="14" y2="11"/>
          </svg>
        </button>
      </div>
      
      <div class="toolbar-section">
        <button class="toolbar-btn" @click="setFilter('none')" :class="{ active: currentFilter === 'none' }" title="无滤镜">原色</button>
        <button class="toolbar-btn" @click="setFilter('grayscale')" :class="{ active: currentFilter === 'grayscale' }" title="灰度">灰度</button>
        <button class="toolbar-btn" @click="setFilter('sepia')" :class="{ active: currentFilter === 'sepia' }" title="怀旧">怀旧</button>
        <button class="toolbar-btn" @click="setFilter('invert')" :class="{ active: currentFilter === 'invert' }" title="反色">反色</button>
        <button class="toolbar-btn" @click="setFilter('contrast')" :class="{ active: currentFilter === 'contrast' }" title="高对比">高对比</button>
        <div class="divider"></div>
        <button class="toolbar-btn" @click="toggleAdjust" :class="{ active: showAdjust }" title="图片调整">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="5"/>
            <line x1="12" y1="1" x2="12" y2="3"/>
            <line x1="12" y1="21" x2="12" y2="23"/>
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
            <line x1="1" y1="12" x2="3" y2="12"/>
            <line x1="21" y1="12" x2="23" y2="12"/>
          </svg>
        </button>
        <button class="toolbar-btn" @click="toggleAnnotate" :class="{ active: showAnnotate }" title="标注">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 19l7-7 3 3-7 7-3-3z"/>
            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
            <path d="M2 2l7.586 7.586"/>
          </svg>
        </button>
        <button class="toolbar-btn" @click="toggleCrop" :class="{ active: showCrop }" title="裁剪">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M6.13 1L6 16a2 2 0 0 0 2 2h15"/>
            <path d="M1 6.13L16 6a2 2 0 0 1 2 2v15"/>
          </svg>
        </button>
        <button class="toolbar-btn" @click="toggleThumbGrid" :class="{ active: showThumbGrid }" title="图片预览">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="3" y="3" width="7" height="7"/>
            <rect x="14" y="3" width="7" height="7"/>
            <rect x="14" y="14" width="7" height="7"/>
            <rect x="3" y="14" width="7" height="7"/>
          </svg>
        </button>
      </div>
      
      <div class="toolbar-section">
        <button class="toolbar-btn" @click="flip('horizontal')" title="水平翻转">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 3v18M6 9l-4 4 4 4M18 9l4 4-4 4"/>
          </svg>
        </button>
        <button class="toolbar-btn" @click="flip('vertical')" title="垂直翻转">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M3 12h18M9 6l4-4 4 4M9 18l4 4 4-4"/>
          </svg>
        </button>
        <div class="divider"></div>
        <!-- GIF播放控制 -->
        <template v-if="isGif">
          <button class="toolbar-btn" @click="toggleGifPlay" :class="{ active: gifPlaying }" title="播放/暂停">
            <svg v-if="gifPlaying" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="6" y="4" width="4" height="16"/>
              <rect x="14" y="4" width="4" height="16"/>
            </svg>
            <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 3 19 12 5 21 5 3"/>
            </svg>
          </button>
          <button class="toolbar-btn" @click="gifPrevFrame" title="上一帧">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="19 20 9 12 19 4 19 20"/>
              <line x1="5" y1="19" x2="5" y2="5"/>
            </svg>
          </button>
          <button class="toolbar-btn" @click="gifNextFrame" title="下一帧">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polygon points="5 4 15 12 5 20 5 4"/>
              <line x1="19" y1="5" x2="19" y2="19"/>
            </svg>
          </button>
        </template>
        <button class="toolbar-btn" @click="saveImage" title="导出/另存为">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
            <polyline points="7 10 12 15 17 10"/>
            <line x1="12" y1="15" x2="12" y2="3"/>
          </svg>
        </button>
      </div>
    </div>
    
    <!-- 信息面板 -->
    <div class="info-panel" :class="{ show: showInfo }" v-if="currentImage">
      <div class="info-header">
        <h3>图片信息</h3>
        <button @click="toggleInfo" @mousedown.stop.prevent="toggleInfo">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="info-content">
        <div class="info-item">
          <span class="info-label">文件名</span>
          <span class="info-value">{{ currentImage.name }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">路径</span>
          <span class="info-value">{{ currentImage.path }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">文件大小</span>
          <span class="info-value">{{ formatFileSize(currentImage.size) }}</span>
        </div>
        <div class="info-item">
          <span class="info-label">修改时间</span>
          <span class="info-value">{{ formatDate(currentImage.modified) }}</span>
        </div>
      </div>
    </div>
    
    <!-- OCR面板 - 内联版本 -->
    <div class="ocr-panel" :class="{ show: showOCR }">
      <div class="ocr-header">
        <h3>文字识别 (OCR)</h3>
        <button class="close-btn" @click="showOCR = false" @mousedown.stop.prevent="showOCR = false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      
      <div class="ocr-content">
        <!-- 语言选择 -->
        <select v-model="ocrLang" class="lang-select" style="width: 100%; margin-bottom: 10px;">
          <option value="eng">英文</option>
          <option value="chi_sim">简体中文</option>
        </select>
        
        <!-- 开始识别按钮 -->
        <button class="ocr-btn" @click="startOCR" :disabled="!hasImageData || isOcrProcessing" style="width: 100%; margin-bottom: 10px;">
          {{ isOcrProcessing ? '识别中...' : '开始识别' }}
        </button>
        
        <!-- 进度条 -->
        <div v-if="isOcrProcessing" style="margin: 15px 0;">
          <div style="height: 6px; background: #333; border-radius: 3px; overflow: hidden;">
            <div :style="{ width: ocrProgress + '%', height: '100%', background: 'linear-gradient(90deg, #007AFF, #5856D6)', transition: 'width 0.3s' }"></div>
          </div>
          <div style="text-align: center; margin-top: 5px; font-size: 12px; color: #888;">{{ ocrProgress }}%</div>
        </div>
        
        <!-- 结果 -->
        <div v-if="ocrResult" style="margin-top: 15px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
            <div style="font-weight: bold;">识别结果:</div>
            <button @click="copyOcrResult" class="ocr-btn" style="padding: 6px 12px; font-size: 12px;">
              {{ copySuccess ? '已复制!' : '复制' }}
            </button>
          </div>
          <textarea v-model="ocrResult" readonly 
            @click="selectAll" ref="ocrTextarea"
            style="width: 100%; min-height: 150px; background: #222; border: 1px solid #444; border-radius: 8px; padding: 10px; color: #fff; font-size: 14px; resize: vertical; cursor: text; user-select: text;"></textarea>
        </div>
        
        <!-- 无文字 -->
        <div v-if="ocrNoText" style="padding: 20px; background: rgba(255,149,0,0.1); border-radius: 8px; color: #FF9500; text-align: center;">
          <p>未识别到文字</p>
        </div>
        
        <!-- 错误 -->
        <div v-if="ocrError" style="padding: 15px; background: rgba(255,59,48,0.1); border-radius: 8px; color: #FF3B30;">
          {{ ocrError }}
        </div>
      </div>
    </div>
    
    <!-- 设置面板 -->
    <div class="panel-overlay" v-if="showSettings" @click="showSettings = false"></div>
    <div class="settings-panel" :class="{ show: showSettings }">
      <div class="settings-header">
        <h3>设置</h3>
        <button class="close-btn" @click="toggleSettings" @mousedown.stop.prevent="toggleSettings">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      
      <div class="settings-content">
        <div class="settings-section">
          <h4>快捷键设置</h4>
          <p class="settings-hint">点击快捷键后按下新的按键组合</p>
          
          <div class="shortcut-item" v-for="shortcut in shortcuts" :key="shortcut.action">
            <span class="shortcut-label">{{ shortcut.label }}</span>
            <button 
              class="shortcut-key" 
              :class="{ recording: recordingShortcut === shortcut.action }"
              @click="startRecording(shortcut.action)"
            >
              {{ recordingShortcut === shortcut.action ? (pendingKeys.length > 0 ? getPendingShortcut() : '按下快捷键...') : formatShortcut(shortcut.keys) }}
            </button>
          </div>
          
          <div class="shortcut-hint" v-if="recordingShortcut">
            <p>按组合键后按 Enter 确认，Esc 取消</p>
          </div>
          
          <button class="reset-btn" @click="resetShortcuts">
            重置为默认
          </button>
        </div>
      </div>
    </div>
    
    <!-- 图片调整面板 -->
    <div class="adjust-panel" :class="{ show: showAdjust }">
      <div class="adjust-header">
        <h3>图片调整</h3>
        <button @click="showAdjust = false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="adjust-content">
        <div class="adjust-item">
          <label>亮度: {{ adjustBrightness }}%</label>
          <input type="range" v-model.number="adjustBrightness" min="0" max="200" @input="applyAdjustments">
        </div>
        <div class="adjust-item">
          <label>对比度: {{ adjustContrast }}%</label>
          <input type="range" v-model.number="adjustContrast" min="0" max="200" @input="applyAdjustments">
        </div>
        <div class="adjust-item">
          <label>饱和度: {{ adjustSaturation }}%</label>
          <input type="range" v-model.number="adjustSaturation" min="0" max="200" @input="applyAdjustments">
        </div>
        <div class="adjust-item">
          <label>色相: {{ adjustHue }}°</label>
          <input type="range" v-model.number="adjustHue" min="0" max="360" @input="applyAdjustments">
        </div>
        <div class="adjust-item">
          <label>模糊: {{ adjustBlur }}px</label>
          <input type="range" v-model.number="adjustBlur" min="0" max="20" @input="applyAdjustments">
        </div>
        <button class="reset-adjust-btn" @click="resetAdjustments">重置</button>
      </div>
    </div>
    
    <!-- 标注面板 -->
    <div class="annotate-panel" :class="{ show: showAnnotate }">
      <div class="annotate-header">
        <h3>标注工具</h3>
        <button @click="showAnnotate = false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="annotate-content">
        <div class="annotate-tools">
          <button class="annotate-tool" :class="{ active: annotateTool === 'pen' }" @click="annotateTool = 'pen'" title="画笔">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 19l7-7 3 3-7 7-3-3z"/>
              <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
            </svg>
          </button>
          <button class="annotate-tool" :class="{ active: annotateTool === 'arrow' }" @click="annotateTool = 'arrow'" title="箭头">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="5" y1="12" x2="19" y2="12"/>
              <polyline points="12 5 19 12 12 19"/>
            </svg>
          </button>
          <button class="annotate-tool" :class="{ active: annotateTool === 'rect' }" @click="annotateTool = 'rect'" title="矩形">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
            </svg>
          </button>
          <button class="annotate-tool" :class="{ active: annotateTool === 'circle' }" @click="annotateTool = 'circle'" title="圆形">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="10"/>
            </svg>
          </button>
          <button class="annotate-tool" :class="{ active: annotateTool === 'text' }" @click="annotateTool = 'text'" title="文字">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <polyline points="4 7 4 4 20 4 20 7"/>
              <line x1="9" y1="20" x2="15" y2="20"/>
              <line x1="12" y1="4" x2="12" y2="20"/>
            </svg>
          </button>
        </div>
        <div class="annotate-colors">
          <span class="color-label">颜色:</span>
          <button v-for="c in ['#FF3B30', '#FF9500', '#FFCC00', '#34C759', '#007AFF', '#5856D6', '#AF52DE', '#FF2D55', '#FFFFFF', '#000000']" 
            :key="c" class="color-btn" :style="{ background: c }" :class="{ active: annotateColor === c }" @click="annotateColor = c"></button>
        </div>
        <div class="annotate-size">
          <label>粗细: {{ annotateSize }}px</label>
          <input type="range" v-model.number="annotateSize" min="1" max="20">
        </div>
        <div class="annotate-actions">
          <button class="annotate-btn" @click="undoAnnotation">撤销</button>
          <button class="annotate-btn" @click="clearAnnotations">清除</button>
          <button class="annotate-btn primary" @click="saveAnnotations">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 裁剪面板 -->
    <div class="crop-panel" :class="{ show: showCrop }">
      <div class="crop-header">
        <h3>裁剪</h3>
        <button @click="showCrop = false">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="18" y1="6" x2="6" y2="18"/>
            <line x1="6" y1="6" x2="18" y2="18"/>
          </svg>
        </button>
      </div>
      <div class="crop-content">
        <div class="crop-presets">
          <button 
            class="crop-preset" 
            :class="{ active: cropRatio.w === 0 }"
            @click="setCropRatio(0, 0)" 
          >自由</button>
          <button 
            class="crop-preset" 
            :class="{ active: cropRatio.w === 1 && cropRatio.h === 1 }"
            @click="setCropRatio(1, 1)" 
          >1:1</button>
          <button 
            class="crop-preset" 
            :class="{ active: cropRatio.w === 4 && cropRatio.h === 3 }"
            @click="setCropRatio(4, 3)" 
          >4:3</button>
          <button 
            class="crop-preset" 
            :class="{ active: cropRatio.w === 16 && cropRatio.h === 9 }"
            @click="setCropRatio(16, 9)" 
          >16:9</button>
          <button 
            class="crop-preset" 
            :class="{ active: cropRatio.w === 3 && cropRatio.h === 4 }"
            @click="setCropRatio(3, 4)" 
          >3:4</button>
          <button 
            class="crop-preset" 
            :class="{ active: cropRatio.w === 9 && cropRatio.h === 16 }"
            @click="setCropRatio(9, 16)" 
          >9:16</button>
        </div>
        <div class="crop-actions">
          <button class="crop-btn" @click="cancelCrop">取消</button>
          <button class="crop-btn secondary" @click="resetCrop">重置</button>
          <button class="crop-btn primary" @click="applyCrop">保存</button>
        </div>
      </div>
    </div>
    
    <!-- 缩略图网格 -->
    <ThumbnailGrid 
      v-if="showThumbGrid"
      :images="images"
      :current-index="currentIndex"
      @close="showThumbGrid = false"
      @select="onThumbSelect"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import ImageViewer from './ImageViewer.vue'
import ThumbnailGrid from './ThumbnailGrid.vue'

const props = defineProps({
  images: {
    type: Array,
    required: true
  },
  currentIndex: {
    type: Number,
    required: true
  }
})

const emit = defineEmits([
  'navigate',
  'zoom',
  'rotate',
  'flip',
  'filter',
  'toggle-fullscreen',
  'toggle-slideshow',
  'open',
  'navigate-to'
])

const zoom = ref(100)
const rotation = ref(0)
const flipX = ref(false)
const flipY = ref(false)
const currentFilter = ref('none')
const isFullscreen = ref(false)
const isSlideshow = ref(false)
const showInfo = ref(false)
const showOCR = ref(false)
const showSettings = ref(false)
const showUI = ref(true)
const ocrLang = ref('eng')
const isOcrProcessing = ref(false)
const ocrProgress = ref(0)
const ocrResult = ref('')
const ocrNoText = ref(false)
const ocrError = ref('')

// 图片调整
const showAdjust = ref(false)
const adjustBrightness = ref(100)
const adjustContrast = ref(100)
const adjustSaturation = ref(100)
const adjustHue = ref(0)
const adjustBlur = ref(0)

// 标注
const showAnnotate = ref(false)
const annotateTool = ref('pen')
const annotateColor = ref('#FF3B30')
const annotateSize = ref(3)
const annotations = ref([])
const annotationHistory = ref([])

// 裁剪
const showCrop = ref(false)
const cropRect = ref({ x: 0, y: 0, width: 0, height: 0 })
const cropRatio = ref({ w: 0, h: 0 })
const isCropping = ref(false)
const cropStart = ref({ x: 0, y: 0 })

// GIF控制
const isGif = ref(false)
const gifPlaying = ref(true)
const gifFrames = ref([])
const currentGifFrame = ref(0)
let gifInterval = null

// 缩略图网格
const showThumbGrid = ref(false)

let uiTimeout = null
let slideshowInterval = null

// 快捷键设置
const defaultShortcuts = {
  open: { label: '打开图片', keys: ['Ctrl', 'O'] },
  prevImage: { label: '上一张', keys: ['Left'] },
  nextImage: { label: '下一张', keys: ['Right'] },
  fullscreen: { label: '全屏', keys: ['F11'] },
  zoomIn: { label: '放大', keys: ['Ctrl', '='] },
  zoomOut: { label: '缩小', keys: ['Ctrl', '-'] },
  resetZoom: { label: '重置缩放', keys: ['Ctrl', '0'] },
  rotateCW: { label: '顺时针旋转', keys: ['Ctrl', 'R'] },
  rotateCCW: { label: '逆时针旋转', keys: ['Ctrl', 'Shift', 'R'] },
  slideshow: { label: '幻灯片', keys: ['Space'] },
  thumbGrid: { label: '图片预览', keys: ['Tab'] }
}

const shortcuts = ref([])
const recordingShortcut = ref(null)
const pendingKeys = ref([])

const loadShortcuts = () => {
  const saved = localStorage.getItem('shortcuts')
  if (saved) {
    shortcuts.value = JSON.parse(saved)
    // 检查并添加缺失的默认快捷键
    Object.entries(defaultShortcuts).forEach(([action, data]) => {
      if (!shortcuts.value.find(s => s.action === action)) {
        shortcuts.value.push({ action, ...data })
      }
    })
  } else {
    shortcuts.value = Object.entries(defaultShortcuts).map(([action, data]) => ({
      action,
      ...data
    }))
  }
}

const saveShortcuts = () => {
  localStorage.setItem('shortcuts', JSON.stringify(shortcuts.value))
}

const startRecording = (action) => {
  recordingShortcut.value = action
  pendingKeys.value = []
}

const handleKeyCapture = (e) => {
  if (recordingShortcut.value) {
    e.preventDefault()
    e.stopPropagation()
    
    // 按 Escape 取消
    if (e.key === 'Escape') {
      recordingShortcut.value = null
      pendingKeys.value = []
      return
    }
    
    // 按 Enter 确认
    if (e.key === 'Enter') {
      if (pendingKeys.value.length > 0) {
        const shortcut = shortcuts.value.find(s => s.action === recordingShortcut.value)
        if (shortcut) {
          shortcut.keys = [...pendingKeys.value]
          saveShortcuts()
        }
      }
      recordingShortcut.value = null
      pendingKeys.value = []
      return
    }
    
    // 收集按键
    const keys = []
    if (e.ctrlKey) keys.push('Ctrl')
    if (e.shiftKey) keys.push('Shift')
    if (e.altKey) keys.push('Alt')
    if (e.metaKey) keys.push('Meta')
    
    const key = e.key
    if (!['Control', 'Shift', 'Alt', 'Meta'].includes(key)) {
      const displayKey = key.length === 1 ? key.toUpperCase() : key
      keys.push(displayKey)
    }
    
    if (keys.length > 0) {
      pendingKeys.value = keys
    }
  }
}

const formatShortcut = (keys) => {
  return keys.join(' + ')
}

const getPendingShortcut = () => {
  return pendingKeys.value.join(' + ')
}

const resetShortcuts = () => {
  shortcuts.value = Object.entries(defaultShortcuts).map(([action, data]) => ({
    action,
    ...data
  }))
  saveShortcuts()
}

// 图片调整
const applyAdjustments = () => {
  // 应用调整效果到图片
}

const resetAdjustments = () => {
  adjustBrightness.value = 100
  adjustContrast.value = 100
  adjustSaturation.value = 100
  adjustHue.value = 0
  adjustBlur.value = 0
}

// 标注
const toggleAnnotate = () => {
  showAnnotate.value = !showAnnotate.value
  if (showAnnotate.value) {
    showAdjust.value = false
  }
}

// 调整面板
const toggleAdjust = () => {
  showAdjust.value = !showAdjust.value
  if (showAdjust.value) {
    showAnnotate.value = false
  }
}

// 裁剪
const toggleCrop = () => {
  showCrop.value = !showCrop.value
  if (showCrop.value) {
    showAnnotate.value = false
    showAdjust.value = false
    // 裁剪区域会在 ImageViewer 中根据图片实际显示区域初始化
    cropRect.value = { x: 0, y: 0, width: 0, height: 0 }
    cropRatio.value = { w: 0, h: 0 }
  }
}

const setCropRatio = (w, h) => {
  cropRatio.value = { w, h }
}

const cancelCrop = () => {
  showCrop.value = false
  cropRect.value = { x: 0, y: 0, width: 0, height: 0 }
}

const resetCrop = () => {
  cropRect.value = { x: 0, y: 0, width: 0, height: 0 }
  cropRatio.value = { w: 0, h: 0 }
}

const applyCrop = async () => {
  if (!currentImageDataRef.value) {
    alert('没有可裁剪的图片')
    return
  }
  
  const screenRect = cropRect.value
  if (screenRect.width <= 0 || screenRect.height <= 0) {
    alert('请先拖动选择裁剪区域')
    return
  }
  
  try {
    const img = new Image()
    img.src = currentImageDataRef.value
    
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
    })
    
    // 获取图片在屏幕上的显示位置
    const viewer = document.querySelector('.image-container')
    if (!viewer) return
    
    const imgEl = viewer.querySelector('img')
    if (!imgEl) return
    
    const imgRect = imgEl.getBoundingClientRect()
    const viewerRect = viewer.getBoundingClientRect()
    
    // 图片相对于viewer的偏移
    const imgOffsetX = imgRect.left - viewerRect.left
    const imgOffsetY = imgRect.top - viewerRect.top
    
    // 图片在屏幕上的显示尺寸
    const displayWidth = imgRect.width
    const displayHeight = imgRect.height
    
    // 计算原始图片尺寸与显示尺寸的比例
    const scaleX = img.naturalWidth / displayWidth
    const scaleY = img.naturalHeight / displayHeight
    
    // 将屏幕坐标转换为图片坐标
    const cropX = Math.max(0, (screenRect.x - imgOffsetX) * scaleX)
    const cropY = Math.max(0, (screenRect.y - imgOffsetY) * scaleY)
    const cropWidth = Math.min(img.naturalWidth - cropX, screenRect.width * scaleX)
    const cropHeight = Math.min(img.naturalHeight - cropY, screenRect.height * scaleY)
    
    // 确保裁剪区域有效
    if (cropWidth <= 0 || cropHeight <= 0) {
      alert('裁剪区域无效')
      return
    }
    
    const canvas = document.createElement('canvas')
    canvas.width = cropWidth
    canvas.height = cropHeight
    const ctx = canvas.getContext('2d')
    
    // 应用图片调整滤镜
    let filters = []
    if (adjustBrightness.value !== 100) filters.push(`brightness(${adjustBrightness.value}%)`)
    if (adjustContrast.value !== 100) filters.push(`contrast(${adjustContrast.value}%)`)
    if (adjustSaturation.value !== 100) filters.push(`saturate(${adjustSaturation.value}%)`)
    if (adjustHue.value !== 0) filters.push(`hue-rotate(${adjustHue.value}deg)`)
    if (adjustBlur.value !== 0) filters.push(`blur(${adjustBlur.value}px)`)
    if (currentFilter.value !== 'none') {
      const filterMap = {
        grayscale: 'grayscale(100%)',
        sepia: 'sepia(100%)',
        invert: 'invert(100%)',
        contrast: 'contrast(200%) saturate(120%)'
      }
      if (filterMap[currentFilter.value]) filters.push(filterMap[currentFilter.value])
    }
    if (filters.length > 0) {
      ctx.filter = filters.join(' ')
    }
    
    ctx.drawImage(
      img,
      cropX, cropY, cropWidth, cropHeight,
      0, 0, cropWidth, cropHeight
    )
    
    const dataUrl = canvas.toDataURL('image/png')
    
    // 保存裁剪后的图片到文件
    const cropFileName = currentImage.value ? ('cropped_' + (currentImage.value.name || 'image.png')) : 'cropped_image.png'
    
    if (window.require) {
      const { ipcRenderer } = window.require('electron')
      const result = await ipcRenderer.invoke('save-image', {
        dataUrl,
        defaultName: cropFileName
      })
      
      if (result.success) {
        // 使用保存后的文件路径
        currentImageDataRef.value = dataUrl
        
        // 更新图片信息
        if (currentImage.value) {
          const pathModule = (window.require && window.require('path')) ? window.require('path') : null
          currentImage.value.name = pathModule ? pathModule.basename(result.filePath) : `cropped_${currentImage.value.name}`
          currentImage.value.path = result.filePath
          // 重新获取文件大小
          try {
            const fs = require('fs').promises
            const stats = await fs.stat(result.filePath)
            currentImage.value.size = stats.size
            currentImage.value.modified = stats.mtime
          } catch (e) {
            console.error('Failed to get file stats:', e)
          }
        }
        
        alert('裁剪成功！文件已保存到: ' + result.filePath)
      } else if (result.canceled) {
        // 用户取消，不做处理
        return
      } else {
        alert('保存失败: ' + result.error)
        return
      }
    } else {
      // 非Electron环境，使用浏览器下载
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = fileName
      link.click()
      
      currentImageDataRef.value = dataUrl
      alert('裁剪成功！图片已下载')
    }
    
    showCrop.value = false
    cropRect.value = { x: 0, y: 0, width: 0, height: 0 }
  } catch (error) {
    console.error('裁剪失败:', error)
    alert('裁剪失败: ' + error.message)
  }
}

// GIF控制
const toggleGifPlay = () => {
  gifPlaying.value = !gifPlaying.value
  if (gifPlaying.value) {
    startGifPlayback()
  } else {
    stopGifPlayback()
  }
}

const startGifPlayback = () => {
  if (gifInterval) clearInterval(gifInterval)
  gifInterval = setInterval(() => {
    if (currentGifFrame.value < gifFrames.value.length - 1) {
      currentGifFrame.value++
    } else {
      currentGifFrame.value = 0
    }
  }, 100)
}

const stopGifPlayback = () => {
  if (gifInterval) {
    clearInterval(gifInterval)
    gifInterval = null
  }
}

const gifPrevFrame = () => {
  stopGifPlayback()
  if (currentGifFrame.value > 0) {
    currentGifFrame.value--
  } else {
    currentGifFrame.value = gifFrames.value.length - 1
  }
}

const gifNextFrame = () => {
  stopGifPlayback()
  if (currentGifFrame.value < gifFrames.value.length - 1) {
    currentGifFrame.value++
  } else {
    currentGifFrame.value = 0
  }
}

// 缩略图网格
const toggleThumbGrid = () => {
  showThumbGrid.value = !showThumbGrid.value
}

const onThumbSelect = (index) => {
  emit('navigate', index)
  resetView()
}

const onAnnotationAdd = (annotation) => {
  annotations.value.push(annotation)
}

const undoAnnotation = () => {
  if (annotations.value.length > 0) {
    annotations.value.pop()
  }
}

const clearAnnotations = () => {
  annotations.value = []
}

const saveAnnotations = async () => {
  if (annotations.value.length === 0) {
    alert('没有标注可保存')
    return
  }
  
  try {
    const img = new Image()
    img.src = currentImageDataRef.value
    
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
    })
    
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    
    ctx.drawImage(img, 0, 0)
    
    console.log('Saving annotations, image size:', img.naturalWidth, img.naturalHeight)
    console.log('Annotations:', annotations.value)
    
    // 绘制标注（标注坐标已是图片真实像素坐标）
    annotations.value.forEach((ann, i) => {
      console.log(`Drawing annotation ${i}:`, ann)
      
      ctx.strokeStyle = ann.color
      ctx.fillStyle = ann.color
      ctx.lineWidth = ann.size
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      
      if (ann.type === 'pen' && ann.points.length > 1) {
        ctx.beginPath()
        ctx.moveTo(ann.points[0].x, ann.points[0].y)
        for (let j = 1; j < ann.points.length; j++) {
          ctx.lineTo(ann.points[j].x, ann.points[j].y)
        }
        ctx.stroke()
      } else if (ann.type === 'arrow') {
        drawArrowOnCtx(ctx, ann.start.x, ann.start.y, ann.end.x, ann.end.y, ann.size)
      } else if (ann.type === 'rect') {
        ctx.strokeRect(
          ann.start.x, 
          ann.start.y, 
          ann.end.x - ann.start.x, 
          ann.end.y - ann.start.y
        )
      } else if (ann.type === 'circle') {
        const cx = (ann.start.x + ann.end.x) / 2
        const cy = (ann.start.y + ann.end.y) / 2
        const rx = Math.abs(ann.end.x - ann.start.x) / 2
        const ry = Math.abs(ann.end.y - ann.start.y) / 2
        ctx.beginPath()
        ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2)
        ctx.stroke()
      } else if (ann.type === 'text' && ann.text) {
        ctx.font = `${ann.size * 4}px sans-serif`
        ctx.fillText(ann.text, ann.start.x, ann.start.y)
      }
    })
    
    const dataUrl = canvas.toDataURL('image/png')
    
    // 使用Electron IPC保存文件
    const annotateFileName = currentImage.value ? ('annotated_' + (currentImage.value.name || 'image.png')) : 'annotated_image.png'
    
    if (window.require) {
      const { ipcRenderer } = window.require('electron')
      const result = await ipcRenderer.invoke('save-image', {
        dataUrl,
        defaultName: annotateFileName
      })
      
      if (result.success) {
        showAnnotate.value = false
        alert('标注图片已保存到: ' + result.filePath)
      } else if (result.canceled) {
        // 用户取消
      } else {
        alert('保存失败: ' + result.error)
      }
    } else {
      // 非Electron环境，使用浏览器下载
      const fileName = currentImage.value ? ('annotated_' + (currentImage.value.name || 'image.png')) : 'annotated_image.png'
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = fileName
      link.click()
      showAnnotate.value = false
      alert('标注图片已下载')
    }
  } catch (error) {
    console.error('保存失败:', error)
    alert('保存失败: ' + error.message)
  }
}

const drawArrowOnCtx = (ctx, fromX, fromY, toX, toY, lineWidth) => {
  const headLength = 15 * lineWidth / 3
  const angle = Math.atan2(toY - fromY, toX - fromX)
  
  ctx.beginPath()
  ctx.moveTo(fromX, fromY)
  ctx.lineTo(toX, toY)
  ctx.lineTo(toX - headLength * Math.cos(angle - Math.PI / 6), toY - headLength * Math.sin(angle - Math.PI / 6))
  ctx.moveTo(toX, toY)
  ctx.lineTo(toX - headLength * Math.cos(angle + Math.PI / 6), toY - headLength * Math.sin(angle + Math.PI / 6))
  ctx.stroke()
}

// 导出图片
const saveImage = async () => {
  if (!currentImageDataRef.value) {
    alert('没有可导出的图片')
    return
  }
  
  try {
    const img = new Image()
    img.src = currentImageDataRef.value
    
    await new Promise((resolve, reject) => {
      img.onload = resolve
      img.onerror = reject
    })
    
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const ctx = canvas.getContext('2d')
    
    // 构建滤镜字符串
    let filters = []
    if (adjustBrightness.value !== 100) {
      filters.push(`brightness(${adjustBrightness.value}%)`)
    }
    if (adjustContrast.value !== 100) {
      filters.push(`contrast(${adjustContrast.value}%)`)
    }
    if (adjustSaturation.value !== 100) {
      filters.push(`saturate(${adjustSaturation.value}%)`)
    }
    if (adjustHue.value !== 0) {
      filters.push(`hue-rotate(${adjustHue.value}deg)`)
    }
    if (adjustBlur.value !== 0) {
      filters.push(`blur(${adjustBlur.value}px)`)
    }
    
    // 添加预定义滤镜
    if (currentFilter.value !== 'none') {
      const filterMap = {
        grayscale: 'grayscale(100%)',
        sepia: 'sepia(100%)',
        invert: 'invert(100%)',
        contrast: 'contrast(200%) saturate(120%)'
      }
      if (filterMap[currentFilter.value]) {
        filters.push(filterMap[currentFilter.value])
      }
    }
    
    const filterStr = filters.length > 0 ? filters.join(' ') : 'none'
    ctx.filter = filterStr
    ctx.drawImage(img, 0, 0)
    
    const dataUrl = canvas.toDataURL('image/png')
    
    // 使用Electron IPC保存文件
    const exportFileName = currentImage.value ? (currentImage.value.name || 'image.png') : 'image.png'
    
    if (window.require) {
      const { ipcRenderer } = window.require('electron')
      const result = await ipcRenderer.invoke('save-image', {
        dataUrl,
        defaultName: exportFileName
      })
      
      if (result.success) {
        alert('图片已保存到: ' + result.filePath)
      } else if (result.canceled) {
        // 用户取消
      } else {
        alert('保存失败: ' + result.error)
      }
    } else {
      const link = document.createElement('a')
      link.href = dataUrl
      link.download = exportFileName
      link.click()
      alert('图片已下载')
    }
  } catch (error) {
    console.error('导出失败:', error)
    alert('导出失败: ' + error.message)
  }
}

const hasImageData = computed(() => {
  return currentImageDataRef.value && currentImageDataRef.value.length > 0
})

const imageDataSize = computed(() => {
  if (!currentImageDataRef.value) return '0'
  const bytes = currentImageDataRef.value.length * 0.75
  if (bytes > 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
  if (bytes > 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return Math.round(bytes) + ' B'
})

const startOCR = async () => {
  if (!hasImageData.value) {
    alert('请先加载图片')
    return
  }
  
  isOcrProcessing.value = true
  ocrProgress.value = 0
  ocrResult.value = ''
  ocrNoText.value = false
  ocrError.value = ''
  
  try {
    console.log('Starting OCR with language:', ocrLang.value)
    
    const imgData = currentImageDataRef.value
    if (!imgData || !imgData.startsWith('data:image')) {
      ocrError.value = '图片数据格式无效'
      return
    }
    
    // 使用 Tesseract.js v5 API
    const Tesseract = await import('tesseract.js')
    
    ocrProgress.value = 10
    console.log('Creating Tesseract worker...')
    
    const worker = await Tesseract.createWorker(ocrLang.value, 1, {
      logger: (m) => {
        console.log('OCR Status:', m.status, 'Progress:', m.progress)
        if (m.status === 'recognizing text') {
          ocrProgress.value = 20 + Math.round(m.progress * 75)
        } else if (m.status === 'loading language traineddata') {
          ocrProgress.value = Math.round((m.progress || 0) * 15)
        } else if (m.status === 'initializing api') {
          ocrProgress.value = 5 + Math.round((m.progress || 0) * 5)
        }
      }
    })
    
    ocrProgress.value = 30
    console.log('Recognizing image...')
    
    // Tesseract.js v5 支持直接传入 base64 数据
    const { data } = await worker.recognize(imgData)
    
    ocrProgress.value = 95
    console.log('OCR completed, text:', data.text)
    
    if (!data.text || data.text.trim() === '') {
      ocrNoText.value = true
    } else {
      ocrResult.value = data.text
    }
    ocrProgress.value = 100
    
    await worker.terminate()
  } catch (error) {
    console.error('OCR error:', error)
    ocrError.value = '识别失败: ' + (error.message || '未知错误')
  } finally {
    isOcrProcessing.value = false
  }
}

const ocrTextarea = ref(null)
const copySuccess = ref(false)

const copyOcrResult = async () => {
  try {
    await navigator.clipboard.writeText(ocrResult.value)
    copySuccess.value = true
    setTimeout(() => { copySuccess.value = false }, 2000)
  } catch (error) {
    console.error('Copy failed:', error)
  }
}

const selectAll = () => {
  if (ocrTextarea.value) {
    ocrTextarea.value.select()
  }
}

const currentImage = computed(() => {
  const img = props.images[props.currentIndex]
  console.log('currentImage computed:', img)
  return img
})

const navigate = (direction) => {
  emit('navigate', direction > 0 ? 'next' : 'prev')
  resetView()
}

const zoomChange = (type) => {
  if (type === 'in') {
    zoom.value = Math.min(zoom.value + 25, 500)
  } else if (type === 'out') {
    zoom.value = Math.max(zoom.value - 25, 10)
  } else if (type === 'reset') {
    zoom.value = 100
  }
  emit('zoom', type)
}

const applyZoomPreset = () => {
  if (zoom.value < 10) zoom.value = 10
  if (zoom.value > 500) zoom.value = 500
  emit('zoom', zoom.value)
}

const rotate = (degrees) => {
  rotation.value = (rotation.value + degrees) % 360
  emit('rotate', degrees)
}

const flip = (direction) => {
  if (direction === 'horizontal') {
    flipX.value = !flipX.value
  } else if (direction === 'vertical') {
    flipY.value = !flipY.value
  }
  emit('flip', direction)
}

const setFilter = (filter) => {
  currentFilter.value = filter
  emit('filter', filter)
}

const toggleFullscreen = () => {
  isFullscreen.value = !isFullscreen.value
  
  if (isFullscreen.value) {
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen()
    } else if (document.documentElement.webkitRequestFullscreen) {
      document.documentElement.webkitRequestFullscreen()
    }
  } else {
    if (document.exitFullscreen) {
      document.exitFullscreen()
    } else if (document.webkitExitFullscreen) {
      document.webkitExitFullscreen()
    }
  }
  
  emit('toggle-fullscreen')
}

// 监听 ESC 退出全屏
const handleFullscreenChange = () => {
  if (!document.fullscreenElement && !document.webkitFullscreenElement) {
    isFullscreen.value = false
  }
}

// 主题相关
const currentTheme = ref('dark')

const themeLabel = computed(() => {
  const labels = { dark: '深色', light: '浅色', system: '跟随系统' }
  return labels[currentTheme.value] || '深色'
})

const applyTheme = (theme) => {
  if (theme === 'system') {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
    document.documentElement.setAttribute('data-theme', prefersDark ? 'dark' : 'light')
  } else {
    document.documentElement.setAttribute('data-theme', theme)
  }
}

const toggleTheme = () => {
  const themes = ['dark', 'light', 'system']
  const currentIndex = themes.indexOf(currentTheme.value)
  const nextTheme = themes[(currentIndex + 1) % themes.length]
  currentTheme.value = nextTheme
  localStorage.setItem('theme', nextTheme)
  applyTheme(nextTheme)
}

const handleSystemThemeChange = (e) => {
  if (currentTheme.value === 'system') {
    applyTheme('system')
  }
}

const initTheme = () => {
  const savedTheme = localStorage.getItem('theme') || 'dark'
  currentTheme.value = savedTheme
  applyTheme(savedTheme)
  
  // 监听系统主题变化
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', handleSystemThemeChange)
}

const toggleSlideshow = () => {
  isSlideshow.value = !isSlideshow.value
  
  if (isSlideshow.value) {
    showUI.value = false
    slideshowInterval = setInterval(() => {
      if (props.currentIndex < props.images.length - 1) {
        emit('navigate', 'next')
        resetView()
      } else {
        toggleSlideshow()
      }
    }, 3000)
  } else {
    clearInterval(slideshowInterval)
    slideshowInterval = null
    showUI.value = true
  }
  emit('toggle-slideshow')
}

const toggleSettings = () => {
  console.log('toggleSettings called')
  // 关闭其他面板
  showInfo.value = false
  showOCR.value = false
  showSettings.value = !showSettings.value
  console.log('showSettings toggled:', showSettings.value)
}

const toggleInfo = () => {
  console.log('toggleInfo called')
  // 关闭其他面板
  showSettings.value = false
  showOCR.value = false
  showInfo.value = !showInfo.value
  console.log('showInfo toggled:', showInfo.value)
}

const toggleOCR = () => {
  console.log('toggleOCR called')
  // 关闭其他面板
  showSettings.value = false
  showInfo.value = false
  showOCR.value = !showOCR.value
  console.log('OCR toggled:', showOCR.value)
}

const currentImageData = computed(() => {
  // 获取当前图片的base64数据用于OCR
  return currentImageDataRef.value || ''
})

const currentImageDataRef = ref('')

const handleImageLoaded = (data) => {
  currentImageDataRef.value = data
}

const resetView = () => {
  zoom.value = 100
  rotation.value = 0
  flipX.value = false
  flipY.value = false
}

const handleMouseMove = () => {
  showUI.value = true
  
  if (uiTimeout) {
    clearTimeout(uiTimeout)
  }
  
  uiTimeout = setTimeout(() => {
    if (!isSlideshow.value && !showInfo.value) {
      showUI.value = false
    }
  }, 3000)
}

const handleMouseLeave = () => {
  // 鼠标离开时不隐藏 UI
}

const formatFileSize = (bytes) => {
  if (!bytes) return '未知'
  const units = ['B', 'KB', 'MB', 'GB']
  let size = bytes
  let unitIndex = 0
  
  while (size >= 1024 && unitIndex < units.length - 1) {
    size /= 1024
    unitIndex++
  }
  
  return `${size.toFixed(2)} ${units[unitIndex]}`
}

const formatDate = (date) => {
  if (!date) return '未知'
  const d = new Date(date)
  return d.toLocaleString('zh-CN')
}

const getKeyCombo = (e) => {
  const keys = []
  if (e.ctrlKey) keys.push('Ctrl')
  if (e.shiftKey) keys.push('Shift')
  if (e.altKey) keys.push('Alt')
  if (e.metaKey) keys.push('Meta')
  
  const key = e.key
  if (!['Control', 'Shift', 'Alt', 'Meta'].includes(key)) {
    const displayKey = key.length === 1 ? key.toUpperCase() : key
    keys.push(displayKey)
  }
  
  return keys
}

const matchShortcut = (combo, shortcutKeys) => {
  if (combo.length !== shortcutKeys.length) return false
  return combo.every(k => shortcutKeys.includes(k))
}

const handleKeyboard = (e) => {
  console.log('handleKeyboard called, key:', e.key)
  // 如果正在录制快捷键，不处理
  if (recordingShortcut.value) return
  
  // ESC 关闭面板
  if (e.key === 'Escape') {
    console.log('ESC pressed, showSettings:', showSettings.value)
    if (showSettings.value) showSettings.value = false
    if (showInfo.value) showInfo.value = false
    if (showOCR.value) showOCR.value = false
    if (showAdjust.value) showAdjust.value = false
    if (showAnnotate.value) showAnnotate.value = false
    if (showCrop.value) showCrop.value = false
    return
  }
  
  const combo = getKeyCombo(e)
  if (combo.length === 0) return
  
  // Tab 键特殊处理
  if (e.key === 'Tab') {
    e.preventDefault()
    toggleThumbGrid()
    return
  }
  
  // 查找匹配的快捷键
  for (const shortcut of shortcuts.value) {
    if (matchShortcut(combo, shortcut.keys)) {
      e.preventDefault()
      executeShortcut(shortcut.action)
      return
    }
  }
}

const executeShortcut = (action) => {
  switch (action) {
    case 'open':
      // 触发打开文件事件
      break
    case 'prevImage':
      navigate(-1)
      break
    case 'nextImage':
      navigate(1)
      break
    case 'fullscreen':
      toggleFullscreen()
      break
    case 'zoomIn':
      zoomChange('in')
      break
    case 'zoomOut':
      zoomChange('out')
      break
    case 'resetZoom':
      zoomChange('reset')
      break
    case 'rotateCW':
      rotate(90)
      break
    case 'rotateCCW':
      rotate(-90)
      break
    case 'slideshow':
      toggleSlideshow()
      break
    case 'thumbGrid':
      toggleThumbGrid()
      break
  }
}

onMounted(() => {
  console.log('MainView mounted')
  console.log('Props:', { images: props.images, currentIndex: props.currentIndex })
  window.addEventListener('keydown', handleKeyboard)
  window.addEventListener('keydown', handleKeyCapture)
  document.addEventListener('fullscreenchange', handleFullscreenChange)
  document.addEventListener('webkitfullscreenchange', handleFullscreenChange)
  initTheme()
  loadShortcuts()
})

onUnmounted(() => {
  window.removeEventListener('keydown', handleKeyboard)
  window.removeEventListener('keydown', handleKeyCapture)
  document.removeEventListener('fullscreenchange', handleFullscreenChange)
  document.removeEventListener('webkitfullscreenchange', handleFullscreenChange)
  if (uiTimeout) {
    clearTimeout(uiTimeout)
  }
  if (slideshowInterval) {
    clearInterval(slideshowInterval)
  }
  if (gifInterval) {
    clearInterval(gifInterval)
  }
})
</script>

<style scoped>
.main-view {
  width: 100vw;
  height: 100vh;
  background: var(--bg-primary);
  position: relative;
  overflow: hidden;
}

.window-drag-region {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 52px;
  z-index: 9999;
  -webkit-app-region: drag;
  -webkit-user-select: none;
  user-select: none;
}

.title-bar {
  position: absolute;
  top: 8px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10000;
  pointer-events: none;
}

.title-bar-content {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
  background: rgba(0, 0, 0, 0.3);
  backdrop-filter: blur(8px);
  padding: 8px 20px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.title-text {
  font-size: 13px;
  font-weight: 500;
  color: var(--text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 500px;
}

.title-counter {
  font-size: 12px;
  font-weight: 400;
  color: var(--text-secondary);
}

.main-view.fullscreen {
  position: fixed;
  top: 0;
  left: 0;
  width: 100vw;
  height: 100vh;
  z-index: 1000;
}

.toolbar {
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  padding: 8px 12px;
  display: flex;
  align-items: center;
  gap: 4px;
  z-index: 100;
  transition: opacity 0.3s ease;
}

.toolbar-top {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  top: 64px;
  display: flex;
  z-index: 1000;
}

.toolbar-section {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 0 0 auto;
}

.toolbar-section + .toolbar-section {
  margin-left: 8px;
}



.toolbar-bottom {
  position: fixed;
  left: 50%;
  transform: translateX(-50%);
  bottom: 16px;
  min-width: 600px;
  display: flex;
  justify-content: space-between;
  z-index: 1000;
}

.divider {
  width: 1px;
  height: 24px;
  background: var(--glass-border);
  margin: 0 4px;
}

.toolbar-btn {
  min-width: 36px;
  height: 36px;
  padding: 0 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  color: var(--text-primary);
  transition: all 0.2s ease;
  white-space: nowrap;
  -webkit-app-region: no-drag;
}

.toolbar-btn:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.1);
  color: var(--accent-color);
}

.toolbar-btn:active:not(:disabled) {
  transform: scale(0.95);
}

.toolbar-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.toolbar-btn.active {
  color: var(--accent-color);
}

.image-container {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
}

.nav-button {
  position: absolute;
  top: 50%;
  transform: translateY(-50%);
  width: 48px;
  height: 48px;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--text-primary);
  transition: all 0.3s ease;
  z-index: 10;
}

.nav-button:hover:not(:disabled) {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-50%) scale(1.1);
}

.nav-button:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.nav-prev {
  left: 24px;
}

.nav-next {
  right: 24px;
}

.info-panel {
  position: fixed;
  right: -300px;
  top: 0;
  width: 300px;
  height: 100%;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border-left: 1px solid var(--glass-border);
  transition: right 0.3s ease;
  z-index: 9998;
  display: flex;
  flex-direction: column;
}

.info-panel.show {
  right: 0;
}

.info-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--glass-border);
}

.info-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
}

.info-header button {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid var(--glass-border);
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.info-header button:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: var(--accent-color);
}

.info-header button:active {
  transform: scale(0.95);
}

.info-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.info-item {
  margin-bottom: 20px;
}

.info-label {
  display: block;
  font-size: 13px;
  color: #999999;
  margin-bottom: 4px;
}

.info-value {
  display: block;
  font-size: 14px;
  color: var(--text-primary);
  word-break: break-all;
}

/* OCR面板样式 */
.ocr-panel {
  position: fixed;
  right: -400px;
  top: 0;
  width: 350px;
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

.lang-select {
  padding: 10px 12px;
  border-radius: 8px;
  border: 1px solid var(--glass-border);
  background: var(--bg-secondary);
  color: var(--text-primary);
  font-size: 14px;
}

.ocr-btn {
  padding: 12px 16px;
  border-radius: 8px;
  border: none;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  background: linear-gradient(135deg, #007AFF, #5856D6);
  color: white;
}

.ocr-btn:hover:not(:disabled) {
  opacity: 0.9;
}

.ocr-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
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
  border: 1px solid var(--glass-border);
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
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

.ocr-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.panel-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 9996;
  background: transparent;
}

/* 设置面板样式 */
.settings-panel {
  position: fixed;
  right: -400px;
  top: 0;
  width: 350px;
  height: 100%;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border-left: 1px solid var(--glass-border);
  transition: right 0.3s ease;
  z-index: 9997;
  display: flex;
  flex-direction: column;
}

.settings-panel.show {
  right: 0;
}

.settings-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px;
  border-bottom: 1px solid var(--glass-border);
}

.settings-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.settings-header .close-btn {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  border: 1px solid var(--glass-border);
  background: transparent;
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s ease;
  flex-shrink: 0;
}

.settings-header .close-btn:hover {
  background: rgba(255, 255, 255, 0.15);
  border-color: var(--accent-color);
}

.settings-header .close-btn:active {
  transform: scale(0.95);
}

.settings-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.settings-section h4 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 8px 0;
}

.settings-hint {
  font-size: 12px;
  color: var(--text-muted);
  margin: 0 0 16px 0;
}

.shortcut-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid var(--border-color);
}

.shortcut-label {
  font-size: 14px;
  color: var(--text-primary);
}

.shortcut-key {
  padding: 6px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 12px;
  min-width: 80px;
  text-align: center;
  cursor: pointer;
  transition: all 0.2s;
}

.shortcut-key:hover {
  border-color: var(--accent-color);
}

.shortcut-key.recording {
  border-color: var(--accent-color);
  background: rgba(0, 122, 255, 0.1);
  color: var(--accent-color);
  animation: pulse 1s infinite;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.6; }
}

.reset-btn {
  margin-top: 20px;
  width: 100%;
  padding: 10px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
}

.reset-btn:hover {
  background: var(--bg-tertiary);
}

.shortcut-hint {
  margin-top: 16px;
  padding: 12px;
  background: rgba(0, 122, 255, 0.1);
  border-radius: 8px;
  text-align: center;
}

.shortcut-hint p {
  margin: 0;
  font-size: 12px;
  color: var(--accent-color);
}

/* 缩放输入 */
.zoom-input-wrapper {
  display: flex;
  align-items: center;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  overflow: hidden;
}

.zoom-input {
  width: 50px;
  padding: 4px 6px;
  background: transparent;
  border: none;
  color: var(--text-primary);
  font-size: 12px;
  text-align: right;
  outline: none;
}

.zoom-input::-webkit-inner-spin-button,
.zoom-input::-webkit-outer-spin-button {
  -webkit-appearance: none;
  margin: 0;
}

.zoom-input:focus {
  background: var(--bg-tertiary);
}

.zoom-unit {
  padding: 4px 6px 4px 2px;
  color: var(--text-secondary);
  font-size: 12px;
}

/* 图片调整面板 */
.adjust-panel {
  position: fixed;
  right: -300px;
  top: 50%;
  transform: translateY(-50%);
  width: 280px;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  transition: right 0.3s ease;
  z-index: 220;
}

.adjust-panel.show {
  right: 16px;
}

.adjust-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid var(--glass-border);
}

.adjust-header h3 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.adjust-header button {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
}

.adjust-header button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.adjust-content {
  padding: 16px;
}

.adjust-item {
  margin-bottom: 16px;
}

.adjust-item label {
  display: block;
  font-size: 12px;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.adjust-item input[type="range"] {
  width: 100%;
}

.reset-adjust-btn {
  width: 100%;
  padding: 10px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
  margin-top: 8px;
}

.reset-adjust-btn:hover {
  background: var(--bg-tertiary);
}

/* 标注面板 */
.annotate-panel {
  position: fixed;
  right: -280px;
  top: 50%;
  transform: translateY(-50%);
  width: 260px;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  transition: right 0.3s ease;
  z-index: 220;
}

.annotate-panel.show {
  right: 16px;
}

.annotate-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid var(--glass-border);
}

.annotate-header h3 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.annotate-header button {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
}

.annotate-header button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.annotate-content {
  padding: 16px;
}

.annotate-tools {
  display: flex;
  gap: 8px;
  margin-bottom: 16px;
}

.annotate-tool {
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  color: var(--text-primary);
  cursor: pointer;
}

.annotate-tool:hover {
  background: var(--bg-tertiary);
}

.annotate-tool.active {
  background: var(--accent-color);
  border-color: var(--accent-color);
  color: white;
}

.annotate-colors {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  margin-bottom: 16px;
}

.color-label {
  font-size: 12px;
  color: var(--text-muted);
  margin-right: 8px;
}

.color-btn {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
}

.color-btn.active {
  border-color: var(--text-primary);
}

.annotate-size {
  margin-bottom: 16px;
}

.annotate-size label {
  display: block;
  font-size: 12px;
  color: var(--text-primary);
  margin-bottom: 8px;
}

.annotate-actions {
  display: flex;
  gap: 8px;
}

.annotate-btn {
  flex: 1;
  padding: 8px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 6px;
  color: var(--text-primary);
  font-size: 12px;
  cursor: pointer;
}

.annotate-btn.primary {
  background: var(--accent-color);
  border-color: var(--accent-color);
  color: white;
}

.annotate-btn:hover {
  opacity: 0.9;
}

/* 裁剪面板 */
.crop-panel {
  position: fixed;
  right: -300px;
  top: 50%;
  transform: translateY(-50%);
  width: 280px;
  background: var(--glass-bg);
  backdrop-filter: blur(10px);
  border: 1px solid var(--glass-border);
  border-radius: 12px;
  transition: right 0.3s ease;
  z-index: 220;
}

.crop-panel.show {
  right: 16px;
}

.crop-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px;
  border-bottom: 1px solid var(--glass-border);
}

.crop-header h3 {
  font-size: 14px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0;
}

.crop-header button {
  width: 28px;
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 6px;
  background: transparent;
  border: none;
  color: var(--text-primary);
  cursor: pointer;
}

.crop-header button:hover {
  background: rgba(255, 255, 255, 0.1);
}

.crop-content {
  padding: 16px;
}

.crop-presets {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-bottom: 16px;
}

.crop-preset {
  padding: 6px 10px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 4px;
  color: var(--text-primary);
  font-size: 12px;
  cursor: pointer;
}

.crop-preset:hover {
  background: var(--bg-tertiary);
}

.crop-preset.active {
  background: var(--accent-color);
  border-color: var(--accent-color);
  color: white;
}

.crop-actions {
  display: flex;
  gap: 12px;
}

.crop-btn {
  flex: 1;
  padding: 10px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
  border-radius: 8px;
  color: var(--text-primary);
  font-size: 14px;
  cursor: pointer;
}

.crop-btn.primary {
  background: var(--accent-color);
  border-color: var(--accent-color);
  color: white;
}

.crop-btn.secondary {
  background: var(--bg-tertiary);
}

.crop-btn:hover {
  opacity: 0.9;
}
</style>
