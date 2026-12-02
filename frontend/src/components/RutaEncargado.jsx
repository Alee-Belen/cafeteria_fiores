import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function RutaEncargado() {
  const { usuario, cargando } = useAuth();

  if (cargando) {
    return <p>Comprobando permisos...</p>;
  }

  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  if (usuario.rol !== 'encargado') {
    return (
      <div>
        <h2>Acceso denegado</h2>
        <p>No tienes permisos para acceder a esta sección.</p>
      </div>
    );
  }

  return <Outlet />;
}

export default RutaEncargado;
