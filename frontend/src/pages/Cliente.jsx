
import { useState } from 'react';
import Catalogo from '../components/Catalogo';
import api from '../services/api';
import HistorialPedidos from '../components/HistorialPedidos';

function Cliente() {
  const [carrito, setCarrito] = useState([]);
  const [mensaje, setMensaje] = useState('');
  const [horaRetiro, setHoraRetiro] = useState('');
  const [observacion, setObservacion] = useState('');
  const [procesando, setProcesando] = useState(false);

  const cantidadTotal = carrito.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  const totalPedido = carrito.reduce(
    (total, producto) =>
      total + producto.precio * producto.cantidad,
    0
  );

  const formatoPrecio = (precio) =>
    new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0,
    }).format(precio);

  const agregarAlCarrito = (producto) => {
    const existente = carrito.find(
      (item) => item.id === producto.id
    );

    if (existente && existente.cantidad >= producto.stock) {
      setMensaje('No hay más stock disponible.');
      return;
    }

    if (existente) {
      setCarrito(
        carrito.map((item) =>
          item.id === producto.id
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        )
      );
    } else {
      setCarrito([
        ...carrito,
        { ...producto, cantidad: 1 },
      ]);
    }

    setMensaje('');
  };

  const quitarDelCarrito = (id) => {
    setCarrito(
      carrito.filter((producto) => producto.id !== id)
    );
  };

  const confirmarPedido = async (e) => {
    e.preventDefault();

    if (carrito.length === 0) {
      setMensaje('Agrega productos antes de confirmar.');
      return;
    }

    try {
      setProcesando(true);
      setMensaje('');

      const respuesta = await api.post('pedidos/', {
        hora_retiro: horaRetiro,
        observacion: observacion,
        productos: carrito.map((producto) => ({
          producto: producto.id,
          cantidad: producto.cantidad,
        })),
      });

      setMensaje(
        `¡Pedido #${respuesta.data.id} creado correctamente!`
      );

      setCarrito([]);
      setHoraRetiro('');
      setObservacion('');

    } catch (error) {
      const datosError = error.response?.data;

      if (datosError) {
        const primerError = Object.values(datosError)[0];
        setMensaje(
          Array.isArray(primerError)
            ? primerError[0]
            : String(primerError)
        );
      } else {
        setMensaje('No se pudo confirmar el pedido.');
      }
    } finally {
      setProcesando(false);
    }
  };

  return (
    <div>
      <h1>Bienvenido a Cafetería Fiores</h1>

      <h2>Panel del cliente</h2>

      <p>Consulta nuestro catálogo y realiza tus pedidos.</p>

      <h2>Carrito ({cantidadTotal})</h2>

      {carrito.length === 0 ? (
        <p>Tu carrito está vacío.</p>
      ) : (
        carrito.map((producto) => (
          <div key={producto.id}>
            <p>
              {producto.nombre} - Cantidad: {producto.cantidad}
            </p>

            <p>
              Subtotal: {formatoPrecio(
                producto.precio * producto.cantidad
              )}
            </p>

            <button
              onClick={() => quitarDelCarrito(producto.id)}
            >
              Quitar
            </button>
          </div>
        ))
      )}

      <h3>Total: {formatoPrecio(totalPedido)}</h3>

      <form onSubmit={confirmarPedido}>
        <h3>Confirmar pedido</h3>

        <label>Hora de retiro:</label>
   
<input
  type="time"
  min="08:00"
  max="18:00"
  value={horaRetiro}
  onChange={(e) => {
    e.target.setCustomValidity('');
    setHoraRetiro(e.target.value);
  }}
  onInvalid={(e) => {
    e.target.setCustomValidity(
      'El horario permitido es entre las 08:00 y las 18:00.'
    )
  }}
  required
/>


        <br />

        <label>Observación:</label>

        <textarea
          value={observacion}
          onChange={(e) => setObservacion(e.target.value)}
          placeholder="Observaciones opcionales"
        />

        <br />

        <button
          type="submit"
          disabled={procesando || carrito.length === 0}
        >
          {procesando ? 'Confirmando...' : 'Confirmar pedido'}
        </button>
      </form>

      {mensaje && <p>{mensaje}</p>}

      <Catalogo agregarAlCarrito={agregarAlCarrito} />
      <HistorialPedidos />  
    </div>
  );
}

export default Cliente;
