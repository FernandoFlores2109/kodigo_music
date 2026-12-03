import React, { useState } from 'react';
import './Home.css';

function Home({
  songs = [],
  libraryIds = [],
  currentSongId,
  isPlaying,
  onTogglePlay,
  onToggleLibrary,
}) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('Todos');

  const genres = ['Todos', ...new Set(songs.map((song) => song.genre))];

  const filteredSongs = songs.filter((song) => {
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !query ||
      song.title.toLowerCase().includes(query) ||
      song.artist.toLowerCase().includes(query) ||
      song.album.toLowerCase().includes(query);

    const matchesGenre =
      selectedGenre === 'Todos' || song.genre === selectedGenre;

    return matchesSearch && matchesGenre;
  });

  return (
    <section className="home">
      <div className="home__header">
        <div>
          <h2>Inicio</h2>
          <p>Explora el catálogo y agrega canciones a tu biblioteca.</p>
        </div>
        <span className="home__count">
          {filteredSongs.length} {filteredSongs.length === 1 ? 'canción' : 'canciones'}
        </span>
      </div>

      <div className="home__filters">
        <input
          type="search"
          className="home__search"
          placeholder="Buscar por canción, artista o álbum..."
          aria-label="Buscar canciones"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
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

      {filteredSongs.length === 0 ? (
        <p className="home__empty">
          No se encontraron canciones con ese filtro.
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
                  aria-hidden="true"
                >
                  <span>♪</span>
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
                    onClick={() => onTogglePlay(song.id)}
                  >
                    {isCurrent && isPlaying ? 'Pausar' : 'Reproducir'}
                  </button>
                  <button
                    type="button"
                    className={`btn-secondary ${isSaved ? 'btn-secondary--saved' : ''}`}
                    onClick={() => onToggleLibrary(song.id)}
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
