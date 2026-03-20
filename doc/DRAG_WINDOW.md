# 窗口拖动功能实现说明

## 修改内容

### 1. 添加窗口拖动区域
在 `MainView.vue` 中添加了一个专门的拖动区域:
```html
<div class="window-drag-region" v-show="!isFullscreen"></div>
```

### 2. CSS 样式实现
```css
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
```

关键属性:
- `-webkit-app-region: drag` - 使该区域可以拖动窗口
- `z-index: 9999` - 确保拖动区域在最上层
- `-webkit-user-select: none` - 防止拖动时选中文字

### 3. 按钮禁用拖动
工具栏按钮设置 `-webkit-app-region: no-drag` 确保可点击:
```css
.toolbar-btn {
  -webkit-app-region: no-drag;
}
```

### 4. Electron 配置
根据平台使用不同的标题栏样式:
```javascript
titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default'
```

## 功能特点

✅ 顶部 52px 区域可以拖动窗口
✅ 工具栏按钮不受拖动影响,可以正常点击
✅ 全屏模式下隐藏拖动区域
✅ macOS 使用 `hiddenInset` 样式,其他平台使用默认样式
✅ 保留系统原生的窗口控制按钮

## 测试方法

运行应用后:
1. 在窗口顶部(工具栏上方空白区域)按住鼠标拖动
2. 窗口应该跟随鼠标移动
3. 工具栏按钮应该仍然可以正常点击
4. 进入全屏后,拖动区域自动隐藏
