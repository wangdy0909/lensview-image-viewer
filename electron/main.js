const { app, BrowserWindow, ipcMain, dialog, Menu, shell } = require('electron')
const path = require('path')
const fs = require('fs')
const fsp = require('fs').promises
const os = require('os')

let mainWindow
let imageList = []
let currentIndex = 0
let pendingFiles = [] // 存储在窗口创建前接收到的文件

function createWindow() {
  console.log('Creating window...')
  
  // 获取图标路径
  let iconPath
  if (app.isPackaged) {
    // 打包后
    iconPath = path.join(process.resourcesPath, 'app.asar.unpacked', 'public', 'icon.png')
    if (!fs.existsSync(iconPath)) {
      iconPath = path.join(__dirname, '..', 'public', 'icon.png')
    }
  } else {
    // 开发模式 - 使用绝对路径
    iconPath = path.join(__dirname, '..', 'public', 'icon.png')
  }
  
  console.log('Icon path:', iconPath)
  console.log('Icon exists:', fs.existsSync(iconPath))
  console.log('App is packaged:', app.isPackaged)
  
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#1a1a1a',
    icon: iconPath,
    title: 'LensView',
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false,
      enableRemoteModule: true
    },
    frame: true,
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    show: false
  })

  mainWindow.once('ready-to-show', () => {
    console.log('Window ready to show')
    mainWindow.setTitle('LensView')
    mainWindow.show()
  })

  // 开发模式下加载 Vite 开发服务器，生产环境加载打包后的文件
  const isDev = !app.isPackaged
  console.log('Development mode:', isDev)
  console.log('App is packaged:', app.isPackaged)
  
  if (isDev) {
    // 开发模式 - 加载 Vite 开发服务器
    console.log('Loading from http://localhost:5173')
    mainWindow.loadURL('http://localhost:5173')
      .then(() => {
        console.log('Dev server loaded successfully')
      })
      .catch(err => {
        console.error('Failed to load dev server:', err)
      })
    
    // 打开开发者工具用于调试
    mainWindow.webContents.openDevTools()
  } else {
    // 打包后 - dist 在 app.asar 的根目录
    const distPath = path.join(__dirname, '..', 'dist', 'index.html')
    console.log('Loading from dist:', distPath)
    console.log('Checking if dist exists:', fs.existsSync(distPath))
    mainWindow.loadFile(distPath)
  }

  mainWindow.on('closed', () => {
    console.log('Window closed')
    mainWindow = null
  })
  
  // 如果有等待打开的文件，现在打开它们
  if (pendingFiles.length > 0) {
    console.log('Opening pending files:', pendingFiles)
    openFilesFromPaths(pendingFiles)
    pendingFiles = []
  }
}

// 注册全局快捷键 (已禁用,避免影响其他应用)
function registerGlobalShortcuts() {
  // 不再注册全局快捷键,只在窗口内监听
  // 快捷键功能在 Vue 组件中通过键盘事件实现
  console.log('Global shortcuts disabled to avoid conflicts with other apps')
}

