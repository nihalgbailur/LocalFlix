import { create } from 'zustand';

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

interface LibraryState {
    library: Library;
    isLoading: boolean;
    isScanning: boolean;
    searchQuery: string;
    filters: {
        genre: string;
        yearRange: { min?: number; max?: number };
        showWatched: boolean | null;
        showFavorites: boolean | null;
    };

    // Actions
    setLibrary: (library: Library) => void;
    setLoading: (loading: boolean) => void;
    setScanning: (scanning: boolean) => void;
    setSearchQuery: (query: string) => void;
    setFilter: (key: string, value: unknown) => void;
    updateMovie: (path: string, updates: Partial<MovieData>) => void;
    addMovies: (movies: MovieData[]) => void;
    toggleFavorite: (path: string) => void;
    toggleWatched: (path: string) => void;
    updateLastPosition: (path: string, position: number) => void;
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
    library: {
        folders: [],
        movies: {},
        settings: {
            theme: 'dark',
            autoScan: true,
        },
    },
    isLoading: true,
    isScanning: false,
    searchQuery: '',
    filters: {
        genre: '',
        yearRange: {},
        showWatched: null,
        showFavorites: null,
    },

    setLibrary: (library) => set({ library }),

    setLoading: (isLoading) => set({ isLoading }),

    setScanning: (isScanning) => set({ isScanning }),

    setSearchQuery: (searchQuery) => set({ searchQuery }),

    setFilter: (key, value) => set((state) => ({
        filters: { ...state.filters, [key]: value },
    })),

    updateMovie: (path, updates) => {
        const { library } = get();
        if (library.movies[path]) {
            const updatedLibrary = {
                ...library,
                movies: {
                    ...library.movies,
                    [path]: { ...library.movies[path], ...updates },
                },
            };
            set({ library: updatedLibrary });
            // Persist to disk
            window.electronAPI?.saveLibrary(updatedLibrary);
        }
    },

    addMovies: (movies) => {
        const { library } = get();
        const newMovies = { ...library.movies };
        for (const movie of movies) {
            if (!newMovies[movie.path]) {
                newMovies[movie.path] = movie;
            }
        }
        const updatedLibrary = { ...library, movies: newMovies };
        set({ library: updatedLibrary });
        window.electronAPI?.saveLibrary(updatedLibrary);
    },

    toggleFavorite: (path) => {
        const { library, updateMovie } = get();
        const movie = library.movies[path];
        if (movie) {
            updateMovie(path, { favorite: !movie.favorite });
        }
    },

    toggleWatched: (path) => {
        const { library, updateMovie } = get();
        const movie = library.movies[path];
        if (movie) {
            updateMovie(path, { watched: !movie.watched });
        }
    },

    updateLastPosition: (path, position) => {
        const { updateMovie } = get();
        updateMovie(path, { lastPosition: position });
    },
}));

// Selector for filtered movies
export const useFilteredMovies = () => {
    const { library, searchQuery, filters } = useLibraryStore();

    return Object.values(library.movies).filter((movie) => {
        // Search filter
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            if (!movie.title.toLowerCase().includes(query)) {
                return false;
            }
        }

        // Genre filter
        if (filters.genre && movie.genres) {
            if (!movie.genres.includes(filters.genre)) {
                return false;
            }
        }

        // Year range filter
        if (filters.yearRange.min && movie.year && movie.year < filters.yearRange.min) {
            return false;
        }
        if (filters.yearRange.max && movie.year && movie.year > filters.yearRange.max) {
            return false;
        }

        // Watched filter
        if (filters.showWatched !== null && movie.watched !== filters.showWatched) {
            return false;
        }

        // Favorites filter
        if (filters.showFavorites === true && !movie.favorite) {
            return false;
        }

        return true;
    }).sort((a, b) => a.title.localeCompare(b.title));
};
