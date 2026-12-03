import React, { useEffect, useMemo, useState } from 'react';
import './Home.css';

function Home({
  songs = [],
  isLoading = false,
  apiError = '',
  searchQuery = '',
  onSearchChange,
  libraryIds = [],
  currentSongId,
  isPlaying,
  onTogglePlay,
  onToggleLibrary,
}) {
  const [selectedGenre, setSelectedGenre] = useState('Todos');

  const genres = useMemo(
    () => ['Todos', ...new Set(songs.map((song) => song.genre))],
    [songs]
  );

  useEffect(() => {
    if (selectedGenre !== 'Todos' && !genres.includes(selectedGenre)) {
      setSelectedGenre('Todos');
    }
  }, [genres, selectedGenre]);

  const filteredSongs = songs.filter(
    (song) => selectedGenre === 'Todos' || song.genre === selectedGenre
  );

  return (
    <section className="home">
      <div className="home__header">
        <div>
          <h2>Inicio</h2>
          <p>
            Busca artistas o canciones reales con iTunes Search y escucha adelantos de 30s.
          </p>
        </div>
        <span className="home__count">
          {filteredSongs.length}{' '}
          {filteredSongs.length === 1 ? 'canción' : 'canciones'}
        </span>
      </div>

      <div className="home__filters">
        <input
          type="search"
          className="home__search"
          placeholder="Buscar artista, canción o álbum en iTunes..."
          aria-label="Buscar canciones"
          value={searchQuery}
          onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
        />
        <select
          className="home__select"
          aria-label="Filtrar por género"
          value={selectedGenre}
          onChange={(e) => setSelectedGenre(e.target.value)}
        >
          {genres.map((genre) => (
            <option key={genre} value={genre}>
              {genre}
            </option>
          ))}
        </select>
      </div>

      {apiError && (
        <p className="home__notice" role="status">
          {apiError}
        </p>
      )}

      {isLoading ? (
        <p className="home__empty" role="status">
          Buscando canciones en iTunes...
        </p>
      ) : filteredSongs.length === 0 ? (
        <p className="home__empty">
          No se encontraron canciones para esa búsqueda.
        </p>
      ) : (
        <ul className="song-grid">
          {filteredSongs.map((song) => {
            const isCurrent = currentSongId === song.id;
            const isSaved = libraryIds.includes(song.id);

            return (
              <li
                key={song.id}
                className={`song-card ${isCurrent ? 'song-card--active' : ''}`}
              >
                <div
                  className="song-card__cover"
                  style={{ backgroundColor: song.accent }}
                  aria-hidden={!song.coverUrl}
                >
                  {song.coverUrl ? (
                    <img
                      src={song.coverUrl}
                      alt={`Portada de ${song.title}`}
                      className="song-card__cover-img"
                      loading="lazy"
                    />
                  ) : (
                    <span>♪</span>
                  )}
                </div>
                <div className="song-card__body">
                  <h3 className="song-card__title">{song.title}</h3>
                  <p className="song-card__artist">{song.artist}</p>
                  <p className="song-card__meta">
                    {song.genre} • {song.duration}
                  </p>
                </div>
                <div className="song-card__actions">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => onTogglePlay(song)}
                  >
                    {isCurrent && isPlaying ? 'Pausar' : 'Reproducir'}
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary ${isSaved ? 'btn-secondary--saved' : ''}`}
                    onClick={() => onToggleLibrary(song)}
                  >
                    {isSaved ? 'En biblioteca' : '+ Biblioteca'}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

export default Home;
