export interface ScannedFile {
    path: string;
    filename: string;
    size: number;
}
/**
 * Recursively scan folders for video files
 */
export declare function scanFolders(folders: string[]): Promise<ScannedFile[]>;
/**
 * Parse movie title and year from filename
 * Examples:
 * - "Inception.2010.1080p.BluRay.mkv" -> { title: "Inception", year: 2010 }
 * - "The Dark Knight (2008).mp4" -> { title: "The Dark Knight", year: 2008 }
 * - "Avatar.mkv" -> { title: "Avatar", year: undefined }
 */
export declare function parseMovieFilename(filename: string): {
    title: string;
    year?: number;
};
//# sourceMappingURL=scanner.d.ts.map