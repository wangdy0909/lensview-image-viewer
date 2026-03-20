# 🔧 LensView 调试指南

## 当前问题状态

### ✅ 已确认的工作正常
- Node.js 和 npm 环境
- 所有依赖包已安装
- Vite 开发服务器运行正常 (http://localhost:5173)
- Electron 应用可以启动
- 欢迎界面可以在浏览器中显示

### ⚠️ 当前问题
- Electron 窗口显示黑屏
- 按 Cmd+O 选择图片后无法预览

## 🔍 调试步骤

### 1. 检查开发者工具

Electron 应用启动后会自动打开开发者工具。请查看：

**Console 标签页** - 查看是否有错误信息
- `App mounted` - App 组件是否加载
- `Is Electron environment: true/false` - 环境检测
- `currentImage computed:` - 当前图片信息
- `MainView mounted` - 主视图是否加载
- `ImageViewer mounted` - 图片查看器是否加载

**Network 标签页** - 检查资源加载
- `/src/main.js` - 是否加载成功
- `.vue` 文件 - 是否正确转换
- CSS 文件 - 是否加载

### 2. 使用测试页面

如果 Vue 应用无法工作，可以使用测试页面：

1. 打开菜单：**文件 > 测试: 简单查看器**
2. 点击选择图片或拖拽图片
3. 验证图片是否能正常显示

如果简单查看器可以显示图片，说明：
- ✅ Electron 窗口正常
- ✅ 文件读取正常
- ❌ Vue 组件加载有问题

### 3. 重新加载 Vue 应用

在开发者工具的 Console 中执行：

```javascript
location.reload()
```

或者在菜单中选择：**文件 > 测试: 加载 Vue 应用**

### 4. 查看详细的调试输出

我已经在关键组件中添加了 console.log：

- `App.vue` - 检测 Electron 环境、IPC 监听
- `MainView.vue` - 图片数据、组件挂载
- `ImageViewer.vue` - 图片路径、组件挂载

### 5. 检查网络请求

在开发者工具的 Network 标签中：

1. 刷新页面
2. 查看是否有红色的（失败的）请求
3. 检查 `.vue` 文件的加载状态
4. 查看是否有 404 错误

## 🐛 常见问题

### 问题 1: "require is not defined"

**原因**: 在浏览器环境中尝试使用 Node.js 的 require

**解决方案**:
- 已添加环境检测，只在 Electron 中使用 require
- 检查 `isElectron.value` 的值

### 问题 2: Vue 组件未加载

**可能原因**:
- Vite 服务器未完全启动
- Vue 文件编译错误
- CSS 加载失败

**解决方案**:
1. 等待 Vite 显示 "ready in xxx ms"
2. 检查浏览器控制台是否有错误
3. 尝试硬刷新 (Cmd+Shift+R)

### 问题 3: 图片无法显示

**可能原因**:
- IPC 通信失败
- 图片路径格式错误
- ImageViewer 组件未挂载

**解决方案**:
1. 检查 Console 中的 "Images loaded" 消息
2. 查看图片路径是否正确
3. 使用简单测试页面验证

## 📝 需要提供的信息

如果问题持续，请提供以下信息：

1. **开发者工具 Console 的完整输出**
   - 复制所有 console.log 和错误信息

2. **开发者工具 Network 的状态**
   - 截图或列出失败的请求

3. **使用的测试方式**
   - 通过菜单打开图片？
   - 使用 Cmd+O 快捷键？
   - 使用简单测试页面？

4. **测试的图片信息**
   - 图片格式
   - 图片大小
   - 图片路径

## 🚀 快速测试流程

```bash
# 1. 确保 Vite 运行
npm run dev

# 2. 启动 Electron
npx electron .

# 3. 在 Electron 中:
#    a. 查看开发者工具的输出
#    b. 尝试: 文件 > 测试: 简单查看器
#    c. 尝试: 文件 > 测试: 加载 Vue 应用
#    d. 尝试: 文件 > 打开图片
```

## 💡 下一步

根据调试结果：

1. **如果简单查看器可以工作**
   - 问题在于 Vue 组件
   - 需要检查 Vite 配置或 Vue 组件代码

2. **如果简单查看器也不工作**
   - 问题在于 Electron 基础功能
   - 需要检查 Electron 安装或配置

3. **如果 Console 有明确的错误**
   - 根据错误信息修复对应问题
   - 可能是路径、权限或版本兼容性问题

---

请按照上述步骤操作，并提供调试输出的信息！
