
import re
from rest_framework import serializers
from .models import Categoria, Producto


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

    # Validar el formato del código
    def validate_codigo(self, value):
        if not re.fullmatch(r'CAF-\d{3}', value):
            raise serializers.ValidationError(
                'El código debe tener el formato CAF-000.'
            )
        return value

    # Validar el precio
    def validate_precio(self, value):
        if value < 100 or value > 20000:
            raise serializers.ValidationError(
                'El precio debe estar entre 100 y 20000.'
            )
        return value

    # Validar el stock
    def validate_stock(self, value):
        if value < 0:
            raise serializers.ValidationError(
                'El stock no puede ser negativo.'
            )
        return value
