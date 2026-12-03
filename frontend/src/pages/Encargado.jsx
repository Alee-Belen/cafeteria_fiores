
import { useEffect, useState } from 'react';
import api from '../services/api';
import './Encargado.css';

function Encargado() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [pedidos, setPedidos] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [cargandoPedidos, setCargandoPedidos] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [mensajePedidos, setMensajePedidos] = useState('');

  const [erroresFormulario, setErroresFormulario] = useState({});
  const [guardando, setGuardando] = useState(false);
  const [productoEditando, setProductoEditando] = useState(null);
  const [eliminando, setEliminando] = useState(null);
  const [actualizandoPedido, setActualizandoPedido] = useState(null);

  const [formulario, setFormulario] = useState({
    codigo: '',
    nombre: '',
    categoria: '',
    precio: '',
    stock: '',
    disponible: true,
  });

  const formatoPrecio = (precio) => {
    return new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0,
    }).format(precio);
  };

  const cargarDatos = async () => {
    try {
      setCargando(true);

      const cargarTodasLasPaginas = async (endpoint) => {
        let resultados = [];
        let siguientePagina = endpoint;

        while (siguientePagina) {
          const respuesta = await api.get(siguientePagina);

          if (Array.isArray(respuesta.data)) {
            resultados = respuesta.data;
            siguientePagina = null;
          } else {
            resultados = [
              ...resultados,
              ...(respuesta.data.results || []),
            ];

            siguientePagina = respuesta.data.next;
          }
        }

        return resultados;
      };

      const [todosLosProductos, todasLasCategorias] =
        await Promise.all([
          cargarTodasLasPaginas('productos/'),
          cargarTodasLasPaginas('categorias/'),
        ]);

      setProductos(todosLosProductos);
      setCategorias(todasLasCategorias);

    } catch (error) {
      setMensaje('No se pudieron cargar los productos.');
    } finally {
      setCargando(false);
    }
  };

  const cargarPedidos = async () => {
    try {
      setCargandoPedidos(true);
      setMensajePedidos('');

      const respuesta = await api.get('pedidos-del-dia/');
      setPedidos(respuesta.data);

    } catch (error) {
      setMensajePedidos(
        error.response?.data?.error ||
        'No se pudieron cargar los pedidos del día.'
      );
    } finally {
      setCargandoPedidos(false);
    }
  };

  useEffect(() => {
    cargarDatos();
    cargarPedidos();
  }, []);

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;

    setFormulario({
      ...formulario,
      [name]: type === 'checkbox' ? checked : value,
    });

    setErroresFormulario((erroresAnteriores) => ({
      ...erroresAnteriores,
      [name]: '',
    }));
  };

  const limpiarFormulario = () => {
    setFormulario({
      codigo: '',
      nombre: '',
      categoria: '',
      precio: '',
      stock: '',
      disponible: true,
    });

    setProductoEditando(null);
    setErroresFormulario({});
  };

  const guardarProducto = async (e) => {
    e.preventDefault();

    try {
      setGuardando(true);
      setMensaje('');
      setErroresFormulario({});

      const datosProducto = {
        ...formulario,
        categoria: Number(formulario.categoria),
        precio: Number(formulario.precio),
        stock: Number(formulario.stock),
      };

      if (productoEditando) {
        await api.put(
          `productos/${productoEditando}/`,
          datosProducto
        );

        setMensaje('¡Producto actualizado correctamente!');
      } else {
        await api.post('productos/', datosProducto);

        setMensaje('¡Producto creado correctamente!');
      }

      limpiarFormulario();
      await cargarDatos();

    } catch (error) {
      const datosError = error.response?.data;

      if (datosError && typeof datosError === 'object') {
        const camposValidos = [
          'codigo',
          'nombre',
          'categoria',
          'precio',
          'stock',
          'disponible',
        ];

        const nuevosErrores = {};
        const mensajesGenerales = [];

        Object.entries(datosError).forEach(([campo, detalle]) => {
          const texto = Array.isArray(detalle)
            ? detalle.join(', ')
            : typeof detalle === 'object'
              ? JSON.stringify(detalle)
              : String(detalle);

          if (camposValidos.includes(campo)) {
            nuevosErrores[campo] = texto;
          } else {
            mensajesGenerales.push(texto);
          }
        });

        setErroresFormulario(nuevosErrores);

        setMensaje(
          mensajesGenerales.join(' ') ||
          (Object.keys(nuevosErrores).length === 0
            ? 'No se pudo guardar el producto.'
            : '')
        );

      } else {
        setMensaje('No se pudo conectar con el servidor.');
      }

    } finally {
      setGuardando(false);
    }
  };

  const editarProducto = (producto) => {
    setProductoEditando(producto.id);

    setFormulario({
      codigo: producto.codigo,
      nombre: producto.nombre,
      categoria: String(producto.categoria),
      precio: String(producto.precio),
      stock: String(producto.stock),
      disponible: producto.disponible,
    });

    setMensaje('');
    setErroresFormulario({});

    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const eliminarProducto = async (producto) => {
    const confirmar = window.confirm(
      `¿Estás seguro de eliminar el producto "${producto.nombre}"?`
    );

    if (!confirmar) return;

    try {
      setEliminando(producto.id);
      setMensaje('');

      await api.delete(`productos/${producto.id}/`);

      if (productoEditando === producto.id) {
        limpiarFormulario();
      }

      await cargarDatos();
      setMensaje('¡Producto eliminado correctamente!');

    } catch (error) {
      setMensaje(
        error.response?.data?.error ||
        error.response?.data?.detail ||
        'No se pudo eliminar el producto.'
      );
    } finally {
      setEliminando(null);
    }
  };

  const avanzarEstado = async (pedido) => {
    const siguienteEstado = {
      'Pendiente': 'En preparación',
      'En preparación': 'Listo',
      'Listo': 'Entregado',
    };

    const nuevoEstado = siguienteEstado[pedido.estado];

    if (!nuevoEstado) return;

    try {
      setActualizandoPedido(pedido.id);
      setMensajePedidos('');

      await api.patch(
        `pedidos/${pedido.id}/estado/`,
        { estado: nuevoEstado }
      );

      setMensajePedidos(
        `El pedido #${pedido.id} ahora está: ${nuevoEstado}.`
      );

      await cargarPedidos();

    } catch (error) {
      setMensajePedidos(
        error.response?.data?.error ||
        'No se pudo actualizar el estado del pedido.'
      );
    } finally {
      setActualizandoPedido(null);
    }
  };

  const siguienteEstado = {
    'Pendiente': 'En preparación',
    'En preparación': 'Listo',
    'Listo': 'Entregado',
  };

  return (
    <main className="encargado-container">

      <header className="encargado-bienvenida">
        <h1>Bienvenido a Cafetería Fiores</h1>
        <p>Administra los productos y pedidos de tu cafetería.</p>
      </header>

      <section className="encargado-seccion">
        <h2>
          {productoEditando ? 'Editar producto' : 'Crear producto'}
        </h2>

        <form onSubmit={guardarProducto}>
          <div className="encargado-formulario">

            <div className="encargado-campo">
              <label htmlFor="codigo">Código:</label>
              <input
                id="codigo"
                name="codigo"
                value={formulario.codigo}
                onChange={manejarCambio}
                placeholder="CAF-000"
                required
              />
              {erroresFormulario.codigo && (
                <p className="encargado-error">
                  {erroresFormulario.codigo}
                </p>
              )}
            </div>

            <div className="encargado-campo">
              <label htmlFor="nombre">Nombre:</label>
              <input
                id="nombre"
                name="nombre"
                value={formulario.nombre}
                onChange={manejarCambio}
                required
              />
              {erroresFormulario.nombre && (
                <p className="encargado-error">
                  {erroresFormulario.nombre}
                </p>
              )}
            </div>

            <div className="encargado-campo">
              <label htmlFor="categoria">Categoría:</label>
              <select
                id="categoria"
                name="categoria"
                value={formulario.categoria}
                onChange={manejarCambio}
                required
              >
                <option value="">Selecciona una categoría</option>

                {categorias.map((categoria) => (
                  <option key={categoria.id} value={categoria.id}>
                    {categoria.nombre}
                  </option>
                ))}
              </select>
              {erroresFormulario.categoria && (
                <p className="encargado-error">
                  {erroresFormulario.categoria}
                </p>
              )}
            </div>

            <div className="encargado-campo">
              <label htmlFor="precio">Precio:</label>
              <input
                id="precio"
                type="number"
                name="precio"
                value={formulario.precio}
                onChange={manejarCambio}
                min="100"
                max="20000"
                required
              />
              {erroresFormulario.precio && (
                <p className="encargado-error">
                  {erroresFormulario.precio}
                </p>
              )}
            </div>

            <div className="encargado-campo">
              <label htmlFor="stock">Stock:</label>
              <input
                id="stock"
                type="number"
                name="stock"
                value={formulario.stock}
                onChange={manejarCambio}
                min="0"
                required
              />
              {erroresFormulario.stock && (
                <p className="encargado-error">
                  {erroresFormulario.stock}
                </p>
              )}
            </div>

            <div className="encargado-campo">
              <label className="encargado-checkbox">
                <input
                  type="checkbox"
                  name="disponible"
                  checked={formulario.disponible}
                  onChange={manejarCambio}
                />
                Producto disponible
              </label>
              {erroresFormulario.disponible && (
                <p className="encargado-error">
                  {erroresFormulario.disponible}
                </p>
              )}
            </div>

          </div>

          <div className="encargado-botones">
            <button type="submit" disabled={guardando}>
              {guardando
                ? 'Guardando...'
                : productoEditando
                  ? 'Guardar cambios'
                  : 'Crear producto'}
            </button>

            {productoEditando && (
              <button
                type="button"
                className="encargado-boton-secundario"
                onClick={limpiarFormulario}
              >
                Cancelar edición
              </button>
            )}
          </div>
        </form>

        {mensaje && (
          <p className="encargado-mensaje">{mensaje}</p>
        )}
      </section>

      <section className="encargado-seccion">
        <h2>Lista de productos</h2>

        {cargando ? (
          <p>Cargando productos...</p>
        ) : productos.length === 0 ? (
          <p>No hay productos registrados.</p>
        ) : (
          <div className="encargado-lista">
            {productos.map((producto) => (
              <article
                className="encargado-tarjeta"
                key={producto.id}
              >
                <h3>{producto.nombre}</h3>
                <p>Código: {producto.codigo}</p>
                <p>Precio: {formatoPrecio(producto.precio)}</p>
                <p>Stock: {producto.stock}</p>

                <div className="encargado-botones">
                  <button
                    onClick={() => editarProducto(producto)}
                    disabled={eliminando === producto.id}
                  >
                    Editar
                  </button>

                  <button
                    className="encargado-boton-eliminar"
                    onClick={() => eliminarProducto(producto)}
                    disabled={eliminando === producto.id}
                  >
                    {eliminando === producto.id
                      ? 'Eliminando...'
                      : 'Eliminar'}
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="encargado-seccion">
        <h2>Pedidos del día</h2>

        {mensajePedidos && (
          <p className="encargado-mensaje">{mensajePedidos}</p>
        )}

        {cargandoPedidos ? (
          <p>Cargando pedidos del día...</p>
        ) : pedidos.length === 0 ? (
          <p>No hay pedidos registrados durante el día.</p>
        ) : (
          <div className="encargado-lista">
            {pedidos.map((pedido) => (
              <article
                className="encargado-tarjeta"
                key={pedido.id}
              >
                <h3>Pedido #{pedido.id}</h3>

                <p>
                  Fecha: {new Date(pedido.fecha).toLocaleString('es-CL')}
                </p>

                <p>Hora de retiro: {pedido.hora_retiro}</p>

                <span className="encargado-estado">
                  {pedido.estado}
                </span>

                <div className="encargado-pedido-productos">
                  <h4>Productos</h4>

                  {pedido.detalles.map((detalle) => (
                    <p key={detalle.id}>
                      {detalle.producto_nombre} x {detalle.cantidad}
                    </p>
                  ))}
                </div>

                <p>
                  <strong>Total: {formatoPrecio(pedido.total)}</strong>
                </p>

                {siguienteEstado[pedido.estado] && (
                  <button
                    onClick={() => avanzarEstado(pedido)}
                    disabled={actualizandoPedido === pedido.id}
                  >
                    {actualizandoPedido === pedido.id
                      ? 'Actualizando...'
                      : `Avanzar a ${siguienteEstado[pedido.estado]}`}
                  </button>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

    </main>
  );
}

export default Encargado;
