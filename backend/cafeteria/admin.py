
from django.contrib import admin
from .models import Categoria, Producto, Pedido, DetallePedido


# Administración de categorías
@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('id', 'nombre', 'activa')
    search_fields = ('nombre',)
    list_filter = ('activa',)


# Administración de productos
@admin.register(Producto)
class ProductoAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'codigo', 'nombre',
        'categoria', 'precio', 'stock', 'disponible'
    )
    search_fields = ('codigo', 'nombre')
    list_filter = ('categoria', 'disponible')


# Mostrar los detalles dentro de cada pedido
class DetallePedidoInline(admin.TabularInline):
    model = DetallePedido
    extra = 0


# Administración de pedidos
@admin.register(Pedido)
class PedidoAdmin(admin.ModelAdmin):
    list_display = (
        'id', 'cliente', 'fecha',
        'hora_retiro', 'estado', 'total'
    )
    search_fields = ('cliente__username',)
    list_filter = ('estado', 'fecha')
    inlines = [DetallePedidoInline]
