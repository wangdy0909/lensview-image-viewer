# 🚀 LensView 快速启动指南

## 📋 当前状态

✅ 所有依赖已安装  
✅ Vite 开发服务器正在运行  
✅ Electron 已准备就绪  

## 🎯 如何启动应用

### 方法 1: 使用启动脚本（推荐）

```bash
cd lensview-image-viewer
./start.sh
```

### 方法 2: 手动启动

**步骤 1: 确保 Vite 服务器运行**
```bash
cd lensview-image-viewer
npm run dev
```

**步骤 2: 在新终端启动 Electron**
```bash
cd lensview-image-viewer
npx electron .
```

### 方法 3: 使用 npm script

```bash
cd lensview-image-viewer
npm run electron:dev
```

## 🔍 故障排查

### 如果 Electron 窗口黑屏

1. **检查开发者工具**
   - 按 `Cmd+Option+I` (Mac) 或 `Ctrl+Shift+I` (Windows/Linux)
   - 查看 Console 标签页的错误信息

2. **检查网络**
   - 确保可以访问 http://localhost:5173
   - 在浏览器中打开该地址测试

3. **重启应用**
   ```bash
   # 停止所有进程
   pkill -f electron
   pkill -f vite
   
   # 重新启动
   cd lensview-image-viewer
   npm run dev
   npx electron .
   ```

4. **运行诊断**
   ```bash
   cd lensview-image-viewer
   ./diagnose.sh
   ```

## 💡 重要提示

1. **必须先启动 Vite 服务器**
   - Electron 需要从 Vite 加载页面
   - 确保看到 "VITE v4.x.x ready in xxx ms" 消息

2. **首次启动可能较慢**
   - Electron 需要加载二进制文件
   - 请耐心等待几秒钟

3. **开发者工具**
   - 应用启动后会自动打开开发者工具
   - 可以查看详细的加载信息和错误

4. **端口占用**
   - 默认使用端口 5173
   - 如果被占用，请修改 `vite.config.js` 中的端口配置

## 🎨 功能测试

启动成功后，您可以：

1. **查看欢迎界面**
   - 精美的 Logo 和动画
   - 功能特性展示

2. **打开图片**
   - 点击"打开图片"按钮
   - 或按 `Cmd/Ctrl + O`
   - 或从菜单选择"文件 > 打开图片"

3. **测试功能**
   - 使用工具栏按钮操作图片
   - 尝试各种快捷键
   - 体验滤镜效果
   - 开启全屏和幻灯片

## 📞 需要帮助？

如果遇到问题，请：

1. 查看开发者工具的错误信息
2. 运行诊断脚本 `./diagnose.sh`
3. 检查 README.md 和 USAGE.md 文档

---

**祝您使用愉快！** 🎉
