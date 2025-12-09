"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.scanFolders = scanFolders;
exports.parseMovieFilename = parseMovieFilename;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const VIDEO_EXTENSIONS = ['.mp4', '.mkv', '.avi', '.mov', '.wmv', '.flv', '.webm', '.m4v'];
/**
 * Recursively scan folders for video files
 */
async function scanFolders(folders) {
    const files = [];
    for (const folder of folders) {
        await scanDirectory(folder, files);
    }
    return files;
}
async function scanDirectory(dir, files) {
    try {
        const entries = fs_1.default.readdirSync(dir, { withFileTypes: true });
        for (const entry of entries) {
            const fullPath = path_1.default.join(dir, entry.name);
            if (entry.isDirectory()) {
                // Skip hidden directories
                if (!entry.name.startsWith('.')) {
                    await scanDirectory(fullPath, files);
                }
            }
            else if (entry.isFile()) {
                const ext = path_1.default.extname(entry.name).toLowerCase();
                if (VIDEO_EXTENSIONS.includes(ext)) {
                    const stats = fs_1.default.statSync(fullPath);
                    files.push({
                        path: fullPath,
                        filename: entry.name,
                        size: stats.size,
                    });
                }
            }
        }
    }
    catch (error) {
        console.error(`Error scanning directory ${dir}:`, error);
    }
}
/**
 * Parse movie title and year from filename
 * Examples:
 * - "Inception.2010.1080p.BluRay.mkv" -> { title: "Inception", year: 2010 }
 * - "The Dark Knight (2008).mp4" -> { title: "The Dark Knight", year: 2008 }
 * - "Avatar.mkv" -> { title: "Avatar", year: undefined }
 */
function parseMovieFilename(filename) {
    // Remove extension
    const nameWithoutExt = filename.replace(/\.[^/.]+$/, '');
    // Common patterns to remove
    const patternsToRemove = [
        /\b(1080p|720p|480p|2160p|4k)\b/gi,
        /\b(BluRay|BRRip|DVDRip|WEBRip|HDRip|HDTV|WEB-DL)\b/gi,
        /\b(x264|x265|HEVC|H\.?264|H\.?265)\b/gi,
        /\b(AAC|AC3|DTS|FLAC|MP3)\b/gi,
        /\b(YIFY|YTS|RARBG|Ganool|PSA)\b/gi,
        /\[.*?\]/g, // Remove anything in brackets
        /\((?!\d{4}\))/g, // Remove opening parens not followed by 4 digits
    ];
    let cleaned = nameWithoutExt;
    // Try to extract year in parentheses first: "Movie Name (2020)"
    const yearInParens = cleaned.match(/\((\d{4})\)/);
    let year;
    if (yearInParens) {
        year = parseInt(yearInParens[1], 10);
        cleaned = cleaned.replace(/\(\d{4}\)/, '');
    }
    else {
        // Try to find year in the format: "Movie.Name.2020.1080p"
        const yearMatch = cleaned.match(/[.\s](\d{4})[.\s]/);
        if (yearMatch) {
            const potentialYear = parseInt(yearMatch[1], 10);
            // Only accept years between 1900 and current year + 1
            if (potentialYear >= 1900 && potentialYear <= new Date().getFullYear() + 1) {
                year = potentialYear;
                // Remove year and everything after it
                cleaned = cleaned.substring(0, cleaned.indexOf(yearMatch[0]));
            }
        }
    }
    // Apply cleanup patterns
    for (const pattern of patternsToRemove) {
        cleaned = cleaned.replace(pattern, '');
    }
    // Replace dots and underscores with spaces
    cleaned = cleaned.replace(/[._]/g, ' ');
    // Clean up multiple spaces and trim
    cleaned = cleaned.replace(/\s+/g, ' ').trim();
    // Capitalize first letter of each word
    const title = cleaned
        .split(' ')
        .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
        .join(' ');
    return { title: title || filename, year };
}
//# sourceMappingURL=scanner.js.map