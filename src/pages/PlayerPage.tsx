import { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useLibraryStore } from '../store/useLibrary';

export function PlayerPage() {
    const { path } = useParams<{ path: string }>();
    const navigate = useNavigate();
    const { library, updateLastPosition, toggleWatched } = useLibraryStore();
    const videoRef = useRef<HTMLVideoElement>(null);
    const [showResumeModal, setShowResumeModal] = useState(false);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const decodedPath = path ? decodeURIComponent(path) : '';
    const movie = library.movies[decodedPath];

    useEffect(() => {
        async function loadVideo() {
            if (!movie) return;

            try {
                // For Electron, we use the file:// protocol
                // Note: This works because we set webSecurity appropriately
                const url = `file://${movie.path}`;
                setVideoUrl(url);

                // Check if we should show resume modal
                if (movie.lastPosition && movie.lastPosition > 60) {
                    setShowResumeModal(true);
                }
            } catch (err) {
                console.error('Error loading video:', err);
                setError('Failed to load video file');
            }
        }
        loadVideo();
    }, [movie]);

    useEffect(() => {
        const video = videoRef.current;
        if (!video || !movie) return;

        // Save position periodically
        const saveInterval = setInterval(() => {
            if (video.currentTime > 0) {
                updateLastPosition(movie.path, Math.floor(video.currentTime));
            }
        }, 10000); // Save every 10 seconds

        // Mark as watched when video ends or is near end
        const handleEnded = () => {
            if (!movie.watched) {
                toggleWatched(movie.path);
            }
            updateLastPosition(movie.path, 0); // Reset position
        };

        const handleTimeUpdate = () => {
            // Mark as watched if we're 90% through
            if (video.duration && video.currentTime / video.duration > 0.9) {
                if (!movie.watched) {
                    toggleWatched(movie.path);
                }
            }
        };

        video.addEventListener('ended', handleEnded);
        video.addEventListener('timeupdate', handleTimeUpdate);

        return () => {
            clearInterval(saveInterval);
            video.removeEventListener('ended', handleEnded);
            video.removeEventListener('timeupdate', handleTimeUpdate);

            // Save position on unmount
            if (video.currentTime > 0) {
                updateLastPosition(movie.path, Math.floor(video.currentTime));
            }
        };
    }, [movie, updateLastPosition, toggleWatched]);

    const handleResume = () => {
        if (videoRef.current && movie?.lastPosition) {
            videoRef.current.currentTime = movie.lastPosition;
        }
        setShowResumeModal(false);
        videoRef.current?.play();
    };

    const handleStartOver = () => {
        if (videoRef.current) {
            videoRef.current.currentTime = 0;
        }
        setShowResumeModal(false);
        videoRef.current?.play();
    };

    const handleBack = () => {
        // Save position before leaving
        if (videoRef.current && videoRef.current.currentTime > 0 && movie) {
            updateLastPosition(movie.path, Math.floor(videoRef.current.currentTime));
        }
        navigate(-1);
    };

    const formatTime = (seconds: number) => {
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const secs = Math.floor(seconds % 60);
        if (hours > 0) {
            return `${hours}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
        }
        return `${minutes}:${secs.toString().padStart(2, '0')}`;
    };

    if (!movie) {
        return (
            <div className="player-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <h2>Movie Not Found</h2>
                    <button className="btn btn-primary" onClick={() => navigate('/')}>
                        Go Home
                    </button>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="player-container" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div style={{ textAlign: 'center' }}>
                    <h2>Error Loading Video</h2>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '20px' }}>{error}</p>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '20px' }}>
                        File: {movie.path}
                    </p>
                    <button className="btn btn-primary" onClick={() => navigate(-1)}>
                        Go Back
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="player-container">
            <button className="player-back-btn" onClick={handleBack}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
                Back
            </button>

            {videoUrl && (
                <video
                    ref={videoRef}
                    style={{ width: '100%', height: '100%', backgroundColor: '#000' }}
                    controls
                    autoPlay={!showResumeModal}
                >
                    <source src={videoUrl} />
                    Your browser does not support the video tag.
                </video>
            )}

            {/* Resume Modal */}
            {showResumeModal && movie.lastPosition && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Resume Playback?</h3>
                        <p>
                            You stopped at {formatTime(movie.lastPosition)}. Would you like to continue from where you left off?
                        </p>
                        <div className="modal-actions">
                            <button className="btn btn-secondary" onClick={handleStartOver}>
                                Start Over
                            </button>
                            <button className="btn btn-primary" onClick={handleResume}>
                                Resume
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
