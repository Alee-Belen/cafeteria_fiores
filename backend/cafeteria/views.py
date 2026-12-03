
from datetime import datetime, timedelta
from rest_framework import serializers

from django.db import transaction
from django.db.models.deletion import ProtectedError
from django.utils import timezone

from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission, SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response

from .models import Categoria, Producto, Pedido, DetallePedido
from .serializers import (
    CategoriaSerializer,
    ProductoSerializer,
    PedidoSerializer
)


# Consultar los datos del usuario que inició sesión
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def usuario_actual(request):
    usuario = request.user

    rol = 'encargado' if usuario.is_staff else 'cliente'

    return Response({
        'id': usuario.id,
        'username': usuario.username,
        'email': usuario.email,
        'rol': rol,
    })


# Los clientes pueden consultar.
# Solamente el encargado puede modificar.
class PermisoCatalogo(BasePermission):

    def has_permission(self, request, view):

        if not request.user or not request.user.is_authenticated:
            return False

        if request.method in SAFE_METHODS:
            return True

        return request.user.is_staff


# API de categorías
class CategoriaViewSet(viewsets.ModelViewSet):

    queryset = Categoria.objects.all()
    serializer_class = CategoriaSerializer
    permission_classes = [PermisoCatalogo]

    def destroy(self, request, *args, **kwargs):
        categoria = self.get_object()

        try:
            categoria.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)

        except ProtectedError:
            return Response(
                {'error': 'No se puede eliminar una categoría que tiene productos.'},
                status=status.HTTP_409_CONFLICT
            )


# API de productos
class ProductoViewSet(viewsets.ModelViewSet):

    queryset = Producto.objects.all()
    serializer_class = ProductoSerializer
    permission_classes = [PermisoCatalogo]

    def get_queryset(self):
        queryset = Producto.objects.all()

        nombre = self.request.query_params.get('nombre')
        codigo = self.request.query_params.get('codigo')
        categoria = self.request.query_params.get('categoria')
        disponible = self.request.query_params.get('disponible')

        if nombre:
            queryset = queryset.filter(nombre__icontains=nombre)

        if codigo:
            queryset = queryset.filter(codigo__icontains=codigo)

        if categoria:
            queryset = queryset.filter(categoria_id=categoria)

        if disponible is not None:
            queryset = queryset.filter(disponible=disponible.lower() == 'true')

        return queryset

    def destroy(self, request, *args, **kwargs):
        producto = self.get_object()

        try:
            producto.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)

        except ProtectedError:
            return Response(
                {'error': 'No se puede eliminar un producto que pertenece a un pedido.'},
                status=status.HTTP_409_CONFLICT
            )


