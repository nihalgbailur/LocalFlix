import fs from 'fs';
import path from 'path';
import { app } from 'electron';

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

export interface AppSettings {
    theme: 'dark' | 'light' | 'system';
    autoScan: boolean;
    defaultSubtitleLanguage?: string;
}

export interface Library {
    folders: string[];
    movies: Record<string, MovieData>;
    settings: AppSettings;
}

const DEFAULT_LIBRARY: Library = {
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
export function getLibraryPath(): string {
    const userDataPath = app.getPath('userData');
    return path.join(userDataPath, 'library.json');
}

/**
 * Load the library from disk
 */
export function loadLibrary(): Library {
    const libraryPath = getLibraryPath();

    try {
        if (fs.existsSync(libraryPath)) {
            const data = fs.readFileSync(libraryPath, 'utf-8');
            const library = JSON.parse(data) as Library;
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
    } catch (error) {
        console.error('Error loading library:', error);
    }

    return { ...DEFAULT_LIBRARY };
}

/**
 * Save the library to disk
 */
export function saveLibrary(library: Library): void {
    const libraryPath = getLibraryPath();

    try {
        // Ensure directory exists
        const dir = path.dirname(libraryPath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }

        fs.writeFileSync(libraryPath, JSON.stringify(library, null, 2), 'utf-8');
    } catch (error) {
        console.error('Error saving library:', error);
        throw error;
    }
}

/**
 * Update a single movie in the library
 */
export function updateMovie(moviePath: string, updates: Partial<MovieData>): Library {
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
export function addFolders(folders: string[]): Library {
    const library = loadLibrary();

    const uniqueFolders = new Set([...library.folders, ...folders]);
    library.folders = Array.from(uniqueFolders);

    saveLibrary(library);
    return library;
}

/**
 * Remove a folder from the library
 */
export function removeFolder(folder: string): Library {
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
