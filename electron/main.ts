import { app, BrowserWindow, ipcMain, dialog, protocol } from 'electron';
import * as path from 'path';
import { scanFolders, parseMovieFilename } from './services/scanner';
import { loadLibrary, saveLibrary } from './services/storage';
import type { Library } from './services/storage';

let mainWindow: BrowserWindow | null = null;

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1400,
        height: 900,
        minWidth: 1000,
        minHeight: 700,
        backgroundColor: '#141414',
        titleBarStyle: 'hiddenInset',
        webPreferences: {
            preload: path.join(__dirname, 'preload.js'),
            contextIsolation: true,
            nodeIntegration: false,
            webSecurity: false, // Allow loading local files
        },
    });

    // Register custom protocol for local file access
    protocol.registerFileProtocol('localflix', (request, callback) => {
        const filePath = decodeURIComponent(request.url.replace('localflix://', ''));
        callback({ path: filePath });
    });

    // Load the app
    if (process.env.NODE_ENV === 'development' || !app.isPackaged) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    } else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }

    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}

// IPC Handlers
ipcMain.handle('select-folders', async () => {
    const result = await dialog.showOpenDialog({
        properties: ['openDirectory', 'multiSelections'],
        title: 'Select Movie Folders',
    });
    return result.filePaths;
});

ipcMain.handle('get-library', async () => {
    return loadLibrary();
});

ipcMain.handle('save-library', async (_, library: Library) => {
    saveLibrary(library);
    return true;
});

ipcMain.handle('scan-folders', async (_, folders: string[]) => {
    const files = await scanFolders(folders);
    return files;
});

ipcMain.handle('parse-filename', async (_, filename: string) => {
    return parseMovieFilename(filename);
});

ipcMain.handle('get-file-url', async (_, filePath: string) => {
    // Return a safe protocol URL for the video player
    return `localflix://${encodeURIComponent(filePath)}`;
});

// App lifecycle
app.whenReady().then(() => {
    createWindow();

    app.on('activate', () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        app.quit();
    }
});
