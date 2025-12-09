/// <reference types="vite/client" />

interface ElectronAPI {
    selectFolders: () => Promise<string[]>;
    getLibrary: () => Promise<import('./store/useLibrary').Library>;
    saveLibrary: (library: import('./store/useLibrary').Library) => Promise<boolean>;
    scanFolders: (folders: string[]) => Promise<Array<{ path: string; filename: string; size: number }>>;
    parseFilename: (filename: string) => Promise<{ title: string; year?: number }>;
    getFileUrl: (filePath: string) => Promise<string>;
}

declare global {
    interface Window {
        electronAPI: ElectronAPI;
    }
}

export { };
