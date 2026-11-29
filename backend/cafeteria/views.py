
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def usuario_actual(request):
    usuario = request.user

    # Determinar el rol según si es encargado o cliente
    rol = 'encargado' if usuario.is_staff else 'cliente'

    return Response({
        'id': usuario.id,
        'username': usuario.username,
        'email': usuario.email,
        'rol': rol,
    })
