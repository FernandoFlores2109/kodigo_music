const ITUNES_SEARCH_URL = 'https://itunes.apple.com/search';

const ACCENT_COLORS = [
  '#6366f1',
  '#ec4899',
  '#ef4444',
  '#a855f7',
  '#3b82f6',
  '#14b8a6',
];

export const DEFAULT_SEARCH_TERM = 'top hits pop rock';

function mapItunesTrack(track, index) {
  return {
    id: track.trackId,
    title: track.trackName,
    artist: track.artistName,
    album: track.collectionName || 'Sencillo',
    genre: track.primaryGenreName || 'Música',
    duration: '0:30',
    accent: ACCENT_COLORS[index % ACCENT_COLORS.length],
    coverUrl: track.artworkUrl100
      ? track.artworkUrl100.replace('100x100bb', '300x300bb')
      : null,
    audioUrl: track.previewUrl,
  };
}

export async function searchItunesSongs(query = DEFAULT_SEARCH_TERM, options = {}) {
  const term = query.trim() || DEFAULT_SEARCH_TERM;
  const url = `${ITUNES_SEARCH_URL}?term=${encodeURIComponent(
    term
  )}&media=music&entity=song&limit=12`;

  const response = await fetch(url, { signal: options.signal });
  if (!response.ok) {
    throw new Error(`Error al consultar iTunes (${response.status})`);
  }

  const data = await response.json();
  const results = Array.isArray(data.results) ? data.results : [];

  return results
    .filter((track) => Boolean(track.trackId && track.trackName && track.previewUrl))
    .map(mapItunesTrack);
}
