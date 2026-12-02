from django.db import models

# Create your models here.


from django.db import models
from django.conf import settings


# ==========================================
# MODELO: CATEGORIA
# ==========================================

class Categoria(models.Model):

    nombre = models.CharField(max_length=50, unique=True)
    descripcion = models.TextField()
    activa = models.BooleanField(default=True)

    def __str__(self):
        return self.nombre


# ==========================================
# MODELO: PRODUCTO
# ==========================================

class Producto(models.Model):

    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.PROTECT,
        related_name='productos'
    )

    codigo = models.CharField(max_length=10, unique=True)
    nombre = models.CharField(max_length=100)
    precio = models.IntegerField()
    stock = models.IntegerField()
    disponible = models.BooleanField(default=True)
    creado = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f'{self.codigo} - {self.nombre}'


# ==========================================
# MODELO: PEDIDO
# ==========================================

class Pedido(models.Model):

    ESTADOS = [
    ('Pendiente', 'Pendiente'),
    ('En preparación', 'En preparación'),
    ('Listo', 'Listo'),
    ('Entregado', 'Entregado'),
    ('Cancelado', 'Cancelado'),
]

    cliente = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='pedidos'
    )

    fecha = models.DateTimeField(auto_now_add=True)
    hora_retiro = models.TimeField()
    estado = models.CharField(
        max_length=15,
        choices=ESTADOS,
        default='Pendiente'
    )
    total = models.IntegerField(default=0)
    observacion = models.TextField(blank=True)

    def __str__(self):
        return f'Pedido #{self.id} - {self.cliente}'


# ==========================================
# MODELO: DETALLE PEDIDO
# ==========================================

class DetallePedido(models.Model):

    pedido = models.ForeignKey(
        Pedido,
        on_delete=models.CASCADE,
        related_name='detalles'
    )

    producto = models.ForeignKey(
        Producto,
        on_delete=models.PROTECT,
        related_name='detalles_pedido'
    )

    cantidad = models.IntegerField()
    precio_unitario = models.IntegerField()
    subtotal = models.IntegerField()

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=['pedido', 'producto'],
                name='unico_producto_por_pedido'
            )
        ]

    def __str__(self):
        return f'{self.producto.nombre} x {self.cantidad}'