# API para crear pedidos
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def crear_pedido(request):

    # El encargado no puede crear pedidos como cliente
    if request.user.is_staff:
        return Response(
            {'error': 'El encargado no puede realizar pedidos como cliente.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Obtener los datos enviados
    hora_retiro = request.data.get('hora_retiro')
    observacion = request.data.get('observacion', '')
    productos = request.data.get('productos')

    # Validar que se hayan enviado productos
    if not isinstance(productos, list) or not productos:
        return Response(
            {'productos': ['Debes agregar al menos un producto.']},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validar la hora de retiro
    try:
        hora_retiro = datetime.strptime(hora_retiro, '%H:%M').time()
    except (ValueError, TypeError):
        return Response(
            {'hora_retiro': ['Ingresa una hora válida en formato HH:MM.']},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Obtener la hora actual
    ahora = timezone.localtime()
    retiro = timezone.make_aware(
        datetime.combine(ahora.date(), hora_retiro),
        timezone.get_current_timezone()
    )

    # Validar el horario permitido
    if hora_retiro < datetime.strptime('08:00', '%H:%M').time() or hora_retiro > datetime.strptime('18:00', '%H:%M').time():
        return Response(
            {'hora_retiro': ['El horario de retiro debe ser entre 08:00 y 18:00.']},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validar los 20 minutos de anticipación
    if retiro < ahora + timedelta(minutes=20):
        return Response(
            {'hora_retiro': ['El retiro debe programarse con al menos 20 minutos de anticipación.']},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Validar las cantidades y productos
    total_unidades = 0
    productos_validos = []
    productos_agregados = set()

    for item in productos:

        # Validar que cada producto tenga el formato correcto
        if not isinstance(item, dict):
            return Response(
                {'productos': ['Cada producto debe contener sus datos correctamente.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        producto_id = item.get('producto')
        cantidad = item.get('cantidad')

        # Evitar productos repetidos
        if producto_id in productos_agregados:
            return Response(
                {'productos': ['No puedes agregar el mismo producto más de una vez.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        productos_agregados.add(producto_id)

        if not isinstance(cantidad, int) or isinstance(cantidad, bool) or cantidad <= 0:
            return Response(
                {'cantidad': ['La cantidad debe ser un número entero mayor que cero.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            producto = Producto.objects.get(id=producto_id)
        except (Producto.DoesNotExist, ValueError, TypeError):
            return Response(
                {'producto': [f'El producto {producto_id} no existe.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not producto.disponible:
            return Response(
                {'producto': [f'El producto {producto.nombre} no está disponible.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        if producto.stock < cantidad:
            return Response(
                {'stock': [f'No hay suficiente stock de {producto.nombre}.']},
                status=status.HTTP_400_BAD_REQUEST
            )

        total_unidades += cantidad
        productos_validos.append((producto, cantidad))

    # Validar máximo de 10 unidades
    if total_unidades > 10:
        return Response(
            {'cantidad': ['Un pedido no puede superar las 10 unidades.']},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Crear el pedido y descontar stock en una sola transacción
    try:
        with transaction.atomic():

            pedido = Pedido.objects.create(
                cliente=request.user,
                hora_retiro=hora_retiro,
                observacion=observacion
            )

            total = 0

            for producto, cantidad in productos_validos:

                producto = Producto.objects.select_for_update().get(
                    id=producto.id
                )

                if not producto.disponible or producto.stock < cantidad:
                    raise serializers.ValidationError(
                        {
                            'stock': [
                                f'No hay stock suficiente de {producto.nombre}.'
                            ]
                        }
                    )

                precio = producto.precio
                subtotal = precio * cantidad

                DetallePedido.objects.create(
                    pedido=pedido,
                    producto=producto,
                    cantidad=cantidad,
                    precio_unitario=precio,
                    subtotal=subtotal
                )

                producto.stock -= cantidad
                producto.save(update_fields=['stock'])

                total += subtotal

            pedido.total = total
            pedido.save(update_fields=['total'])

    except serializers.ValidationError as error:
        return Response(
            error.detail,
            status=status.HTTP_400_BAD_REQUEST
        )

    return Response(
        PedidoSerializer(pedido).data,
        status=status.HTTP_201_CREATED
    )


# API para consultar el historial de pedidos del cliente
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def mis_pedidos(request):

    # El encargado no utiliza el historial de clientes
    if request.user.is_staff:
        return Response(
            {'error': 'Esta consulta es solamente para clientes.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Buscar únicamente los pedidos del cliente autenticado
    pedidos = Pedido.objects.filter(
        cliente=request.user
    ).prefetch_related(
        'detalles__producto'
    ).order_by('-fecha')

    serializer = PedidoSerializer(pedidos, many=True)

    return Response(serializer.data, status=status.HTTP_200_OK)


# API para cancelar un pedido
@api_view(['POST'])
@permission_classes([IsAuthenticated])
def cancelar_pedido(request, pedido_id):

    # El encargado no puede cancelar pedidos como cliente
    if request.user.is_staff:
        return Response(
            {'error': 'El encargado no puede cancelar pedidos de clientes.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Buscar solamente pedidos del cliente autenticado
    try:
        pedido = Pedido.objects.get(
            id=pedido_id,
            cliente=request.user
        )
    except Pedido.DoesNotExist:
        return Response(
            {'error': 'El pedido no existe.'},
            status=status.HTTP_404_NOT_FOUND
        )

    # Solo se pueden cancelar pedidos pendientes
    if pedido.estado != 'Pendiente':
        return Response(
            {'error': 'Solamente se pueden cancelar pedidos pendientes.'},
            status=status.HTTP_400_BAD_REQUEST
        )

    # Cancelar y devolver el stock en una transacción
    with transaction.atomic():

        pedido = Pedido.objects.select_for_update().get(
            id=pedido.id
        )

        if pedido.estado != 'Pendiente':
            return Response(
                {'error': 'El pedido ya no se encuentra pendiente.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        for detalle in pedido.detalles.all():

            producto = Producto.objects.select_for_update().get(
                id=detalle.producto_id
            )

            producto.stock += detalle.cantidad
            producto.save(update_fields=['stock'])

        pedido.estado = 'Cancelado'
        pedido.save(update_fields=['estado'])

    return Response(
        {'mensaje': 'Pedido cancelado y stock devuelto correctamente.'},
        status=status.HTTP_200_OK
    )


# API para consultar los pedidos del día (encargado)
@api_view(['GET'])
@permission_classes([IsAuthenticated])
def pedidos_del_dia(request):

    # Solamente el encargado puede consultar
    if not request.user.is_staff:
        return Response(
            {'error': 'No tienes permiso para consultar estos pedidos.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Consultar los pedidos realizados durante el día actual
    pedidos = Pedido.objects.filter(
        fecha__date=timezone.localdate()
    ).prefetch_related(
        'detalles__producto'
    ).order_by('-fecha')

    # Permitir filtrar por estado
    estado = request.query_params.get('estado')

    if estado:
        pedidos = pedidos.filter(estado=estado)

    serializer = PedidoSerializer(pedidos, many=True)

    return Response(serializer.data, status=status.HTTP_200_OK)


# API para cambiar el estado de un pedido (encargado)
@api_view(['PATCH'])
@permission_classes([IsAuthenticated])
def cambiar_estado_pedido(request, pedido_id):

    # Solamente el encargado puede cambiar estados
    if not request.user.is_staff:
        return Response(
            {'error': 'No tienes permiso para cambiar el estado.'},
            status=status.HTTP_403_FORBIDDEN
        )

    # Definir el orden de los estados
    siguiente_estado = {
        'Pendiente': 'En preparación',
        'En preparación': 'Listo',
        'Listo': 'Entregado'
    }

    nuevo_estado = request.data.get('estado')

    # Buscar y actualizar el pedido dentro de una transacción
    with transaction.atomic():

        try:
            pedido = Pedido.objects.select_for_update().get(id=pedido_id)
        except Pedido.DoesNotExist:
            return Response(
                {'error': 'El pedido no existe.'},
                status=status.HTTP_404_NOT_FOUND
            )

        # Comprobar que sea el siguiente estado permitido
        if siguiente_estado.get(pedido.estado) != nuevo_estado:
            return Response(
                {'error': 'No se puede saltar ni retroceder estados.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        pedido.estado = nuevo_estado
        pedido.save(update_fields=['estado'])

    return Response(
        PedidoSerializer(pedido).data,
        status=status.HTTP_200_OK
    )
