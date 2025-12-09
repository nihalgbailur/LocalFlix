import { useState } from 'react';

interface ScannedFile {
    path: string;
    filename: string;
    size: number;
}
import { useLibraryStore } from '../store/useLibrary';

export function SettingsPage() {
    const { library, setLibrary, setScanning, isScanning, addMovies } = useLibraryStore();
    const [message, setMessage] = useState<string | null>(null);

    const handleAddFolder = async () => {
        if (!window.electronAPI) return;

        try {
            const folders = await window.electronAPI.selectFolders();
            if (folders.length === 0) return;

            setScanning(true);
            setMessage('Scanning folders...');

            const scannedFiles = await window.electronAPI.scanFolders(folders);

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

            const updatedLibrary = {
                ...library,
                folders: [...new Set([...library.folders, ...folders])],
            };
            setLibrary(updatedLibrary);
            await window.electronAPI.saveLibrary(updatedLibrary);

            setMessage(`Found ${scannedFiles.length} movies in ${folders.length} folder(s)`);
        } catch (error) {
            setMessage('Error scanning folders');
            console.error(error);
        } finally {
            setScanning(false);
        }
    };

    const handleRemoveFolder = async (folder: string) => {
        const updatedFolders = library.folders.filter(f => f !== folder);

        // Remove movies from that folder
        const updatedMovies = { ...library.movies };
        for (const moviePath of Object.keys(updatedMovies)) {
            if (moviePath.startsWith(folder)) {
                delete updatedMovies[moviePath];
            }
        }

        const updatedLibrary = {
            ...library,
            folders: updatedFolders,
            movies: updatedMovies,
        };

        setLibrary(updatedLibrary);
        await window.electronAPI?.saveLibrary(updatedLibrary);
        setMessage('Folder removed');
    };

    const handleRescan = async () => {
        if (!window.electronAPI || library.folders.length === 0) return;

        setScanning(true);
        setMessage('Rescanning library...');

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
            setMessage(`Scan complete. Found ${scannedFiles.length} movies.`);
        } catch (error) {
            setMessage('Error during rescan');
            console.error(error);
        } finally {
            setScanning(false);
        }
    };

    const handleClearLibrary = async () => {
        if (!confirm('Are you sure you want to clear your entire library? This will remove all movies and folders.')) {
            return;
        }

        const emptyLibrary = {
            folders: [],
            movies: {},
            settings: library.settings,
        };

        setLibrary(emptyLibrary);
        await window.electronAPI?.saveLibrary(emptyLibrary);
        setMessage('Library cleared');
    };

    const totalMovies = Object.keys(library.movies).length;
    const watchedMovies = Object.values(library.movies).filter(m => m.watched).length;
    const favoriteMovies = Object.values(library.movies).filter(m => m.favorite).length;

    return (
        <div className="settings-container">
            <h1 style={{ marginBottom: 'var(--spacing-xl)' }}>Settings</h1>

            {message && (
                <div style={{
                    padding: 'var(--spacing-md)',
                    background: 'var(--bg-card)',
                    borderRadius: 'var(--radius-md)',
                    marginBottom: 'var(--spacing-lg)'
                }}>
                    {message}
                </div>
            )}

            {/* Library Stats */}
            <section className="settings-section">
                <h2>Library Statistics</h2>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 'var(--spacing-md)' }}>
                    <div style={{ background: 'var(--bg-card)', padding: 'var(--spacing-lg)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold' }}>{totalMovies}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Total Movies</div>
                    </div>
                    <div style={{ background: 'var(--bg-card)', padding: 'var(--spacing-lg)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent-secondary)' }}>{watchedMovies}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Watched</div>
                    </div>
                    <div style={{ background: 'var(--bg-card)', padding: 'var(--spacing-lg)', borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
                        <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent-primary)' }}>{favoriteMovies}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>Favorites</div>
                    </div>
                </div>
            </section>

            {/* Library Folders */}
            <section className="settings-section">
                <h2>Library Folders</h2>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 'var(--spacing-md)' }}>
                    Add folders containing your movie files. LocalFlix will scan these folders for video files.
                </p>

                <div style={{ display: 'flex', gap: 'var(--spacing-md)', marginBottom: 'var(--spacing-lg)' }}>
                    <button className="btn btn-primary" onClick={handleAddFolder} disabled={isScanning}>
                        + Add Folder
                    </button>
                    <button className="btn btn-secondary" onClick={handleRescan} disabled={isScanning || library.folders.length === 0}>
                        {isScanning ? 'Scanning...' : 'Rescan All'}
                    </button>
                </div>

                {library.folders.length > 0 ? (
                    <div className="folder-list">
                        {library.folders.map((folder) => (
                            <div key={folder} className="folder-item">
                                <span>{folder}</span>
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => handleRemoveFolder(folder)}
                                    style={{ background: 'rgba(229, 9, 20, 0.2)', color: 'var(--accent-primary)' }}
                                >
                                    Remove
                                </button>
                            </div>
                        ))}
                    </div>
                ) : (
                    <p style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>
                        No folders added yet. Click "Add Folder" to get started.
                    </p>
                )}
            </section>

            {/* Danger Zone */}
            <section className="settings-section">
                <h2 style={{ color: 'var(--accent-primary)' }}>Danger Zone</h2>
                <div className="settings-item">
                    <div className="settings-item-info">
                        <h4>Clear Library</h4>
                        <p>Remove all movies and folders from your library. This cannot be undone.</p>
                    </div>
                    <button
                        className="btn"
                        style={{ background: 'var(--accent-primary)', color: 'white' }}
                        onClick={handleClearLibrary}
                    >
                        Clear Library
                    </button>
                </div>
            </section>

            {/* About */}
            <section className="settings-section">
                <h2>About LocalFlix</h2>
                <p style={{ color: 'var(--text-secondary)' }}>
                    A Netflix-style desktop application for browsing and playing your local movie files.
                </p>
                <p style={{ color: 'var(--text-muted)', marginTop: 'var(--spacing-sm)' }}>
                    Version 1.0.0
                </p>
            </section>
        </div>
    );
}
