
import re
from rest_framework import serializers
from .models import Categoria, Producto, Pedido, DetallePedido


# Serializador para las categorías
class CategoriaSerializer(serializers.ModelSerializer):

    class Meta:
        model = Categoria
        fields = '__all__'


# Serializador para los productos
class ProductoSerializer(serializers.ModelSerializer):

    class Meta:
        model = Producto
        fields = '__all__'
        read_only_fields = ('id', 'creado')

    def validate_codigo(self, value):
        if not re.fullmatch(r'CAF-\d{3}', value):
            raise serializers.ValidationError(
                'El código debe tener el formato CAF-000.'
            )
        return value

    def validate_precio(self, value):
        if value < 100 or value > 20000:
            raise serializers.ValidationError(
                'El precio debe estar entre 100 y 20000.'
            )
        return value

    def validate_stock(self, value):
        if value < 0:
            raise serializers.ValidationError(
                'El stock no puede ser negativo.'
            )
        return value


# Serializador para los detalles de un pedido
class DetallePedidoSerializer(serializers.ModelSerializer):

    producto_nombre = serializers.CharField(
        source='producto.nombre',
        read_only=True
    )

    class Meta:
        model = DetallePedido
        fields = [
            'id',
            'producto',
            'producto_nombre',
            'cantidad',
            'precio_unitario',
            'subtotal'
        ]
        read_only_fields = [
            'id',
            'precio_unitario',
            'subtotal'
        ]


# Serializador para los pedidos
class PedidoSerializer(serializers.ModelSerializer):

    detalles = DetallePedidoSerializer(many=True, read_only=True)

    class Meta:
        model = Pedido
        fields = [
            'id',
            'cliente',
            'fecha',
            'hora_retiro',
            'estado',
            'total',
            'observacion',
            'detalles'
        ]
        read_only_fields = [
            'id',
            'cliente',
            'fecha',
            'estado',
            'total'
        ]
