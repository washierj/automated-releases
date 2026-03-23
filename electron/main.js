const { app, BrowserWindow, ipcMain, shell, dialog } = require('electron')
const { autoUpdater } = require('electron-updater')
const path = require('path')
const { spawn } = require('child_process')

const isDev = !app.isPackaged

let mainWindow
let pythonProcess

function startPythonBackend() {
  if (isDev) {
    // In dev, Python backend should already be running manually
    // Just skip launching it
    console.log('Dev mode: skipping Python launch (run api.py manually)')
    return
  }
  // In production, launch bundled exe
  const exePath = path.join(process.resourcesPath, 'server', 'api.exe')
  pythonProcess = spawn(exePath, [], {
    env: { ...process.env, PYTHONUNBUFFERED: '1' }
  })
  pythonProcess.stdout?.on('data', (data) => console.log(`Python: ${data}`))
  pythonProcess.stderr?.on('data', (data) => console.error(`Python err: ${data}`))
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 820,
    minWidth: 1100,
    minHeight: 700,
    frame: false,
    backgroundColor: '#080810',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
    show: false,
  })

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173')
    mainWindow.webContents.openDevTools({ mode: 'detach' })
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'))
  }

  mainWindow.once('ready-to-show', () => mainWindow.show())
  mainWindow.on('closed', () => { mainWindow = null })
}

ipcMain.on('window-minimize', () => mainWindow?.minimize())
ipcMain.on('window-maximize', () => {
  mainWindow?.isMaximized() ? mainWindow.unmaximize() : mainWindow?.maximize()
})
ipcMain.on('window-close', () => {
  if (pythonProcess) pythonProcess.kill()
  app.quit()
})
ipcMain.on('open-external', (_, url) => shell.openExternal(url))

app.whenReady().then(() => {
  startPythonBackend()
  createWindow()

  // Check for updates after window loads
  mainWindow.webContents.once('did-finish-load', () => {
    autoUpdater.checkForUpdates()
  })
})

// Auto updater events
autoUpdater.on('update-available', (info) => {
  if (mainWindow) {
    mainWindow.webContents.send('update-available', info.version)
  }
})

autoUpdater.on('update-downloaded', () => {
  if (mainWindow) {
    mainWindow.webContents.send('update-downloaded')
  }
})

autoUpdater.on('error', (err) => {
  console.log('Auto updater error:', err)
})

ipcMain.on('install-update', () => {
  autoUpdater.quitAndInstall()
})

app.on('window-all-closed', () => {
  if (pythonProcess) pythonProcess.kill()
  app.quit()
})
