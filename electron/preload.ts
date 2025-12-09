import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// the ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
    // Folder selection
    selectFolders: () => ipcRenderer.invoke('select-folders'),

    // Library management
    getLibrary: () => ipcRenderer.invoke('get-library'),
    saveLibrary: (library: unknown) => ipcRenderer.invoke('save-library', library),

    // Scanning
    scanFolders: (folders: string[]) => ipcRenderer.invoke('scan-folders', folders),
    parseFilename: (filename: string) => ipcRenderer.invoke('parse-filename', filename),

    // File access
    getFileUrl: (filePath: string) => ipcRenderer.invoke('get-file-url', filePath),
});

// Type definitions for the exposed API
export interface ElectronAPI {
    selectFolders: () => Promise<string[]>;
    getLibrary: () => Promise<Library>;
    saveLibrary: (library: Library) => Promise<boolean>;
    scanFolders: (folders: string[]) => Promise<ScannedFile[]>;
    parseFilename: (filename: string) => Promise<{ title: string; year?: number }>;
    getFileUrl: (filePath: string) => Promise<string>;
}

export interface Library {
    folders: string[];
    movies: Record<string, MovieData>;
    settings: AppSettings;
}

export interface MovieData {
    path: string;
    filename: string;
    title: string;
    year?: number;
    duration?: number;
    resolution?: string;
    genres?: string[];
    description?: string;
    posterPath?: string;
    favorite: boolean;
    watched: boolean;
    lastPosition?: number;
    dateAdded: string;
}

export interface ScannedFile {
    path: string;
    filename: string;
    size: number;
}

export interface AppSettings {
    theme: 'dark' | 'light' | 'system';
    autoScan: boolean;
    defaultSubtitleLanguage?: string;
}

declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }
}
