
import { Navigate, Route, Routes } from 'react-router-dom';

import Login from './pages/Login';
import Cliente from './pages/Cliente';
import Encargado from './pages/Encargado';

import Menu from './components/Menu';
import RutaProtegida from './components/RutaProtegida';
import RutaEncargado from './components/RutaEncargado';

import { useAuth } from './context/AuthContext';

function Inicio() {
  const { usuario, cargando } = useAuth();

  if (cargando) return <p>Comprobando sesión...</p>;

  if (!usuario) return <Navigate to="/login" replace />;

  return (
    <Navigate
      to={usuario.rol === 'encargado' ? '/encargado' : '/cliente'}
      replace
    />
  );
}

function App() {
  return (
    <>
      <Menu />

      <Routes>
        <Route path="/" element={<Inicio />} />

        <Route path="/login" element={<Login />} />

        <Route element={<RutaProtegida />}>
          <Route path="/cliente" element={<Cliente />} />

          <Route element={<RutaEncargado />}>
            <Route path="/encargado" element={<Encargado />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;
