"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLibraryPath = getLibraryPath;
exports.loadLibrary = loadLibrary;
exports.saveLibrary = saveLibrary;
exports.updateMovie = updateMovie;
exports.addFolders = addFolders;
exports.removeFolder = removeFolder;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const electron_1 = require("electron");
const DEFAULT_LIBRARY = {
    folders: [],
    movies: {},
    settings: {
        theme: 'dark',
        autoScan: true,
    },
};
/**
 * Get the path to the library.json file
 */
function getLibraryPath() {
    const userDataPath = electron_1.app.getPath('userData');
    return path_1.default.join(userDataPath, 'library.json');
}
/**
 * Load the library from disk
 */
function loadLibrary() {
    const libraryPath = getLibraryPath();
    try {
        if (fs_1.default.existsSync(libraryPath)) {
            const data = fs_1.default.readFileSync(libraryPath, 'utf-8');
            const library = JSON.parse(data);
            // Merge with defaults to ensure all fields exist
            return {
                ...DEFAULT_LIBRARY,
                ...library,
                settings: {
                    ...DEFAULT_LIBRARY.settings,
                    ...library.settings,
                },
            };
        }
    }
    catch (error) {
        console.error('Error loading library:', error);
    }
    return { ...DEFAULT_LIBRARY };
}
/**
 * Save the library to disk
 */
function saveLibrary(library) {
    const libraryPath = getLibraryPath();
    try {
        // Ensure directory exists
        const dir = path_1.default.dirname(libraryPath);
        if (!fs_1.default.existsSync(dir)) {
            fs_1.default.mkdirSync(dir, { recursive: true });
        }
        fs_1.default.writeFileSync(libraryPath, JSON.stringify(library, null, 2), 'utf-8');
    }
    catch (error) {
        console.error('Error saving library:', error);
        throw error;
    }
}
/**
 * Update a single movie in the library
 */
function updateMovie(moviePath, updates) {
    const library = loadLibrary();
    if (library.movies[moviePath]) {
        library.movies[moviePath] = {
            ...library.movies[moviePath],
            ...updates,
        };
        saveLibrary(library);
    }
    return library;
}
/**
 * Add folders to the library
 */
function addFolders(folders) {
    const library = loadLibrary();
    const uniqueFolders = new Set([...library.folders, ...folders]);
    library.folders = Array.from(uniqueFolders);
    saveLibrary(library);
    return library;
}
/**
 * Remove a folder from the library
 */
function removeFolder(folder) {
    const library = loadLibrary();
    library.folders = library.folders.filter(f => f !== folder);
    // Also remove movies from that folder
    for (const moviePath of Object.keys(library.movies)) {
        if (moviePath.startsWith(folder)) {
            delete library.movies[moviePath];
        }
    }
    saveLibrary(library);
    return library;
}
//# sourceMappingURL=storage.js.map