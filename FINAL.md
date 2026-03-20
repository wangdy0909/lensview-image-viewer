# 🎯 LensView - 正确启动方法

## ⚠️ 重要提示

根据您的项目结构，您必须从 `lensview-image-viewer` 目录运行 Electron，**不能**从工作空间根目录运行！

## 🚀 正确的启动方式

### 步骤 1: 确保 Vite 服务器运行

在一个终端窗口中：

```bash
cd lensview-image-viewer
npm run dev
```

等待看到：`VITE v4.x.x ready in xxx ms`

### 步骤 2: 启动 Electron（重要！）

在**另一个**终端窗口中，**必须**进入 `lensview-image-viewer` 目录：

```bash
cd lensview-image-viewer
npx electron .
```

或者使用启动脚本：

```bash
cd lensview-image-viewer
./run.sh
```

### ❌ 错误的启动方式

不要这样做：
```bash
# ❌ 错误！不要从根目录运行
npx electron .

# ❌ 错误！这会使用根目录的 package.json
npm run electron
```

## 🔍 验证是否正确启动

启动后，在 Electron 开发者工具的 Console 中应该看到：

```
Electron app is ready
Creating window...
Window created
App path: /path/to/lensview-image-viewer
__dirname: /path/to/lensview-image-viewer/electron
Development mode: true
Loading from http://localhost:5173
Dev server loaded successfully
Window ready to show
App mounted
Is Electron environment: true
```

## 🐛 如果还是黑屏

### 1. 检查开发者工具输出

在开发者工具中，查看以下内容：

**Console 标签页**
- 是否有错误信息？
- 是否显示 `App mounted`？
- 是否显示 `Is Electron environment: true`？

**Network 标签页**
- `/src/main.js` 是否加载成功？
- 是否有红色的（失败的）请求？

### 2. 使用测试页面

打开菜单：**文件 > 测试: 简单查看器**
- 如果能显示图片，说明 Electron 基本功能正常
- 问题在于 Vue 组件的加载

### 3. 手动重新加载

在开发者工具的 Console 中执行：

```javascript
location.reload()
```

或者在菜单中选择：**文件 > 测试: 加载 Vue 应用**

### 4. 检查 Vite 服务器

在终端中，确保 Vite 服务器显示：

```
VITE v4.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h + enter to show help
```

### 5. 清除缓存并重启

```bash
# 停止所有进程
pkill -f electron
pkill -f vite

# 重新启动
cd lensview-image-viewer
npm run dev
```

然后在另一个终端：
```bash
cd lensview-image-viewer
npx electron .
```

## 📋 项目目录结构

正确的目录结构应该是：

```
工作空间/
└── lensview-image-viewer/    ← 必须在这里运行 Electron
    ├── package.json           ← 这个文件包含 main: "electron/main.js"
    ├── electron/
    │   └── main.js            ← Electron 主进程
    ├── src/
    │   ├── App.vue
    │   └── components/
    └── node_modules/          ← 依赖包
```

## 🎯 快速启动命令

创建两个终端窗口：

**终端 1:**
```bash
cd /Users/cvedu/CodeBuddy/20260319082729/lensview-image-viewer
npm run dev
```

**终端 2:**
```bash
cd /Users/cvedu/CodeBuddy/20260319082729/lensview-image-viewer
npx electron .
```

## 💡 关键点

1. **必须进入 `lensview-image-viewer` 目录**
2. **两个终端都需要进入这个目录**
3. **Vite 服务器必须先启动**
4. **等待 Vite 显示 "ready" 消息**

---

现在请按照上述步骤操作，应该可以正常启动了！🚀
