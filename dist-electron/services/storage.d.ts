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
/**
 * Get the path to the library.json file
 */
export declare function getLibraryPath(): string;
/**
 * Load the library from disk
 */
export declare function loadLibrary(): Library;
/**
 * Save the library to disk
 */
export declare function saveLibrary(library: Library): void;
/**
 * Update a single movie in the library
 */
export declare function updateMovie(moviePath: string, updates: Partial<MovieData>): Library;
/**
 * Add folders to the library
 */
export declare function addFolders(folders: string[]): Library;
/**
 * Remove a folder from the library
 */
export declare function removeFolder(folder: string): Library;
//# sourceMappingURL=storage.d.ts.map