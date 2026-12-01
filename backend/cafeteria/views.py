
from django.db.models.deletion import ProtectedError

from rest_framework import viewsets, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import BasePermission, SAFE_METHODS, IsAuthenticated
from rest_framework.response import Response

from .models import Categoria, Producto
from .serializers import CategoriaSerializer, ProductoSerializer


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
