
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Login.css';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const manejarLogin = async (e) => {
    e.preventDefault();
    setError('');
    setCargando(true);

    try {
      const usuario = await login(username, password);

      if (usuario.rol === 'encargado') {
        navigate('/encargado');
      } else {
        navigate('/cliente');
      }
    } catch (error) {
      console.error('Error de inicio de sesión:', error);
      console.error('Respuesta del servidor:', error.response?.data);
      console.error('Estado HTTP:', error.response?.status);

      setError(
        error.response?.data?.detail ||
        'Ocurrió un error al iniciar sesión.'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <main className="login-container">
      <div className="login-decoracion">
        <span>☕</span>
      </div>

      <form className="login-form" onSubmit={manejarLogin}>
        <div className="login-logo">☕</div>

        <p className="login-subtitulo">BIENVENIDO A</p>
        <h1>Cafetería Fiores</h1>

        <div className="login-separador"></div>

        <h2>Iniciar sesión</h2>
        <p className="login-descripcion">
          Ingresa tus datos para continuar
        </p>

        <div className="login-campo">
          <label htmlFor="username">Usuario</label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Ingresa tu usuario"
            autoComplete="username"
            required
          />
        </div>

        <div className="login-campo">
          <label htmlFor="password">Contraseña</label>

          <div className="login-password">
            <input
              id="password"
              type={mostrarPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Ingresa tu contraseña"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              className="login-mostrar"
              onClick={() => setMostrarPassword(!mostrarPassword)}
              aria-label={
                mostrarPassword
                  ? 'Ocultar contraseña'
                  : 'Mostrar contraseña'
              }
            >
              {mostrarPassword ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>
        </div>

        {error && (
          <p className="error-message">{error}</p>
        )}

        <button
          className="login-boton"
          type="submit"
          disabled={cargando}
        >
          {cargando ? 'Ingresando...' : 'Iniciar sesión'}
        </button>

        <p className="login-pie">
          Un buen café comienza aquí
        </p>
      </form>
    </main>
  );
}

export default Login;
