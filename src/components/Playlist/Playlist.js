import React from 'react';
import { Link } from 'react-router-dom';
import './Playlist.css';

function Playlist({
  songs = [],
  currentSongId,
  isPlaying,
  onTogglePlay,
  onRemoveFromLibrary,
}) {
  return (
    <section className="playlist">
      <div className="playlist__header">
        <div>
          <h2>Biblioteca</h2>
          <p>Tus canciones guardadas y listas para reproducir.</p>
        </div>
        <span className="playlist__count">
          {songs.length} {songs.length === 1 ? 'guardada' : 'guardadas'}
        </span>
      </div>

      {songs.length === 0 ? (
        <div className="playlist__empty">
          <p>Tu biblioteca está vacía por ahora.</p>
          <Link to="/" className="playlist__cta">
            Explorar canciones en Inicio
          </Link>
        </div>
      ) : (
        <ul className="playlist__list">
          {songs.map((song, index) => {
            const isCurrent = currentSongId === song.id;

            return (
              <li
                key={song.id}
                className={`playlist__item ${isCurrent ? 'playlist__item--active' : ''}`}
              >
                <div className="playlist__track-info">
                  <span className="playlist__index">{index + 1}</span>
                  <span
                    className="playlist__cover"
                    style={{ backgroundColor: song.accent }}
                    aria-hidden={!song.coverUrl}
                  >
                    {song.coverUrl ? (
                      <img
                        src={song.coverUrl}
                        alt={`Portada de ${song.title}`}
                        className="playlist__cover-img"
                        loading="lazy"
                      />
                    ) : (
                      '♪'
                    )}
                  </span>
                  <div>
                    <p className="playlist__title">{song.title}</p>
                    <p className="playlist__artist">
                      {song.artist} — {song.album}
                    </p>
                  </div>
                </div>

                <div className="playlist__actions">
                  <span className="playlist__duration">{song.duration}</span>
                  <button
                    type="button"
                    className="playlist__play-btn"
                    onClick={() => onTogglePlay(song)}
                  >
                    {isCurrent && isPlaying ? 'Pausar' : 'Reproducir'}
                  </button>
                  <button
                    type="button"
                    className="playlist__remove-btn"
                    onClick={() => onRemoveFromLibrary(song)}
                  >
                    Quitar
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

export default Playlist;
