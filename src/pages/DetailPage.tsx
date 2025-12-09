import { useParams, useNavigate, Link } from 'react-router-dom';
import { useLibraryStore } from '../store/useLibrary';

export function DetailPage() {
    const { path } = useParams<{ path: string }>();
    const navigate = useNavigate();
    const { library, toggleFavorite, toggleWatched } = useLibraryStore();

    const decodedPath = path ? decodeURIComponent(path) : '';
    const movie = library.movies[decodedPath];

    if (!movie) {
        return (
            <div className="empty-state">
                <h2>Movie Not Found</h2>
                <p>This movie may have been removed from your library.</p>
                <Link to="/" className="btn btn-primary">Go Home</Link>
            </div>
        );
    }

    const handlePlay = () => {
        navigate(`/player/${encodeURIComponent(movie.path)}`);
    };

    const formatDuration = (seconds?: number) => {
        if (!seconds) return null;
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
    };

    return (
        <div>
            {/* Backdrop */}
            <div
                className="detail-backdrop"
                style={{
                    backgroundImage: movie.posterPath
                        ? `url(${movie.posterPath})`
                        : undefined,
                    backgroundColor: '#1a1a2e',
                }}
            >
                <div className="detail-content">
                    {/* Poster */}
                    <div className="detail-poster">
                        <img
                            src={movie.posterPath || '/poster-placeholder.svg'}
                            alt={movie.title}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                    </div>

                    {/* Info */}
                    <div className="detail-info">
                        <h1 className="detail-title">{movie.title}</h1>

                        <div className="detail-meta">
                            {movie.year && <span>{movie.year}</span>}
                            {movie.duration && <span>{formatDuration(movie.duration)}</span>}
                            {movie.resolution && <span>{movie.resolution}</span>}
                            {movie.watched && (
                                <span style={{ color: 'var(--accent-secondary)' }}>
                                    ✓ Watched
                                </span>
                            )}
                        </div>

                        {movie.genres && movie.genres.length > 0 && (
                            <div className="detail-genres">
                                {movie.genres.map((genre) => (
                                    <span key={genre}>{genre}</span>
                                ))}
                            </div>
                        )}

                        {movie.description && (
                            <p className="detail-description">{movie.description}</p>
                        )}

                        <div className="detail-actions">
                            <button className="btn btn-primary" onClick={handlePlay}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                                    <path d="M8 5v14l11-7z" />
                                </svg>
                                {movie.lastPosition ? 'Resume' : 'Play'}
                            </button>

                            <button
                                className={`btn ${movie.favorite ? 'btn-accent' : 'btn-secondary'}`}
                                onClick={() => toggleFavorite(movie.path)}
                            >
                                {movie.favorite ? '♥ In My List' : '+ My List'}
                            </button>

                            <button
                                className="btn btn-secondary"
                                onClick={() => toggleWatched(movie.path)}
                            >
                                {movie.watched ? 'Mark Unwatched' : 'Mark Watched'}
                            </button>
                        </div>

                        {movie.lastPosition && movie.lastPosition > 60 && (
                            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginTop: 'var(--spacing-md)' }}>
                                Resume from {formatDuration(movie.lastPosition)}
                            </p>
                        )}

                        <div className="detail-file-info">
                            <h4>File Information</h4>
                            <p><strong>Filename:</strong> {movie.filename}</p>
                            <p><strong>Location:</strong> {movie.path}</p>
                            <p><strong>Added:</strong> {new Date(movie.dateAdded).toLocaleDateString()}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
