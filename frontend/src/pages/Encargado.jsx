
import { useEffect, useState } from 'react';
import api from '../services/api';

function Encargado() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [pedidos, setPedidos] = useState([]);

  const [cargando, setCargando] = useState(true);
  const [cargandoPedidos, setCargandoPedidos] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [mensajePedidos, setMensajePedidos] = useState('');

  // Guardar los errores de validación de cada campo.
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

  // Cargar todos los productos y categorías.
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

  // Cargar los pedidos realizados durante el día.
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

  // Actualizar los campos del formulario.
  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;

    setFormulario({
      ...formulario,
      [name]: type === 'checkbox' ? checked : value,
    });

    // Quitar el error del campo cuando se modifica.
    setErroresFormulario((erroresAnteriores) => ({
      ...erroresAnteriores,
      [name]: '',
    }));
  };

  // Limpiar el formulario.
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

  // Crear o editar un producto.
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

  // Seleccionar un producto para editarlo.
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

  // Eliminar un producto.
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

  // Avanzar el estado de un pedido.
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
    <div>
      <h1>Bienvenido a Cafetería Fiores</h1>
      <h2>Panel del encargado</h2>

      <hr />

      <h2>
        {productoEditando ? 'Editar producto' : 'Crear producto'}
      </h2>

      <form onSubmit={guardarProducto}>
        <label>Código:</label>
        <input
          name="codigo"
          value={formulario.codigo}
          onChange={manejarCambio}
          placeholder="CAF-000"
          required
        />
        {erroresFormulario.codigo && (
          <p>{erroresFormulario.codigo}</p>
        )}

        <label>Nombre:</label>
        <input
          name="nombre"
          value={formulario.nombre}
          onChange={manejarCambio}
          required
        />
        {erroresFormulario.nombre && (
          <p>{erroresFormulario.nombre}</p>
        )}

        <label>Categoría:</label>
        <select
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
          <p>{erroresFormulario.categoria}</p>
        )}

        <label>Precio:</label>
        <input
          type="number"
          name="precio"
          value={formulario.precio}
          onChange={manejarCambio}
          min="100"
          max="20000"
          required
        />
        {erroresFormulario.precio && (
          <p>{erroresFormulario.precio}</p>
        )}

        <label>Stock:</label>
        <input
          type="number"
          name="stock"
          value={formulario.stock}
          onChange={manejarCambio}
          min="0"
          required
        />
        {erroresFormulario.stock && (
          <p>{erroresFormulario.stock}</p>
        )}

        <label>
          <input
            type="checkbox"
            name="disponible"
            checked={formulario.disponible}
            onChange={manejarCambio}
          />
          Producto disponible
        </label>
        {erroresFormulario.disponible && (
          <p>{erroresFormulario.disponible}</p>
        )}

        <button type="submit" disabled={guardando}>
          {guardando
            ? 'Guardando...'
            : productoEditando
              ? 'Guardar cambios'
              : 'Crear producto'}
        </button>

        {productoEditando && (
          <button type="button" onClick={limpiarFormulario}>
            Cancelar edición
          </button>
        )}
      </form>

      {mensaje && <p>{mensaje}</p>}

      <hr />

      <h2>Lista de productos</h2>

      {cargando ? (
        <p>Cargando productos...</p>
      ) : productos.length === 0 ? (
        <p>No hay productos registrados.</p>
      ) : (
        productos.map((producto) => (
          <article key={producto.id}>
            <h3>{producto.nombre}</h3>
            <p>Código: {producto.codigo}</p>
            <p>Precio: {formatoPrecio(producto.precio)}</p>
            <p>Stock: {producto.stock}</p>

            <button
              onClick={() => editarProducto(producto)}
              disabled={eliminando === producto.id}
            >
              Editar
            </button>

            <button
              onClick={() => eliminarProducto(producto)}
              disabled={eliminando === producto.id}
            >
              {eliminando === producto.id
                ? 'Eliminando...'
                : 'Eliminar'}
            </button>
          </article>
        ))
      )}

      <hr />

      <h2>Pedidos del día</h2>

      {mensajePedidos && <p>{mensajePedidos}</p>}

      {cargandoPedidos ? (
        <p>Cargando pedidos del día...</p>
      ) : pedidos.length === 0 ? (
        <p>No hay pedidos registrados durante el día.</p>
      ) : (
        pedidos.map((pedido) => (
          <article key={pedido.id}>
            <h3>Pedido #{pedido.id}</h3>

            <p>
              Fecha: {new Date(pedido.fecha).toLocaleString('es-CL')}
            </p>

            <p>Hora de retiro: {pedido.hora_retiro}</p>
            <p>Estado: {pedido.estado}</p>
            <p>Total: {formatoPrecio(pedido.total)}</p>

            <h4>Productos:</h4>

            {pedido.detalles.map((detalle) => (
              <p key={detalle.id}>
                {detalle.producto_nombre} x {detalle.cantidad}
              </p>
            ))}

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
        ))
      )}
    </div>
  );
}

export default Encargado;
