import { useCallback, useEffect, useRef, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import Navbar from './components/Navbar/Navbar';
import Home from './components/Home/Home';
import Playlist from './components/Playlist/Playlist';
import Formulario from './components/Formulario/Formulario';
import INITIAL_SONGS from './data/songs';
import { DEFAULT_SEARCH_TERM, searchItunesSongs } from './services/musicApi';
import { formatTime, getSongAudioUrl } from './utils/audioEngine';

const LIBRARY_STORAGE_KEY = 'kodigo_music_library_songs';

function getInitialLibrarySongs() {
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
  return INITIAL_SONGS.slice(0, 2);
}

function parseDurationLabel(label) {
  if (!label || !label.includes(':')) {
    return 0;
  }
  const [mins, secs] = label.split(':').map(Number);
  return (mins || 0) * 60 + (secs || 0);
}

function App() {
  const [songs, setSongs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [librarySongs, setLibrarySongs] = useState(getInitialLibrarySongs);
  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.8);
  const [registeredUser, setRegisteredUser] = useState(null);

  const audioRef = useRef(null);

  const loadSongs = useCallback(async (query, signal) => {
    setIsLoading(true);
    setApiError('');

    try {
      const results = await searchItunesSongs(query || DEFAULT_SEARCH_TERM, {
        signal,
      });
      if (!signal?.aborted) {
        setSongs(results);
      }
    } catch (err) {
      if (err.name === 'AbortError') {
        return;
      }
      setApiError(
        'No se pudo conectar con iTunes Search. Mostrando catálogo local de respaldo.'
      );
      const q = query.trim().toLowerCase();
      const fallback = q
        ? INITIAL_SONGS.filter(
            (song) =>
              song.title.toLowerCase().includes(q) ||
              song.artist.toLowerCase().includes(q) ||
              song.album.toLowerCase().includes(q)
          )
        : INITIAL_SONGS;
      setSongs(fallback);
    } finally {
      if (!signal?.aborted) {
        setIsLoading(false);
      }
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const delay = searchQuery.trim() ? 350 : 0;

    const timer = setTimeout(() => {
      loadSongs(searchQuery, controller.signal);
    }, delay);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, loadSongs]);

  useEffect(() => {
    try {
      localStorage.setItem(LIBRARY_STORAGE_KEY, JSON.stringify(librarySongs));
    } catch {
      // Ignorar errores de almacenamiento
    }
  }, [librarySongs]);

  useEffect(() => {
    if (currentSong && isPlaying) {
      document.title = `▶ ${currentSong.title} - ${currentSong.artist} | Kodigo Music`;
    } else {
      document.title = 'Kodigo Music';
    }
  }, [currentSong, isPlaying]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }
  }, [volume]);

  const playSongObject = (song) => {
    if (!song) {
      return;
    }

    const audio = audioRef.current;
    const audioUrl = getSongAudioUrl(song);

    setCurrentSong(song);
    setCurrentTime(0);
    setDuration(parseDurationLabel(song.duration));
    setIsPlaying(true);

    if (audio && audioUrl) {
      if (audio.src !== audioUrl) {
        audio.src = audioUrl;
      }
      audio.currentTime = 0;
      audio.volume = volume;
      if (typeof audio.play === 'function') {
        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      }
    }
  };

  const handleTogglePlay = (song) => {
    if (!song) {
      return;
    }

    if (currentSong && currentSong.id === song.id) {
      const nextPlaying = !isPlaying;
      setIsPlaying(nextPlaying);

      const audio = audioRef.current;
      if (audio) {
        if (nextPlaying) {
          if (!audio.src) {
            const audioUrl = getSongAudioUrl(song);
            if (audioUrl) {
              audio.src = audioUrl;
            }
          }
          if (typeof audio.play === 'function') {
            const playPromise = audio.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {});
            }
          }
        } else if (typeof audio.pause === 'function') {
          audio.pause();
        }
      }
      return;
    }

    playSongObject(song);
  };

  const handleStepSong = (direction) => {
    const activeList = songs.length > 0 ? songs : librarySongs;
    if (activeList.length === 0) {
      return;
    }
    const currentIndex = activeList.findIndex(
      (song) => currentSong && song.id === currentSong.id
    );
    const nextIndex =
      currentIndex === -1
        ? 0
        : (currentIndex + direction + activeList.length) % activeList.length;
    playSongObject(activeList[nextIndex]);
  };

  const handleSeek = (e) => {
    const nextTime = Number(e.target.value);
    setCurrentTime(nextTime);
    if (audioRef.current && Number.isFinite(audioRef.current.duration)) {
      audioRef.current.currentTime = nextTime;
    }
  };

  const handleToggleLibrary = (song) => {
    if (!song) {
      return;
    }
    setLibrarySongs((prev) => {
      const exists = prev.some((item) => item.id === song.id);
      return exists
        ? prev.filter((item) => item.id !== song.id)
        : [...prev, song];
    });
  };

  const libraryIds = librarySongs.map((song) => song.id);
  const effectiveDuration =
    duration || (currentSong ? parseDurationLabel(currentSong.duration) : 0);
  const progressPercent =
    effectiveDuration > 0
      ? Math.min(100, (currentTime / effectiveDuration) * 100)
      : 0;

  return (
    <HashRouter>
      <div className="App">
        <Navbar registeredUser={registeredUser} />
        <main className="App-main">
          <Routes>
            <Route
              path="/"
              element={
                <Home
                  songs={songs}
                  isLoading={isLoading}
                  apiError={apiError}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  libraryIds={libraryIds}
                  currentSongId={currentSong?.id ?? null}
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
                  currentSongId={currentSong?.id ?? null}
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

        <audio
          ref={audioRef}
          onLoadedMetadata={(e) => {
            if (Number.isFinite(e.currentTarget.duration)) {
              setDuration(e.currentTarget.duration);
            }
          }}
          onTimeUpdate={(e) => {
            setCurrentTime(e.currentTarget.currentTime);
          }}
          onEnded={() => handleStepSong(1)}
        />

        {currentSong && (
          <footer className="player-bar" aria-label="Reproductor actual">
            <div className="player-bar__info">
              <span
                className="player-bar__cover"
                style={{ backgroundColor: currentSong.accent }}
                aria-hidden={!currentSong.coverUrl}
              >
                {currentSong.coverUrl ? (
                  <img
                    src={currentSong.coverUrl}
                    alt={`Portada de ${currentSong.title}`}
                    className="player-bar__cover-img"
                  />
                ) : (
                  '♪'
                )}
              </span>
              <div>
                <p className="player-bar__title">{currentSong.title}</p>
                <p className="player-bar__artist">{currentSong.artist}</p>
              </div>
            </div>

            <div className="player-bar__center">
              <div className="player-bar__controls">
                <button
                  type="button"
                  className="player-bar__icon-btn"
                  aria-label="Canción anterior"
                  onClick={() => handleStepSong(-1)}
                >
                  ⏮
                </button>
                <button
                  type="button"
                  className="player-bar__button"
                  onClick={() => handleTogglePlay(currentSong)}
                >
                  {isPlaying ? 'Pausar' : 'Reproducir'}
                </button>
                <button
                  type="button"
                  className="player-bar__icon-btn"
                  aria-label="Siguiente canción"
                  onClick={() => handleStepSong(1)}
                >
                  ⏭
                </button>
              </div>

              <div className="player-bar__progress-wrap">
                <span className="player-bar__time">
                  {formatTime(currentTime)}
                </span>
                <input
                  type="range"
                  className="player-bar__progress"
                  aria-label="Progreso de reproducción"
                  min={0}
                  max={effectiveDuration || 1}
                  step={0.1}
                  value={Math.min(currentTime, effectiveDuration || 1)}
                  onChange={handleSeek}
                  style={{ '--progress': `${progressPercent}%` }}
                />
                <span className="player-bar__time">
                  {formatTime(effectiveDuration)}
                </span>
              </div>
            </div>

            <div className="player-bar__volume">
              <span aria-hidden="true" className="player-bar__volume-icon">
                {volume === 0 ? '🔇' : '🔊'}
              </span>
              <input
                type="range"
                className="player-bar__volume-slider"
                aria-label="Volumen"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                style={{ '--progress': `${volume * 100}%` }}
              />
            </div>
          </footer>
        )}
      </div>
    </HashRouter>
  );
}

export default App;
