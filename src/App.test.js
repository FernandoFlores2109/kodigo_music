import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App';

beforeEach(() => {
  localStorage.clear();
  window.history.pushState({}, '', '/');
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

test('filters songs, updates library, and toggles playback state', () => {
  render(<App />);

  const searchInput = screen.getByLabelText('Buscar canciones');
  userEvent.type(searchInput, 'Levitating');
  expect(screen.getByText('Levitating')).toBeInTheDocument();
  expect(screen.queryByText('Midnight City')).not.toBeInTheDocument();

  userEvent.click(screen.getByRole('button', { name: 'Reproducir' }));
  const playerBar = screen.getByLabelText('Reproductor actual');
  expect(within(playerBar).getByText('Levitating')).toBeInTheDocument();
  expect(document.title).toContain('Levitating');

  userEvent.click(screen.getByRole('button', { name: '+ Biblioteca' }));
  userEvent.click(screen.getByRole('link', { name: 'Biblioteca' }));
  expect(within(screen.getByRole('main')).getByText('Levitating')).toBeInTheDocument();
});

test('validates registration form and prevents submitting empty fields', () => {
  render(<App />);

  userEvent.click(screen.getByRole('link', { name: 'Registrarse' }));

  // Intentar enviar formulario vacío
  userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }));

  expect(screen.getByText('El nombre es obligatorio.')).toBeInTheDocument();
  expect(screen.getByText('El correo electrónico es obligatorio.')).toBeInTheDocument();
  expect(screen.getByText('La contraseña es obligatoria.')).toBeInTheDocument();
  expect(screen.getByText('Debes confirmar tu contraseña.')).toBeInTheDocument();
  expect(screen.getByText('Selecciona un plan.')).toBeInTheDocument();
  expect(screen.getByText('Debes aceptar los términos y condiciones.')).toBeInTheDocument();

  // Completar campos correctamente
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
