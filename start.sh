#!/bin/bash

# LensView 启动脚本

echo "🚀 启动 LensView..."
echo ""

# 检查 Vite 服务器是否运行
if ! lsof -Pi :5173 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "📡 启动 Vite 开发服务器..."
    cd "$(dirname "$0")"
    npm run dev &
    VITE_PID=$!
    echo "✅ Vite 服务器已启动 (PID: $VITE_PID)"
    echo ""
    
    # 等待 Vite 服务器启动
    echo "⏳ 等待 Vite 服务器就绪..."
    for i in {1..30}; do
        if curl -s http://localhost:5173 > /dev/null 2>&1; then
            echo "✅ Vite 服务器已就绪"
            break
        fi
        sleep 1
    done
    echo ""
else
    echo "✅ Vite 服务器已在运行"
    echo ""
fi

# 启动 Electron
echo "🖥️  启动 Electron 应用..."
cd "$(dirname "$0")"
npx electron .

echo ""
echo "💡 提示：按 Ctrl+C 停止 Vite 服务器"
