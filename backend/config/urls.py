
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
]
