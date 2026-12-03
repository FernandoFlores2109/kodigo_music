import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

const MOCK_ITUNES_DEFAULT = {
  results: [
    {
      trackId: 101,
      trackName: 'One More Time',
      artistName: 'Daft Punk',
      collectionName: 'Discovery',
      primaryGenreName: 'Electronic',
      artworkUrl100: 'https://example.com/100x100bb.jpg',
      previewUrl: 'https://example.com/one-more-time.m4a',
    },
    {
      trackId: 102,
      trackName: 'Levitating',
      artistName: 'Dua Lipa',
      collectionName: 'Future Nostalgia',
      primaryGenreName: 'Pop',
      artworkUrl100: 'https://example.com/dua-100x100bb.jpg',
      previewUrl: 'https://example.com/levitating.m4a',
    },
  ],
};

const MOCK_ITUNES_COLDPLAY = {
  results: [
    {
      trackId: 201,
      trackName: 'Viva La Vida',
      artistName: 'Coldplay',
      collectionName: 'Viva La Vida',
      primaryGenreName: 'Alternative',
      artworkUrl100: 'https://example.com/coldplay-100x100bb.jpg',
      previewUrl: 'https://example.com/viva-la-vida.m4a',
    },
  ],
};

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '#/';
  HTMLMediaElement.prototype.play = jest.fn(() => Promise.resolve());
  HTMLMediaElement.prototype.pause = jest.fn();

  global.fetch = jest.fn((url) => {
    const payload = url.includes('Coldplay')
      ? MOCK_ITUNES_COLDPLAY
      : MOCK_ITUNES_DEFAULT;
    return Promise.resolve({
      ok: true,
      json: () => Promise.resolve(payload),
    });
  });
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('navigates between Inicio, Biblioteca, and Registrarse routes', async () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument();
  expect(await screen.findByText('One More Time')).toBeInTheDocument();

  userEvent.click(screen.getByRole('link', { name: 'Biblioteca' }));
  expect(screen.getByRole('heading', { name: 'Biblioteca' })).toBeInTheDocument();

  userEvent.click(screen.getByRole('link', { name: 'Registrarse' }));
  expect(screen.getByRole('heading', { name: 'Registrarse' })).toBeInTheDocument();

  userEvent.click(screen.getByRole('link', { name: 'Inicio' }));
  expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument();
});

test('searches iTunes API, plays preview with progress bar, and saves to library', async () => {
  render(<App />);

  expect(await screen.findByText('One More Time')).toBeInTheDocument();

  const searchInput = screen.getByLabelText('Buscar canciones');
  userEvent.type(searchInput, 'Coldplay');

  expect(await screen.findByText('Viva La Vida')).toBeInTheDocument();
  expect(screen.queryByText('One More Time')).not.toBeInTheDocument();

  userEvent.click(screen.getByRole('button', { name: 'Reproducir' }));
  const playerBar = screen.getByLabelText('Reproductor actual');
  expect(within(playerBar).getByText('Viva La Vida')).toBeInTheDocument();
  expect(document.title).toContain('Viva La Vida');

  const progressSlider = within(playerBar).getByLabelText('Progreso de reproducción');
  fireEvent.change(progressSlider, { target: { value: '12' } });
  expect(within(playerBar).getByText('0:12')).toBeInTheDocument();

  userEvent.click(screen.getByRole('button', { name: '+ Biblioteca' }));
  userEvent.click(screen.getByRole('link', { name: 'Biblioteca' }));
  expect(within(screen.getByRole('main')).getByText('Viva La Vida')).toBeInTheDocument();
});

test('falls back to local catalog when iTunes API fails', async () => {
  global.fetch.mockImplementationOnce(() => Promise.reject(new Error('Network error')));

  render(<App />);

  expect(
    await screen.findByText(/Mostrando catálogo local de respaldo/i)
  ).toBeInTheDocument();
  expect(screen.getByText('Midnight City')).toBeInTheDocument();
});

test('validates registration form and prevents submitting empty fields', async () => {
  render(<App />);

  await screen.findByText('One More Time');

  userEvent.click(screen.getByRole('link', { name: 'Registrarse' }));
  userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

  expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
  expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();
  expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();
  expect(screen.getByText('Debes confirmar tu contraseña.')).toBeInTheDocument();
  expect(screen.getByText('Selecciona un plan.')).toBeInTheDocument();
  expect(screen.getByText('Debes aceptar los términos y condiciones.')).toBeInTheDocument();

  userEvent.type(screen.getByLabelText('Nombre completo'), 'Carlos Ruiz');
  userEvent.type(screen.getByLabelText('Correo electrónico'), 'carlos@ejemplo.com');
  userEvent.type(screen.getByLabelText('Contraseña'), 'secreto123');
  userEvent.type(screen.getByLabelText('Confirmar contraseña'), 'secreto123');
  userEvent.selectOptions(screen.getByLabelText('Plan'), 'Individual');
  userEvent.click(screen.getByRole('checkbox'));

  userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

  expect(screen.getByRole('heading', { name: '¡Bienvenido, Carlos Ruiz!' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Cuenta (Carlos Ruiz)' })).toBeInTheDocument();
});
