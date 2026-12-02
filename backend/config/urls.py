
from django.contrib import admin
from django.urls import path, include

from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from cafeteria.views import (
    usuario_actual,
    CategoriaViewSet,
    ProductoViewSet,
    mis_pedidos,
    crear_pedido,
    cancelar_pedido,
    pedidos_del_dia,
    cambiar_estado_pedido,
)


# Rutas automáticas de la API REST
router = DefaultRouter()
router.register('categorias', CategoriaViewSet)
router.register('productos', ProductoViewSet)


urlpatterns = [
    path('admin/', admin.site.urls),

    # Autenticación JWT
    path(
        'api/auth/login/',
        TokenObtainPairView.as_view(),
        name='token_obtain_pair'
    ),
    path(
        'api/auth/refresh/',
        TokenRefreshView.as_view(),
        name='token_refresh'
    ),

    # Datos del usuario autenticado
    path('api/me/', usuario_actual, name='usuario_actual'),

    # Categorías y productos
    path('api/', include(router.urls)),

    path('api/pedidos/', crear_pedido, name='crear_pedido'),

    path('api/cancelar-pedido/<int:pedido_id>/', cancelar_pedido, name='cancelar_pedido'),
    path('api/mis-pedidos/', mis_pedidos, name='mis_pedidos'),
    path('api/pedidos-del-dia/', pedidos_del_dia, name='pedidos_del_dia'),
   path('api/pedidos/<int:pedido_id>/estado/', cambiar_estado_pedido, name='cambiar_estado_pedido'),
]
