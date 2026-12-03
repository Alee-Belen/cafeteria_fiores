
import { useEffect, useState } from 'react';
import api from '../services/api';
import './HistorialPedidos.css';

function HistorialPedidos({ actualizar, alCancelar }) {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [procesando, setProcesando] = useState(null);

  const cargarPedidos = async () => {
    try {
      setCargando(true);

      const respuesta = await api.get('mis-pedidos/');
      setPedidos(respuesta.data);

    } catch (error) {
      setMensaje('No se pudo cargar el historial de pedidos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPedidos();
  }, [actualizar]);

  const cancelarPedido = async (pedidoId) => {
    const confirmar = window.confirm(
      `¿Estás seguro de cancelar el pedido #${pedidoId}?`
    );

    if (!confirmar) return;

    try {
      setProcesando(pedidoId);
      setMensaje('');

      const respuesta = await api.post(
        `cancelar-pedido/${pedidoId}/`
      );

      await cargarPedidos();
      setMensaje(respuesta.data.mensaje);

      if (alCancelar) {
        alCancelar();
      }

    } catch (error) {
      setMensaje(
        error.response?.data?.error ||
        'No se pudo cancelar el pedido.'
      );
    } finally {
      setProcesando(null);
    }
  };

  const formatoPrecio = (precio) =>
    new Intl.NumberFormat('es-CL', {
      style: 'currency',
      currency: 'CLP',
      maximumFractionDigits: 0,
    }).format(precio);

  if (cargando) {
    return (
      <p className="historial-mensaje">
        Cargando historial...
      </p>
    );
  }

  return (
    <section className="historial-contenedor">

      {mensaje && (
        <p className="historial-mensaje">{mensaje}</p>
      )}

      {pedidos.length === 0 ? (
        <p className="historial-mensaje">
          Todavía no tienes pedidos.
        </p>
      ) : (
        <div className="historial-lista">

          {pedidos.map((pedido) => (
            <article
              className="historial-tarjeta"
              key={pedido.id}
            >
              <h3>Pedido #{pedido.id}</h3>

              <p className="historial-dato">
                Fecha: {new Date(pedido.fecha).toLocaleString('es-CL')}
              </p>

              <p className="historial-dato">
                Hora de retiro: {pedido.hora_retiro}
              </p>

              <span className="historial-estado">
                {pedido.estado}
              </span>

              <div className="historial-productos">
                <h4>Productos</h4>

                {pedido.detalles.map((detalle) => (
                  <p key={detalle.id}>
                    {detalle.producto_nombre} x {detalle.cantidad}
                  </p>
                ))}
              </div>

              <p className="historial-total">
                Total: {formatoPrecio(pedido.total)}
              </p>

              {pedido.estado === 'Pendiente' && (
                <button
                  className="historial-cancelar"
                  onClick={() => cancelarPedido(pedido.id)}
                  disabled={procesando === pedido.id}
                >
                  {procesando === pedido.id
                    ? 'Cancelando...'
                    : 'Cancelar pedido'}
                </button>
              )}

            </article>
          ))}

        </div>
      )}

    </section>
  );
}

export default HistorialPedidos;