// 创建应用菜单
function createMenu() {
  const template = [
    {
      label: '文件',
      submenu: [
        {
          label: '打开图片',
          accelerator: 'CmdOrCtrl+O',
          click: () => openFiles()
        },
        { type: 'separator' },
        {
          label: '测试: 简单查看器',
          click: () => {
            if (mainWindow) {
              mainWindow.loadFile(path.join(__dirname, 'simple-view.html'))
            }
          }
        },
        {
          label: '测试: 加载 Vue 应用',
          click: () => {
            if (mainWindow) {
              mainWindow.loadURL('http://localhost:5173')
            }
          }
        },
        { type: 'separator' },
        {
          label: '在 Finder 中显示',
          click: () => {
            if (imageList[currentIndex]) {
              shell.showItemInFolder(imageList[currentIndex])
            }
          }
        },
        { type: 'separator' },
        { label: '退出', accelerator: 'CmdOrCtrl+Q', click: () => app.quit() }
      ]
    },
    {
      label: '查看',
      submenu: [
        { label: '上一张', accelerator: 'CmdOrCtrl+Left', click: () => mainWindow?.webContents.send('navigate', 'prev') },
        { label: '下一张', accelerator: 'CmdOrCtrl+Right', click: () => mainWindow?.webContents.send('navigate', 'next') },
        { type: 'separator' },
        { label: '放大', accelerator: 'CmdOrCtrl++', click: () => mainWindow?.webContents.send('zoom', 'in') },
        { label: '缩小', accelerator: 'CmdOrCtrl+-', click: () => mainWindow?.webContents.send('zoom', 'out') },
        { label: '重置缩放', accelerator: 'CmdOrCtrl+0', click: () => mainWindow?.webContents.send('zoom', 'reset') },
        { type: 'separator' },
        { label: '旋转 90°', accelerator: 'CmdOrCtrl+R', click: () => mainWindow?.webContents.send('rotate', 90) },
        { label: '旋转 -90°', accelerator: 'CmdOrCtrl+Shift+R', click: () => mainWindow?.webContents.send('rotate', -90) },
        { type: 'separator' },
        { label: '全屏', accelerator: 'CmdOrCtrl+F', click: () => mainWindow?.webContents.send('toggle-fullscreen') },
        { label: '幻灯片播放', accelerator: 'Space', click: () => mainWindow?.webContents.send('toggle-slideshow') }
      ]
    },
    {
      label: '编辑',
      submenu: [
        { label: '水平翻转', click: () => mainWindow?.webContents.send('flip', 'horizontal') },
        { label: '垂直翻转', click: () => mainWindow?.webContents.send('flip', 'vertical') },
        { type: 'separator' },
        { label: '滤镜: 无', click: () => mainWindow?.webContents.send('filter', 'none') },
        { label: '滤镜: 灰度', click: () => mainWindow?.webContents.send('filter', 'grayscale') },
        { label: '滤镜: 反色', click: () => mainWindow?.webContents.send('filter', 'invert') },
        { label: '滤镜: 怀旧', click: () => mainWindow?.webContents.send('filter', 'sepia') },
        { label: '滤镜: 高对比', click: () => mainWindow?.webContents.send('filter', 'contrast') }
      ]
    },
    {
      label: '帮助',
      submenu: [
        {
          label: '快捷键',
          click: () => {
            const shortcutsText = `
快捷键列表:
CmdOrCtrl+O - 打开图片
CmdOrCtrl+←/→ - 上一张/下一张
CmdOrCtrl+F - 全屏
CmdOrCtrl++/- - 放大/缩小
CmdOrCtrl+0 - 重置缩放
CmdOrCtrl+R - 旋转 90°
Space - 幻灯片播放
Esc - 退出全屏/幻灯片
            `
            dialog.showMessageBox(mainWindow, {
              type: 'info',
              title: '快捷键',
              message: '快捷键列表',
              detail: shortcutsText.trim()
            })
          }
        },
        { label: '关于', click: () => showAbout() }
      ]
    }
  ]

  const menu = Menu.buildFromTemplate(template)
  Menu.setApplicationMenu(menu)
}

function showAbout() {
  dialog.showMessageBox(mainWindow, {
    type: 'info',
    title: '关于 LensView',
    message: 'LensView',
    detail: `版本: 1.0.0\n一个专业的跨平台图片浏览器\n\n技术栈: Electron + Vue3\n平台: ${os.platform()}`
  })
}

