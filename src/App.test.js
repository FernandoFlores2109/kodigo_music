import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => {
  localStorage.clear();
  window.location.hash = '#/';
  HTMLMediaElement.prototype.play = jest.fn(() => Promise.resolve());
  HTMLMediaElement.prototype.pause = jest.fn();
});

test('navigates between Inicio, Biblioteca, and Registrarse routes', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument();

  userEvent.click(screen.getByRole('link', { name: 'Biblioteca' }));
  expect(screen.getByRole('heading', { name: 'Biblioteca' })).toBeInTheDocument();

  userEvent.click(screen.getByRole('link', { name: 'Registrarse' }));
  expect(screen.getByRole('heading', { name: 'Registrarse' })).toBeInTheDocument();

  userEvent.click(screen.getByRole('link', { name: 'Inicio' }));
  expect(screen.getByRole('heading', { name: 'Inicio' })).toBeInTheDocument();
});

test('filters songs, updates library, and renders player with progress bar', () => {
  render(<App />);

  const searchInput = screen.getByLabelText('Buscar canciones');
  userEvent.type(searchInput, 'Levitating');
  expect(screen.getByText('Levitating')).toBeInTheDocument();
  expect(screen.queryByText('Midnight City')).not.toBeInTheDocument();

  userEvent.click(screen.getByRole('button', { name: 'Reproducir' }));
  const playerBar = screen.getByLabelText('Reproductor actual');
  expect(within(playerBar).getByText('Levitating')).toBeInTheDocument();
  expect(document.title).toContain('Levitating');

  const progressSlider = within(playerBar).getByLabelText('Progreso de reproducción');
  expect(progressSlider).toBeInTheDocument();
  fireEvent.change(progressSlider, { target: { value: '10' } });
  expect(within(playerBar).getByText('0:10')).toBeInTheDocument();

  expect(within(playerBar).getByLabelText('Volumen')).toBeInTheDocument();
  expect(within(playerBar).getByRole('button', { name: 'Siguiente canción' })).toBeInTheDocument();

  userEvent.click(screen.getByRole('button', { name: '+ Biblioteca' }));
  userEvent.click(screen.getByRole('link', { name: 'Biblioteca' }));
  expect(within(screen.getByRole('main')).getByText('Levitating')).toBeInTheDocument();
});

test('validates registration form and prevents submitting empty fields', () => {
  render(<App />);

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
