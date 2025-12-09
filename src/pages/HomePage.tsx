import { useEffect } from 'react';

interface ScannedFile {
    path: string;
    filename: string;
    size: number;
}
import { useNavigate } from 'react-router-dom';
import { useLibraryStore, useFilteredMovies } from '../store/useLibrary';
import { MovieCard } from '../components/MovieCard';

interface HomePageProps {
    showFavoritesOnly?: boolean;
}

export function HomePage({ showFavoritesOnly = false }: HomePageProps) {
    const navigate = useNavigate();
    const { library, isLoading, isScanning, setScanning, setFilter, addMovies, filters } = useLibraryStore();
    const movies = useFilteredMovies();

    // Apply favorites filter if on favorites page
    useEffect(() => {
        setFilter('showFavorites', showFavoritesOnly ? true : null);
    }, [showFavoritesOnly, setFilter]);

    const handleAddFolders = async () => {
        if (!window.electronAPI) return;

        try {
            const folders = await window.electronAPI.selectFolders();
            if (folders.length === 0) return;

            setScanning(true);

            // Scan the selected folders
            const scannedFiles = await window.electronAPI.scanFolders(folders);

            // Parse filenames and create movie entries
            const newMovies = await Promise.all(
                scannedFiles.map(async (file: ScannedFile) => {
                    const parsed = await window.electronAPI.parseFilename(file.filename);
                    return {
                        path: file.path,
                        filename: file.filename,
                        title: parsed.title,
                        year: parsed.year,
                        favorite: false,
                        watched: false,
                        dateAdded: new Date().toISOString(),
                    };
                })
            );

            // Add movies to library
            addMovies(newMovies);

            // Update library with new folders
            const updatedLibrary = {
                ...library,
                folders: [...new Set([...library.folders, ...folders])],
            };
            await window.electronAPI.saveLibrary(updatedLibrary);

        } catch (error) {
            console.error('Error scanning folders:', error);
        } finally {
            setScanning(false);
        }
    };

    const handleRescan = async () => {
        if (!window.electronAPI || library.folders.length === 0) return;

        setScanning(true);
        try {
            const scannedFiles = await window.electronAPI.scanFolders(library.folders);

            const newMovies = await Promise.all(
                scannedFiles.map(async (file: ScannedFile) => {
                    const parsed = await window.electronAPI.parseFilename(file.filename);
                    return {
                        path: file.path,
                        filename: file.filename,
                        title: parsed.title,
                        year: parsed.year,
                        favorite: false,
                        watched: false,
                        dateAdded: new Date().toISOString(),
                    };
                })
            );

            addMovies(newMovies);
        } catch (error) {
            console.error('Error rescanning:', error);
        } finally {
            setScanning(false);
        }
    };

    if (isLoading) {
        return (
            <div className="loading">
                <div className="loading-spinner" />
            </div>
        );
    }

    const movieList = Object.values(movies);

    if (movieList.length === 0 && library.folders.length === 0) {
        return (
            <div className="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M2 8h20" />
                    <circle cx="8" cy="12" r="1" fill="currentColor" />
                    <path d="M12 12h6" />
                </svg>
                <h2>Welcome to LocalFlix</h2>
                <p>
                    Add your movie folders to get started. We'll scan them and build your personal Netflix-style library.
                </p>
                <button className="btn btn-primary" onClick={handleAddFolders}>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
                        <path d="M12 11v6M9 14h6" />
                    </svg>
                    Add Movie Folders
                </button>
            </div>
        );
    }

    if (movieList.length === 0 && showFavoritesOnly) {
        return (
            <div className="empty-state">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1">
                    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                </svg>
                <h2>Your List is Empty</h2>
                <p>
                    Browse your library and add movies to your list by clicking the heart icon.
                </p>
                <button className="btn btn-primary" onClick={() => navigate('/')}>
                    Browse Library
                </button>
            </div>
        );
    }

    return (
        <div>
            {/* Filter Bar */}
            <div className="filter-bar">
                <div className="filter-group">
                    <span className="filter-label">Sort by:</span>
                    <select className="filter-select">
                        <option value="title">A-Z</option>
                        <option value="year">Year</option>
                        <option value="recent">Recently Added</option>
                    </select>
                </div>

                <div className="filter-group">
                    <span className="filter-label">Status:</span>
                    <select
                        className="filter-select"
                        value={filters.showWatched === null ? '' : filters.showWatched.toString()}
                        onChange={(e) => {
                            const value = e.target.value;
                            setFilter('showWatched', value === '' ? null : value === 'true');
                        }}
                    >
                        <option value="">All</option>
                        <option value="false">Unwatched</option>
                        <option value="true">Watched</option>
                    </select>
                </div>

                <div style={{ marginLeft: 'auto', display: 'flex', gap: '8px' }}>
                    <button className="btn btn-secondary" onClick={handleRescan} disabled={isScanning}>
                        {isScanning ? 'Scanning...' : 'Rescan'}
                    </button>
                    <button className="btn btn-secondary" onClick={handleAddFolders} disabled={isScanning}>
                        + Add Folder
                    </button>
                </div>
            </div>

            {/* Movie Grid */}
            <div className="movie-grid">
                {movieList.map((movie) => (
                    <MovieCard key={movie.path} movie={movie} />
                ))}
            </div>
        </div>
    );
}
