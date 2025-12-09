import { useEffect, useState } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { useLibraryStore } from './store/useLibrary';
import { HomePage } from './pages/HomePage';
import { DetailPage } from './pages/DetailPage';
import { PlayerPage } from './pages/PlayerPage';
import { SettingsPage } from './pages/SettingsPage';
import './index.css';

function Header() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const { searchQuery, setSearchQuery } = useLibraryStore();
  const [searchActive, setSearchActive] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Hide header on player page
  if (location.pathname.includes('/player/')) {
    return null;
  }

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <Link to="/" className="header-logo">LOCALFLIX</Link>

      <nav className="header-nav">
        <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
          Home
        </Link>
        <Link to="/favorites" className={location.pathname === '/favorites' ? 'active' : ''}>
          My List
        </Link>
        <Link to="/settings" className={location.pathname === '/settings' ? 'active' : ''}>
          Settings
        </Link>
      </nav>

      <div className="search-container">
        <svg
          className="search-icon"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          onClick={() => setSearchActive(!searchActive)}
        >
          <circle cx="11" cy="11" r="8" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          type="text"
          className={`search-input ${searchActive ? 'active' : ''}`}
          placeholder="Search titles..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onBlur={() => !searchQuery && setSearchActive(false)}
        />
      </div>
    </header>
  );
}

function App() {
  const { setLibrary, setLoading } = useLibraryStore();

  useEffect(() => {
    // Load library on app start
    async function loadLibrary() {
      try {
        if (window.electronAPI) {
          const library = await window.electronAPI.getLibrary();
          setLibrary(library);
        }
      } catch (error) {
        console.error('Failed to load library:', error);
      } finally {
        setLoading(false);
      }
    }
    loadLibrary();
  }, [setLibrary, setLoading]);

  return (
    <Router>
      <Header />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/favorites" element={<HomePage showFavoritesOnly />} />
          <Route path="/movie/:path" element={<DetailPage />} />
          <Route path="/player/:path" element={<PlayerPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
      </main>
    </Router>
  );
}

export default App;