// 处理从"打开方式"启动的文件
async function openFilesFromPaths(filePaths) {
  console.log('Opening files from paths:', filePaths)
  
  if (!filePaths || filePaths.length === 0) {
    return
  }
  
  try {
    // 验证文件是否有效
    const validFiles = []
    for (const filePath of filePaths) {
      try {
        const stats = await fsp.stat(filePath)
        if (stats.isFile()) {
          validFiles.push(filePath)
        }
      } catch (error) {
        console.error('Invalid file:', filePath, error)
      }
    }
    
    if (validFiles.length === 0) {
      return
    }
    
    // 获取第一个文件的目录路径
    const firstFile = validFiles[0]
    const dirPath = path.dirname(firstFile)
    
    // 读取目录中的所有文件
    const files = await fsp.readdir(dirPath)
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff', '.ico']
    
    // 筛选出所有图片文件并按名称排序
    const imageFiles = files
      .filter(file => {
        const ext = path.extname(file).toLowerCase()
        return imageExtensions.includes(ext)
      })
      .sort((a, b) => a.localeCompare(b))
      .map(file => path.join(dirPath, file))

    // 如果图片数量大于50,询问用户是否确认
    if (imageFiles.length > 50) {
      const confirmResult = await dialog.showMessageBox(mainWindow, {
        type: 'question',
        buttons: ['取消', '确认打开'],
        defaultId: 1,
        title: '确认打开',
        message: '检测到目录中有 ' + imageFiles.length + ' 张图片',
        detail: '图片数量较多，加载可能需要一些时间。是否继续？'
      })
      
      if (confirmResult.response === 0) {
        return // 用户选择取消
      }
    }

    // 找到用户打开的文件在列表中的索引
    const openedFileNames = validFiles.map(p => path.basename(p))
    currentIndex = imageFiles.findIndex(file => openedFileNames.includes(path.basename(file)))
    if (currentIndex === -1) currentIndex = 0

    imageList = imageFiles
    
    // 读取图片信息
    const imageInfo = []
    for (let i = 0; i < imageList.length; i++) {
      try {
        const stats = await fsp.stat(imageList[i])
        imageInfo.push({
          path: imageList[i],
          name: path.basename(imageList[i]),
          size: stats.size,
          modified: stats.mtime
        })
      } catch (error) {
        imageInfo.push({ path: imageList[i], name: path.basename(imageList[i]), error: error })
      }
    }

    console.log('Sending images-loaded event with', imageInfo.length, 'images')
    mainWindow.webContents.send('images-loaded', {
      images: imageInfo,
      currentIndex
    })
  } catch (error) {
    console.error('Error opening files from paths:', error)
  }
}

// 打开文件
async function openFiles() {
  console.log('openFiles called')
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openFile', 'multiSelections'],
    filters: [
      { name: '图片文件', extensions: ['jpg', 'jpeg', 'png', 'gif', 'webp', 'bmp', 'tiff', 'ico'] },
      { name: '所有文件', extensions: ['*'] }
    ]
  })

  console.log('Dialog result:', result)
  
  if (!result.canceled && result.filePaths.length > 0) {
    // 获取第一个文件的目录路径
    const firstFile = result.filePaths[0]
    const dirPath = path.dirname(firstFile)
    
    // 读取目录中的所有文件
    const files = await fsp.readdir(dirPath)
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff', '.ico']
    
    // 筛选出所有图片文件并按名称排序
    const imageFiles = files
      .filter(file => {
        const ext = path.extname(file).toLowerCase()
        return imageExtensions.includes(ext)
      })
      .sort((a, b) => a.localeCompare(b))
      .map(file => path.join(dirPath, file))

    // 如果图片数量大于50,询问用户是否确认
    if (imageFiles.length > 50) {
      const confirmResult = await dialog.showMessageBox(mainWindow, {
        type: 'question',
        buttons: ['取消', '确认打开'],
        defaultId: 1,
        title: '确认打开',
        message: '检测到目录中有 ' + imageFiles.length + ' 张图片',
        detail: '图片数量较多，加载可能需要一些时间。是否继续？'
      })
      
      if (confirmResult.response === 0) {
        return // 用户选择取消
      }
    }

    // 找到用户选择的文件在列表中的索引
    const selectedFileNames = result.filePaths.map(p => path.basename(p))
    currentIndex = imageFiles.findIndex(file => selectedFileNames.includes(path.basename(file)))
    if (currentIndex === -1) currentIndex = 0

    imageList = imageFiles
    
    // 读取图片信息
    const imageInfo = []
    for (let i = 0; i < imageList.length; i++) {
      try {
        const stats = await fsp.stat(imageList[i])
        imageInfo.push({
          path: imageList[i],
          name: path.basename(imageList[i]),
          size: stats.size,
          modified: stats.mtime
        })
      } catch (error) {
        imageInfo.push({ path: imageList[i], name: path.basename(imageList[i]), error: error })
      }
    }

    console.log('Sending images-loaded event with', imageInfo.length, 'images')
    mainWindow.webContents.send('images-loaded', {
      images: imageInfo,
      currentIndex
    })
    console.log('Event sent')
  }
}

