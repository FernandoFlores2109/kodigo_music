import { useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar/Navbar';
import Home from './components/Home/Home';
import Playlist from './components/Playlist/Playlist';
import Formulario from './components/Formulario/Formulario';
import INITIAL_SONGS from './data/songs';

const LIBRARY_STORAGE_KEY = 'kodigo_music_library';

function getInitialLibraryIds() {
  try {
    const saved = localStorage.getItem(LIBRARY_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch {
    // Si localStorage no está disponible, se usa la lista por defecto
  }
  return [1, 3];
}

function App() {
  const [songs, setSongs] = useState([]);
  const [libraryIds, setLibraryIds] = useState(getInitialLibraryIds);
  const [currentSongId, setCurrentSongId] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [registeredUser, setRegisteredUser] = useState(null);

  useEffect(() => {
    setSongs(INITIAL_SONGS);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(libraryIds));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [libraryIds]);

  const currentSong = songs.find((song) => song.id === currentSongId) || null;

  useEffect(() => {
    if (currentSong && isPlaying) {
      document.title = `▶ ${currentSong.title} - ${currentSong.artist} | Kodigo Music`;
    } else {
      document.title = 'Kodigo Music';
    }
  }, [currentSong, isPlaying]);

  const handleTogglePlay = (songId) => {
    if (currentSongId === songId) {
      setIsPlaying((prev) => !prev);
      return;
    }
    setCurrentSongId(songId);
    setIsPlaying(true);
  };

  const handleToggleLibrary = (songId) => {
    setLibraryIds((prev) =>
      prev.includes(songId)
        ? prev.filter((id) => id !== songId)
        : [...prev, songId]
    );
  };

  const librarySongs = songs.filter((song) => libraryIds.includes(song.id));

  return (
    <BrowserRouter>
      <div className="App">
        <Navbar registeredUser={registeredUser} />
        <main className="App-main">
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  songs={songs}
                  libraryIds={libraryIds}
                  currentSongId={currentSongId}
                  isPlaying={isPlaying}
                  onTogglePlay={handleTogglePlay}
                  onToggleLibrary={handleToggleLibrary}
                />
              }
            />
            <Route
              path="/biblioteca"
              element={
                <Playlist
                  songs={librarySongs}
                  currentSongId={currentSongId}
                  isPlaying={isPlaying}
                  onTogglePlay={handleTogglePlay}
                  onRemoveFromLibrary={handleToggleLibrary}
                />
              }
            />
            <Route
              path="/formulario"
              element={
                <Formulario
                  registeredUser={registeredUser}
                  onRegister={setRegisteredUser}
                  onLogout={() => setRegisteredUser(null)}
                />
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>

        {currentSong && (
          <footer className="player-bar" aria-label="Reproductor actual">
            <div className="player-bar__info">
              <span
                className="player-bar__cover"
                style={{ backgroundColor: currentSong.accent }}
                aria-hidden="true"
              >
                ♪
              </span>
              <div>
                <p className="player-bar__title">{currentSong.title}</p>
                <p className="player-bar__artist">{currentSong.artist}</p>
              </div>
            </div>
            <div className="player-bar__controls">
              <span className="player-bar__status">
                {isPlaying ? 'Reproduciendo' : 'En pausa'}
              </span>
              <button
                type="button"
                className="player-bar__button"
                onClick={() => setIsPlaying((prev) => !prev)}
              >
                {isPlaying ? 'Pausar' : 'Reproducir'}
              </button>
            </div>
          </footer>
        )}
      </div>
    </BrowserRouter>
  );
}

export default App;
