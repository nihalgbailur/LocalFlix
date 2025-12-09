"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const path = __importStar(require("path"));
const scanner_1 = require("./services/scanner");
const storage_1 = require("./services/storage");
let mainWindow = null;
function createWindow() {
    mainWindow = new electron_1.BrowserWindow({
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
    electron_1.protocol.registerFileProtocol('localflix', (request, callback) => {
        const filePath = decodeURIComponent(request.url.replace('localflix://', ''));
        callback({ path: filePath });
    });
    // Load the app
    if (process.env.NODE_ENV === 'development' || !electron_1.app.isPackaged) {
        mainWindow.loadURL('http://localhost:5173');
        mainWindow.webContents.openDevTools();
    }
    else {
        mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
    }
    mainWindow.on('closed', () => {
        mainWindow = null;
    });
}
// IPC Handlers
electron_1.ipcMain.handle('select-folders', async () => {
    const result = await electron_1.dialog.showOpenDialog({
        properties: ['openDirectory', 'multiSelections'],
        title: 'Select Movie Folders',
    });
    return result.filePaths;
});
electron_1.ipcMain.handle('get-library', async () => {
    return (0, storage_1.loadLibrary)();
});
electron_1.ipcMain.handle('save-library', async (_, library) => {
    (0, storage_1.saveLibrary)(library);
    return true;
});
electron_1.ipcMain.handle('scan-folders', async (_, folders) => {
    const files = await (0, scanner_1.scanFolders)(folders);
    return files;
});
electron_1.ipcMain.handle('parse-filename', async (_, filename) => {
    return (0, scanner_1.parseMovieFilename)(filename);
});
electron_1.ipcMain.handle('get-file-url', async (_, filePath) => {
    // Return a safe protocol URL for the video player
    return `localflix://${encodeURIComponent(filePath)}`;
});
// App lifecycle
electron_1.app.whenReady().then(() => {
    createWindow();
    electron_1.app.on('activate', () => {
        if (electron_1.BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});
electron_1.app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
        electron_1.app.quit();
    }
});
//# sourceMappingURL=main.js.map