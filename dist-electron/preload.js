"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
electron_1.contextBridge.exposeInMainWorld('electronAPI', {
    // Folder selection
    selectFolders: () => electron_1.ipcRenderer.invoke('select-folders'),
    // Library management
    getLibrary: () => electron_1.ipcRenderer.invoke('get-library'),
    saveLibrary: (library) => electron_1.ipcRenderer.invoke('save-library', library),
    // Scanning
    scanFolders: (folders) => electron_1.ipcRenderer.invoke('scan-folders', folders),
    parseFilename: (filename) => electron_1.ipcRenderer.invoke('parse-filename', filename),
    // File access
    getFileUrl: (filePath) => electron_1.ipcRenderer.invoke('get-file-url', filePath),
});
//# sourceMappingURL=preload.js.map