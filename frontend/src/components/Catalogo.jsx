
import { useEffect, useState } from 'react';
import api from '../services/api';
import './Catalogo.css';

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

        // Cargar todos los productos, incluyendo las páginas siguientes.
        let todosLosProductos = [];
        let siguientePagina = respuestaProductos.data;

        while (siguientePagina) {
          if (Array.isArray(siguientePagina)) {
            todosLosProductos = siguientePagina;
            break;
          }

          todosLosProductos = [
            ...todosLosProductos,
            ...(siguientePagina.results || []),
          ];

          if (siguientePagina.next) {
            const siguienteRespuesta = await api.get(
              siguientePagina.next
            );

            siguientePagina = siguienteRespuesta.data;
          } else {
            siguientePagina = null;
          }
        }

        setProductos(todosLosProductos);

        setCategorias(
          Array.isArray(respuestaCategorias.data)
            ? respuestaCategorias.data
            : respuestaCategorias.data.results || []
        );

      } catch (error) {
        console.error('Error al cargar catálogo:', error);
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
    return <p className="catalogo-mensaje">Cargando productos...</p>;
  }

  if (error) {
    return <p className="catalogo-mensaje">{error}</p>;
  }

  return (
    <section className="catalogo-contenedor">

      <div className="catalogo-filtros">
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
      </div>

      <div className="catalogo-lista">

        {productosFiltrados.length === 0 ? (
          <p className="catalogo-mensaje">
            No se encontraron productos.
          </p>
        ) : (
          productosFiltrados.map((producto) => (
            <article className="producto-tarjeta" key={producto.id}>

              <div className="producto-icono">
                ☕
              </div>

              <h3>{producto.nombre}</h3>

              <p className="producto-codigo">
                Código: {producto.codigo}
              </p>

              <p className="producto-precio">
                {formatoPrecio(producto.precio)}
              </p>

              <p
                className={
                  producto.disponible && producto.stock > 0
                    ? 'producto-stock'
                    : 'producto-agotado'
                }
              >
                {producto.disponible && producto.stock > 0
                  ? `Stock disponible: ${producto.stock}`
                  : 'AGOTADO'}
              </p>

              {producto.disponible && producto.stock > 0 && (
                <button
                  type="button"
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
