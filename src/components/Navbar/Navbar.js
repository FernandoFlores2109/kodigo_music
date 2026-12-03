import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import './Navbar.css';

function Navbar({ registeredUser }) {
  const getLinkClass = ({ isActive }) =>
    isActive ? 'navbar__link navbar__link--active' : 'navbar__link';

  return (
    <header className="navbar">
      <Link to="/" className="navbar__brand">
        Kodigo Music
      </Link>
      <nav className="navbar__nav" aria-label="Navegación principal">
        <NavLink to="/" end className={getLinkClass}>
          Inicio
        </NavLink>
        <NavLink to="/biblioteca" className={getLinkClass}>
          Biblioteca
        </NavLink>
        <NavLink to="/formulario" className={getLinkClass}>
          {registeredUser ? `Cuenta (${registeredUser.nombre})` : 'Registrarse'}
        </NavLink>
      </nav>
    </header>
  );
}

export default Navbar;