// IPC 处理程序
ipcMain.handle('open-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory']
  })

  if (!result.canceled && result.filePaths.length > 0) {
    const dirPath = result.filePaths[0]
    try {
      const files = await fsp.readdir(dirPath)
      const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff', '.ico']
      
      const imageFiles = files
        .filter(file => {
          const ext = path.extname(file).toLowerCase()
          return imageExtensions.includes(ext)
        })
        .map(file => path.join(dirPath, file))

      if (imageFiles.length > 0) {
        imageList = imageFiles
        currentIndex = 0
        
        const imageInfo = []
        for (let i = 0; i < imageFiles.length; i++) {
          try {
            const stats = await fsp.stat(imageFiles[i])
            imageInfo.push({
              path: imageFiles[i],
              name: path.basename(imageFiles[i]),
              size: stats.size,
              modified: stats.mtime
            })
          } catch (error) {
            imageInfo.push({ path: imageFiles[i], name: path.basename(imageFiles[i]), error: error })
          }
        }

        return { images: imageInfo, currentIndex }
      }
    } catch (error) {
      return { error: error.message }
    }
  }
  
  return { error: '未选择目录' }
})

ipcMain.handle('get-image', async (event, index) => {
  if (imageList[index]) {
    return imageList[index]
  }
  return null
})

// 设置窗口标题
ipcMain.handle('set-title', async (event, title) => {
  if (mainWindow) {
    mainWindow.setTitle(title)
  }
})

// 读取图片文件为base64
ipcMain.handle('read-image-data', async (event, imagePath) => {
  try {
    const data = await fsp.readFile(imagePath)
    const ext = path.extname(imagePath).toLowerCase()
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.bmp': 'image/bmp',
      '.tiff': 'image/tiff',
      '.ico': 'image/x-icon'
    }
    const mimeType = mimeTypes[ext] || 'image/jpeg'
    return `data:${mimeType};base64,${data.toString('base64')}`
  } catch (error) {
    console.error('Failed to read image:', error)
    return null
  }
})

// 保存图片文件
ipcMain.handle('save-image', async (event, { dataUrl, defaultName }) => {
  try {
    const result = await dialog.showSaveDialog(mainWindow, {
      defaultPath: defaultName,
      filters: [
        { name: 'PNG 图片', extensions: ['png'] },
        { name: 'JPEG 图片', extensions: ['jpg', 'jpeg'] },
        { name: '所有文件', extensions: ['*'] }
      ]
    })
    
    if (result.canceled) {
      return { success: false, canceled: true }
    }
    
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '')
    const buffer = Buffer.from(base64Data, 'base64')
    await fsp.writeFile(result.filePath, buffer)
    
    return { success: true, filePath: result.filePath }
  } catch (error) {
    console.error('Failed to save image:', error)
    return { success: false, error: error.message }
  }
})

// 读取图片缩略图
ipcMain.handle('read-thumbnail', async (event, imagePath, maxSize = 150) => {
  try {
    const data = await fsp.readFile(imagePath)
    const ext = path.extname(imagePath).toLowerCase()
    const mimeTypes = {
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.webp': 'image/webp',
      '.bmp': 'image/bmp',
      '.tiff': 'image/tiff',
      '.ico': 'image/x-icon'
    }
    const mimeType = mimeTypes[ext] || 'image/jpeg'
    
    // 返回 base64 用于显示
    return `data:${mimeType};base64,${data.toString('base64')}`
  } catch (error) {
    console.error('Failed to read thumbnail:', error)
    return null
  }
})

// 监听来自渲染进程的打开文件对话框请求
ipcMain.on('open-files-dialog', () => {
  openFiles()
})

