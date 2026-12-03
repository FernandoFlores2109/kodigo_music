import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Formulario.css';

const INITIAL_VALUES = {
  nombre: '',
  correo: '',
  password: '',
  confirmPassword: '',
  plan: '',
  aceptaTerminos: false,
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateForm(values) {
  const errors = {};

  if (!values.nombre.trim()) {
    errors.nombre = 'El nombre es obligatorio.';
  } else if (values.nombre.trim().length < 2) {
    errors.nombre = 'El nombre debe tener al menos 2 caracteres.';
  }

  if (!values.correo.trim()) {
    errors.correo = 'El correo electrónico es obligatorio.';
  } else if (!EMAIL_REGEX.test(values.correo.trim())) {
    errors.correo = 'Ingresa un correo electrónico válido.';
  }

  if (!values.password.trim()) {
    errors.password = 'La contraseña es obligatoria.';
  } else if (values.password.length < 6) {
    errors.password = 'La contraseña debe tener al menos 6 caracteres.';
  }

  if (!values.confirmPassword.trim()) {
    errors.confirmPassword = 'Debes confirmar tu contraseña.';
  } else if (values.confirmPassword !== values.password) {
    errors.confirmPassword = 'Las contraseñas no coinciden.';
  }

  if (!values.plan) {
    errors.plan = 'Selecciona un plan.';
  }

  if (!values.aceptaTerminos) {
    errors.aceptaTerminos = 'Debes aceptar los términos y condiciones.';
  }

  return errors;
}

function Formulario({ registeredUser, onRegister, onLogout }) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, type, value, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;
    const nextValues = { ...values, [name]: nextValue };

    setValues(nextValues);

    if (submitted) {
      setErrors(validateForm(nextValues));
    } else if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);

    const validationErrors = validateForm(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const userData = {
      nombre: values.nombre.trim(),
      correo: values.correo.trim(),
      plan: values.plan,
    };

    if (onRegister) {
      onRegister(userData);
    }

    setValues(INITIAL_VALUES);
    setErrors({});
    setSubmitted(false);
  };

  if (registeredUser) {
    return (
      <section className="formulario">
        <div className="formulario__success" role="status">
          <h2>¡Bienvenido, {registeredUser.nombre}!</h2>
          <p>
            Tu cuenta fue registrada con el correo{' '}
            <strong>{registeredUser.correo}</strong> en el plan{' '}
            <strong>{registeredUser.plan}</strong>.
          </p>
          <div className="formulario__success-actions">
            <Link to="/" className="formulario__submit">
              Ir a Inicio
            </Link>
            {onLogout && (
              <button
                type="button"
                className="formulario__reset"
                onClick={onLogout}
              >
                Registrar otra cuenta
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="formulario">
      <div className="formulario__header">
        <h2>Registrarse</h2>
        <p>Crea tu cuenta gratuita en Kodigo Music.</p>
      </div>

      <form className="formulario__form" onSubmit={handleSubmit} noValidate>
        <div className="formulario__field">
          <label htmlFor="nombre">Nombre completo</label>
          <input
            id="nombre"
            name="nombre"
            type="text"
            placeholder="Ej. Ana Martínez"
            value={values.nombre}
            onChange={handleChange}
            aria-invalid={Boolean(errors.nombre)}
          />
          {errors.nombre && (
            <span className="formulario__error" role="alert">
              {errors.nombre}
            </span>
          )}
        </div>

        <div className="formulario__field">
          <label htmlFor="correo">Correo electrónico</label>
          <input
            id="correo"
            name="correo"
            type="email"
            placeholder="ana@correo.com"
            value={values.correo}
            onChange={handleChange}
            aria-invalid={Boolean(errors.correo)}
          />
          {errors.correo && (
            <span className="formulario__error" role="alert">
              {errors.correo}
            </span>
          )}
        </div>

        <div className="formulario__row">
          <div className="formulario__field">
            <label htmlFor="password">Contraseña</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Mínimo 6 caracteres"
              value={values.password}
              onChange={handleChange}
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password && (
              <span className="formulario__error" role="alert">
                {errors.password}
              </span>
            )}
          </div>

          <div className="formulario__field">
            <label htmlFor="confirmPassword">Confirmar contraseña</label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              placeholder="Repite tu contraseña"
              value={values.confirmPassword}
              onChange={handleChange}
              aria-invalid={Boolean(errors.confirmPassword)}
            />
            {errors.confirmPassword && (
              <span className="formulario__error" role="alert">
                {errors.confirmPassword}
              </span>
            )}
          </div>
        </div>

        <div className="formulario__field">
          <label htmlFor="plan">Plan</label>
          <select
            id="plan"
            name="plan"
            value={values.plan}
            onChange={handleChange}
            aria-invalid={Boolean(errors.plan)}
          >
            <option value="">Selecciona un plan</option>
            <option value="Gratis">Gratis</option>
            <option value="Individual">Individual</option>
            <option value="Estudiante">Estudiante</option>
          </select>
          {errors.plan && (
            <span className="formulario__error" role="alert">
              {errors.plan}
            </span>
          )}
        </div>

        <div className="formulario__checkbox-group">
          <label className="formulario__checkbox">
            <input
              type="checkbox"
              name="aceptaTerminos"
              checked={values.aceptaTerminos}
              onChange={handleChange}
            />
            <span>Acepto los términos y condiciones de Kodigo Music</span>
          </label>
          {errors.aceptaTerminos && (
            <span className="formulario__error" role="alert">
              {errors.aceptaTerminos}
            </span>
          )}
        </div>

        <button type="submit" className="formulario__submit">
          Crear cuenta
        </button>
      </form>
    </section>
  );
}

export default Formulario;
