import { useNavigate } from 'react-router-dom';
import type { MovieData } from '../store/useLibrary';
import { useLibraryStore } from '../store/useLibrary';

interface MovieCardProps {
    movie: MovieData;
}

export function MovieCard({ movie }: MovieCardProps) {
    const navigate = useNavigate();
    const { toggleFavorite, toggleWatched } = useLibraryStore();

    const handleClick = () => {
        navigate(`/movie/${encodeURIComponent(movie.path)}`);
    };

    const handlePlay = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigate(`/player/${encodeURIComponent(movie.path)}`);
    };

    const handleFavorite = (e: React.MouseEvent) => {
        e.stopPropagation();
        toggleFavorite(movie.path);
    };

    const handleWatched = (e: React.MouseEvent) => {
        e.stopPropagation();
        toggleWatched(movie.path);
    };

    return (
        <div className="movie-card" onClick={handleClick}>
            <img
                className="movie-card-poster"
                src={movie.posterPath || '/poster-placeholder.svg'}
                alt={movie.title}
                loading="lazy"
            />

            {movie.watched && (
                <span className="movie-card-badge watched">Watched</span>
            )}

            {movie.favorite && !movie.watched && (
                <span className="movie-card-badge favorite">★</span>
            )}

            <div className="movie-card-overlay">
                <div className="movie-card-title">{movie.title}</div>
                <div className="movie-card-meta">
                    {movie.year && <span>{movie.year}</span>}
                    {movie.resolution && <span> • {movie.resolution}</span>}
                </div>
                <div className="movie-card-actions">
                    <button className="btn-icon" onClick={handlePlay} title="Play">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                    </button>
                    <button
                        className="btn-icon"
                        onClick={handleFavorite}
                        title={movie.favorite ? 'Remove from My List' : 'Add to My List'}
                        style={{ color: movie.favorite ? '#e50914' : 'inherit' }}
                    >
                        {movie.favorite ? (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                        ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
                            </svg>
                        )}
                    </button>
                    <button
                        className="btn-icon"
                        onClick={handleWatched}
                        title={movie.watched ? 'Mark as Unwatched' : 'Mark as Watched'}
                        style={{ color: movie.watched ? '#46d369' : 'inherit' }}
                    >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M20 6L9 17l-5-5" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
