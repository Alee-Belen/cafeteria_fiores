
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from django.contrib.auth.models import Permission

from cafeteria.models import Categoria, Producto


class Command(BaseCommand):
    help = 'Carga las categorías, productos y usuarios de prueba'

    def handle(self, *args, **options):

        # 1. Crear las cuatro categorías
        categorias = [
            ('Cafés', 'Cafés calientes y preparados'),
            ('Bebidas frías', 'Bebidas frías y refrescantes'),
            ('Sándwiches', 'Sándwiches y alimentos salados'),
            ('Pastelería', 'Productos dulces y de pastelería'),
        ]

        categorias_creadas = {}

        for nombre, descripcion in categorias:
            categoria, creado = Categoria.objects.update_or_create(
                nombre=nombre,
                defaults={
                    'descripcion': descripcion,
                    'activa': True,
                }
            )
            categorias_creadas[nombre] = categoria

        # 2. Crear los veinte productos
        productos = [
            ('CAF-001', 'Espresso', 'Cafés', 1800, 20, True),
            ('CAF-002', 'Americano', 'Cafés', 2200, 15, True),
            ('CAF-003', 'Capuchino', 'Cafés', 2800, 12, True),
            ('CAF-004', 'Latte', 'Cafés', 3000, 10, True),
            ('CAF-005', 'Mocaccino', 'Cafés', 3200, 0, True),
            ('CAF-006', 'Chocolate caliente', 'Cafés', 2500, 8, True),

            ('CAF-007', 'Limonada', 'Bebidas frías', 2200, 15, True),
            ('CAF-008', 'Jugo de naranja', 'Bebidas frías', 2500, 10, True),
            ('CAF-009', 'Té helado', 'Bebidas frías', 2000, 12, True),
            ('CAF-010', 'Agua mineral', 'Bebidas frías', 1500, 20, True),
            ('CAF-011', 'Frappé', 'Bebidas frías', 3500, 7, True),

            ('CAF-012', 'Sándwich de pollo', 'Sándwiches', 4500, 10, True),
            ('CAF-013', 'Sándwich vegetariano', 'Sándwiches', 4200, 8, True),
            ('CAF-014', 'Sándwich de jamón y queso', 'Sándwiches', 3800, 12, True),
            ('CAF-015', 'Tostadas', 'Sándwiches', 2500, 15, True),
            ('CAF-016', 'Panini', 'Sándwiches', 4800, 6, True),

            ('CAF-017', 'Brownie', 'Pastelería', 2200, 10, True),
            ('CAF-018', 'Cheesecake', 'Pastelería', 3500, 8, True),
            ('CAF-019', 'Muffin', 'Pastelería', 1800, 14, True),
            ('CAF-020', 'Torta especial', 'Pastelería', 5000, 5, False),
        ]

        for codigo, nombre, categoria, precio, stock, disponible in productos:
            Producto.objects.update_or_create(
                codigo=codigo,
                defaults={
                    'nombre': nombre,
                    'categoria': categorias_creadas[categoria],
                    'precio': precio,
                    'stock': stock,
                    'disponible': disponible,
                }
            )

        # 3. Crear un encargado y dos clientes
        Usuario = get_user_model()

        usuarios = [
            ('encargado', 'encargado@fiores.cl', True),
            ('cliente1', 'cliente1@fiores.cl', False),
            ('cliente2', 'cliente2@fiores.cl', False),
        ]

        encargado = None

        for username, email, es_encargado in usuarios:
            usuario, creado = Usuario.objects.get_or_create(
                username=username,
                defaults={
                    'email': email,
                    'is_staff': es_encargado,
                    'is_superuser': False,
                }
            )

            usuario.email = email
            usuario.is_staff = es_encargado
            usuario.is_superuser = False

            if creado:
                usuario.set_unusable_password()

            usuario.save()

            if es_encargado:
                encargado = usuario

        # Dar permisos de administración del catálogo al encargado
        permisos = Permission.objects.filter(
            content_type__app_label='cafeteria'
        )
        encargado.user_permissions.set(permisos)

        # 4. Mostrar resultado
        self.stdout.write(
            self.style.SUCCESS('Datos de prueba cargados correctamente.')
        )
        self.stdout.write(f'Categorías: {Categoria.objects.count()}')
        self.stdout.write(f'Productos: {Producto.objects.count()}')
        self.stdout.write(f'Usuarios: {Usuario.objects.count()}')
        self.stdout.write('Encargado: encargado')
        self.stdout.write('Clientes: cliente1 y cliente2')
