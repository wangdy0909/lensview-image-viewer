#!/bin/bash

echo "🔍 LensView 诊断工具"
echo "===================="
echo ""

# 检查 Node.js
echo "1. 检查 Node.js..."
if command -v node &> /dev/null; then
    echo "   ✅ Node.js 版本: $(node -v)"
else
    echo "   ❌ Node.js 未安装"
    exit 1
fi

# 检查 npm
echo "2. 检查 npm..."
if command -v npm &> /dev/null; then
    echo "   ✅ npm 版本: $(npm -v)"
else
    echo "   ❌ npm 未安装"
    exit 1
fi

# 检查项目文件
echo "3. 检查项目文件..."
FILES=("package.json" "vite.config.js" "electron/main.js" "src/main.js" "src/App.vue")
for file in "${FILES[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file"
    else
        echo "   ❌ $file (缺失)"
    fi
done

# 检查依赖
echo "4. 检查依赖包..."
if [ -d "node_modules" ]; then
    echo "   ✅ node_modules 存在"
    if [ -d "node_modules/electron" ]; then
        echo "   ✅ electron 已安装"
        if [ -d "node_modules/electron/dist/Electron.app" ]; then
            echo "   ✅ Electron 二进制文件存在"
        else
            echo "   ❌ Electron 二进制文件缺失"
        fi
    else
        echo "   ❌ electron 未安装"
    fi
    if [ -d "node_modules/vue" ]; then
        echo "   ✅ vue 已安装"
    else
        echo "   ❌ vue 未安装"
    fi
    if [ -d "node_modules/vite" ]; then
        echo "   ✅ vite 已安装"
    else
        echo "   ❌ vite 未安装"
    fi
else
    echo "   ❌ node_modules 不存在，请运行 npm install"
fi

# 检查端口
echo "5. 检查端口占用..."
if lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    PID=$(lsof -Pi :5173 -sTCP:LISTEN -t)
    echo "   ✅ 端口 5173 已被占用 (PID: $PID)"
    if curl -s http://localhost:5173 > /dev/null 2>&1; then
        echo "   ✅ Vite 服务器响应正常"
    else
        echo "   ⚠️  Vite 服务器无响应"
    fi
else
    echo "   ⚠️  端口 5173 未被占用，需要启动 Vite"
fi

# 检查 Electron
echo "6. 检查 Electron..."
if [ -d "node_modules/.bin" ] && [ -f "node_modules/.bin/electron" ]; then
    echo "   ✅ Electron 可执行文件存在"
else
    echo "   ❌ Electron 可执行文件缺失"
fi

echo ""
echo "===================="
echo "✅ 诊断完成"
echo ""
echo "📝 建议操作："
echo "   如果所有检查都通过，可以运行: ./start.sh"
echo "   如果需要重新安装依赖，运行: rm -rf node_modules && npm install"
echo ""
