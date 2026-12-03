
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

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
    <div className="login-container">
      <form className="login-form" onSubmit={manejarLogin}>
        <h1>Cafetería Fiores</h1>
        <h2>Iniciar sesión</h2>

        <label>Usuario</label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Ingresa tu usuario"
          required
        />

        <label>Contraseña</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Ingresa tu contraseña"
          required
        />

        {error && <p className="error-message">{error}</p>}

        <button type="submit" disabled={cargando}>
          {cargando ? 'Ingresando...' : 'Iniciar sesión'}
        </button>
      </form>
    </div>
  );
}

export default Login;
