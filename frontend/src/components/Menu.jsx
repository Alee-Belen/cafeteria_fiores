
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Menu.css';

function Menu() {
  const { usuario, logout } = useAuth();
  const navigate = useNavigate();

  const cerrarSesion = () => {
  logout();
  navigate('/login');
};

if (!usuario) return null;

return (
    <nav className="menu">
      <h2>Cafetería Fiores</h2>

      <div>
        <span>Usuario: {usuario?.username}</span>
        {' | '}
        <span>Rol: {usuario?.rol}</span>

        <button onClick={cerrarSesion}>
          Cerrar sesión
        </button>
      </div>
    </nav>
  );
}

export default Menu;
