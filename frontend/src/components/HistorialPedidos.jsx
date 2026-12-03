import { useEffect, useState } from 'react';
import api from '../services/api';

function HistorialPedidos() {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [mensaje, setMensaje] = useState('');
  const [procesando, setProcesando] = useState(null);

  const cargarPedidos = async () => {
    try {
      setCargando(true);
      setMensaje('');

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
  }, []);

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

      setMensaje(respuesta.data.mensaje);
      await cargarPedidos();

    } catch (error) {
      setMensaje(
        error.response?.data?.error ||
        'No se pudo cancelar el pedido.'
      );
    } finally {
      setProcesando(null);
    }
  };

  if (cargando) {
    return <p>Cargando historial...</p>;
  }

  return (
    <section>
      <h2>Historial de pedidos</h2>

      {mensaje && <p>{mensaje}</p>}

      {pedidos.length === 0 ? (
        <p>Todavía no tienes pedidos.</p>
      ) : (
        pedidos.map((pedido) => (
          <article key={pedido.id}>
            <h3>Pedido #{pedido.id}</h3>

            <p>
              Fecha: {new Date(pedido.fecha).toLocaleString('es-CL')}
            </p>

            <p>Hora de retiro: {pedido.hora_retiro}</p>

            <p>Estado: {pedido.estado}</p>

            <p>
              Total: {new Intl.NumberFormat('es-CL', {
                style: 'currency',
                currency: 'CLP',
                maximumFractionDigits: 0,
              }).format(pedido.total)}
            </p>

            <h4>Productos:</h4>

            {pedido.detalles.map((detalle) => (
              <p key={detalle.id}>
                {detalle.producto_nombre} x {detalle.cantidad}
              </p>
            ))}

            {pedido.estado === 'Pendiente' && (
              <button
                onClick={() => cancelarPedido(pedido.id)}
                disabled={procesando === pedido.id}
              >
                {procesando === pedido.id
                  ? 'Cancelando...'
                  : 'Cancelar pedido'}
              </button>
            )}
          </article>
        ))
      )}
    </section>
  );
}

export default HistorialPedidos;
