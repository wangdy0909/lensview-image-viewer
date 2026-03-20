#!/bin/bash

# LensView 正确启动脚本

echo "🚀 启动 LensView..."
echo ""

# 进入项目目录
cd "$(dirname "$0")"

# 检查是否在正确的目录
if [ ! -f "package.json" ]; then
    echo "❌ 错误：未找到 package.json"
    echo "请在 lensview-image-viewer 目录中运行此脚本"
    exit 1
fi

# 设置环境变量
export NODE_ENV=development

# 启动 Electron
echo "📂 当前目录: $(pwd)"
echo "🔧 启动 Electron..."
echo ""

npx electron .