// macOS: 处理"打开方式"启动的文件
app.on('open-file', (event, filePath) => {
  console.log('open-file event received:', filePath)
  event.preventDefault() // 防止默认行为
  
  if (filePath) {
    if (mainWindow) {
      // 窗口已创建，直接打开文件
      console.log('Window exists, opening file directly')
      openFilesFromPaths([filePath])
    } else {
      // 窗口未创建，存储文件路径等待窗口创建后打开
      console.log('Window not created yet, storing file path')
      pendingFiles.push(filePath)
    }
  }
})

// macOS: 处理在 Dock 图标上拖放的文件
app.on('open-url', (event, url) => {
  console.log('open-url event received:', url)
  event.preventDefault()
  // 可以处理自定义 URL scheme，如 lensview://open?path=xxx
})

// 处理拖拽的文件
ipcMain.handle('open-dropped-files', async (event, filePaths) => {
  console.log('Handling dropped files:', filePaths)
  
  if (!filePaths || filePaths.length === 0) {
    return { success: false, error: '没有文件' }
  }
  
  try {
    // 检查文件是否存在
    const validFiles = []
    for (const filePath of filePaths) {
      try {
        const stats = await fsp.stat(filePath)
        if (stats.isFile()) {
          validFiles.push(filePath)
        }
      } catch (error) {
        console.error('Invalid file:', filePath, error)
      }
    }
    
    if (validFiles.length === 0) {
      return { success: false, error: '没有有效的图片文件' }
    }
    
    // 获取第一个文件的目录路径
    const firstFile = validFiles[0]
    const dirPath = path.dirname(firstFile)
    
    // 读取目录中的所有文件
    const files = await fsp.readdir(dirPath)
    const imageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.bmp', '.tiff', '.ico']
    
    // 筛选出所有图片文件并按名称排序
    const imageFiles = files
      .filter(file => {
        const ext = path.extname(file).toLowerCase()
        return imageExtensions.includes(ext)
      })
      .sort((a, b) => a.localeCompare(b))
      .map(file => path.join(dirPath, file))

    // 如果图片数量大于50,询问用户是否确认
    if (imageFiles.length > 50) {
      const confirmResult = await dialog.showMessageBox(mainWindow, {
        type: 'question',
        buttons: ['取消', '确认打开'],
        defaultId: 1,
        title: '确认打开',
        message: '检测到目录中有 ' + imageFiles.length + ' 张图片',
        detail: '图片数量较多，加载可能需要一些时间。是否继续？'
      })
      
      if (confirmResult.response === 0) {
        return { success: false, canceled: true }
      }
    }

    // 找到用户拖拽的文件在列表中的索引
    const droppedFileNames = validFiles.map(p => path.basename(p))
    currentIndex = imageFiles.findIndex(file => droppedFileNames.includes(path.basename(file)))
    if (currentIndex === -1) currentIndex = 0

    imageList = imageFiles
    
    // 读取图片信息
    const imageInfo = []
    for (let i = 0; i < imageList.length; i++) {
      try {
        const stats = await fsp.stat(imageList[i])
        imageInfo.push({
          path: imageList[i],
          name: path.basename(imageList[i]),
          size: stats.size,
          modified: stats.mtime
        })
      } catch (error) {
        imageInfo.push({ path: imageList[i], name: path.basename(imageList[i]), error: error })
      }
    }

    console.log('Sending images-loaded event with', imageInfo.length, 'images')
    mainWindow.webContents.send('images-loaded', {
      images: imageInfo,
      currentIndex
    })
    
    return { success: true, count: imageInfo.length }
  } catch (error) {
    console.error('Error handling dropped files:', error)
    return { success: false, error: error.message }
  }
})

app.whenReady().then(() => {
  console.log('Electron app is ready')
  
  // 设置应用名称（用于 Dock、菜单栏和关于对话框）
  app.setName('LensView')
  
  // 设置 macOS Dock 图标名称
  if (process.platform === 'darwin') {
    app.name = 'LensView'
  }
  
  createWindow()
  createMenu()
  registerGlobalShortcuts()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

// macOS: 处理应用已经在运行时通过"打开方式"打开文件的情况
app.on('activate', () => {
  console.log('App activated')
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.on('will-quit', () => {
  // 不再使用全局快捷键
  // globalShortcut.unregisterAll()
})
