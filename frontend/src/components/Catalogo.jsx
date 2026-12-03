import { useEffect, useState } from 'react';
import api from '../services/api';

function Catalogo({ agregarAlCarrito }) {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaSeleccionada, setCategoriaSeleccionada] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const formatoPrecio = (precio) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0,
    }).format(precio);
  };

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        setCargando(true);
        setError('');

        const [respuestaProductos, respuestaCategorias] =
          await Promise.all([
            api.get('productos/'),
            api.get('categorias/'),
          ]);

        setProductos(
  Array.isArray(respuestaProductos.data)
    ? respuestaProductos.data
    : respuestaProductos.data.results || []
);

setCategorias(
  Array.isArray(respuestaCategorias.data)
    ? respuestaCategorias.data
    : respuestaCategorias.data.results || []
);

      } catch (error) {
        setError('No se pudo cargar el catálogo. Inténtalo nuevamente.');
      } finally {
        setCargando(false);
      }
    };

    cargarDatos();
  }, []);

  const productosFiltrados = productos.filter((producto) => {
    const coincideNombre = producto.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideCategoria =
      categoriaSeleccionada === '' ||
      String(producto.categoria) === categoriaSeleccionada;

    return coincideNombre && coincideCategoria;
  });

  if (cargando) {
    return <p>Cargando productos...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <section>
      <h2>Catálogo de productos</h2>

      <input
        type="text"
        placeholder="Buscar producto..."
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
      />

      <select
        value={categoriaSeleccionada}
        onChange={(e) => setCategoriaSeleccionada(e.target.value)}
      >
        <option value="">Todas las categorías</option>

        {categorias.map((categoria) => (
          <option key={categoria.id} value={categoria.id}>
            {categoria.nombre}
          </option>
        ))}
      </select>

      <div>
        {productosFiltrados.length === 0 ? (
          <p>No se encontraron productos.</p>
        ) : (
          productosFiltrados.map((producto) => (
            <article key={producto.id}>
              <h3>{producto.nombre}</h3>

              <p>Código: {producto.codigo}</p>

              <p>Precio: {formatoPrecio(producto.precio)}</p>

              <p>
                {producto.disponible && producto.stock > 0
                  ? `Stock disponible: ${producto.stock}`
                  : 'AGOTADO'}
              </p>

              {producto.disponible && producto.stock > 0 && (
                <button
                  onClick={() => agregarAlCarrito(producto)}
                >
                  Agregar al carrito
                </button>
              )}
            </article>
          ))
        )}
      </div>
    </section>
  );
}

export default Catalogo;
