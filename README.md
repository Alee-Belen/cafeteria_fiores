# Cafetería Fiores

## Descripción del proyecto

Cafetería Fiores es una aplicación web diseñada para facilitar la gestión de una cafetería. Permite administrar productos, categorías y pedidos mediante una API RESTful y una interfaz desarrollada con React.

El sistema cuenta con dos tipos de usuarios: clientes y encargados. Los clientes pueden consultar el catálogo, realizar pedidos, revisar su historial y cancelar pedidos pendientes. Por otra parte, los encargados pueden administrar productos y categorías, consultar los pedidos y actualizar sus estados.

## Tecnologías utilizadas

- Python
- Django
- Django REST Framework
- SQLite para desarrollo local
- PostgreSQL para producción
- React
- JavaScript
- JWT para autenticación
- Vite
- Git y GitHub
- Render
- Vercel
- Neon para la base de datos de producción

## Requisitos previos

Para ejecutar el proyecto en un entorno local se necesita tener instalado:

- Python 3.14 o una versión compatible.
- Node.js y npm.
- Git.
- Visual Studio Code (opcional).

## Clonar el repositorio

Ejecutar los siguientes comandos en una terminal:

```bash
git clone https://github.com/Alee-Belen/cafeteria_fiores.git
cd cafeteria_fiores
```

## Configuración de variables de entorno

Crear un archivo llamado `.env` en la carpeta principal del proyecto (`cafeteria_fiores`).

Agregar la siguiente configuración para el entorno local:

```env
SECRET_KEY=tu_clave_secreta
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
CSRF_TRUSTED_ORIGINS=
DB_NAME=db.sqlite3
```

Cada persona debe utilizar su propia clave secreta.

**Importante:** el archivo `.env` contiene información privada y no debe subirse al repositorio de GitHub.

En producción, las variables de entorno se configuran directamente en el servicio de Render.

## Instalación del backend

1. Crear el entorno virtual desde la carpeta principal:

```bash
python -m venv venv
```

2. Activar el entorno virtual en Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

3. Instalar las dependencias:

```bash
pip install -r requirements.txt
```

4. Aplicar las migraciones de la base de datos:

```bash
python backend/manage.py migrate
```

## Instalación del frontend

1. Abrir una segunda terminal desde la carpeta principal del proyecto.

2. Ingresar a la carpeta del frontend:

```bash
cd frontend
```

3. Instalar las dependencias:

```bash
npm install
```

## Ejecución del proyecto

Para ejecutar la aplicación se deben iniciar el backend y el frontend por separado.

### Iniciar el backend

Desde la carpeta principal del proyecto, con el entorno virtual activado, ejecutar:

```bash
python backend/manage.py runserver
```

El backend estará disponible en:

```text
http://127.0.0.1:8000/
```

### Iniciar el frontend

Desde la carpeta `frontend`, ejecutar:

```bash
npm run dev
```

El frontend estará disponible normalmente en:

```text
http://localhost:5173/
```

**Importante:** ambos servidores deben permanecer ejecutándose en sus respectivas terminales mientras se utiliza la aplicación.

## Enlaces públicos

La aplicación se encuentra desplegada en los siguientes servicios:

- **Frontend (Vercel):** https://cafeteria-fiores.vercel.app/
- **Backend (Render):** https://cafeteria-fiores.onrender.com/
- **API REST:** https://cafeteria-fiores.onrender.com/api/
- **Base de datos:** PostgreSQL alojada en Neon.

## Usuarios de prueba

El sistema cuenta con dos tipos de usuarios para probar las funcionalidades según el rol:

| Usuario | Rol |
|---|---|
| encargado | Encargado |
| cliente1 | Cliente |
| cliente2 | Cliente |

Las credenciales de prueba deben compartirse de forma privada y no publicarse en el repositorio.

## Uso de Inteligencia Artificial

Se utilizó ChatGPT como apoyo durante el desarrollo del proyecto. La IA ayudó a explicar conceptos, orientar la implementación del código, revisar errores y proponer pruebas.

### Punto 1: Configuración inicial y datos de prueba

**Resumen del prompt:**

Solicité ayuda para configurar el entorno de desarrollo, organizar el proyecto Django, instalar las dependencias necesarias y preparar los datos iniciales de la cafetería.

**Respuesta de la IA:**

Entregó instrucciones paso a paso para configurar Django, preparar las variables de entorno, configurar la base de datos y crear datos de prueba con categorías, productos y usuarios.

### Punto 2: Autenticación y autorización

**Resumen del prompt:**

Solicité ayuda para implementar la autenticación mediante JWT y diferenciar los permisos de clientes y encargados.

**Respuesta de la IA:**

Explicó cómo configurar los tokens de acceso y actualización, proteger las rutas de la API y obtener los datos del usuario autenticado junto con su rol.

### Punto 3: API RESTful de categorías y productos

**Resumen del prompt:**

Solicité ayuda para implementar los endpoints RESTful para administrar categorías y productos, incluyendo operaciones CRUD, filtros y validaciones.

**Respuesta de la IA:**

Proporcionó orientación para crear los serializadores y las vistas de categorías y productos, validar códigos, precios y stock, controlar los permisos y manejar errores al eliminar registros relacionados.

### Punto 4: Gestión de pedidos

**Resumen del prompt:**

Solicité ayuda para implementar la gestión de pedidos, considerando las reglas de negocio, las cantidades permitidas, los horarios de retiro, el cálculo de totales y el control del stock.

**Respuesta de la IA:**

Me orientó en la creación de los modelos, serializadores, vistas y rutas para gestionar los pedidos. También me ayudó a implementar las validaciones, el cálculo de totales, el control del stock y los permisos según el rol del usuario.

Se verificó la creación de pedidos, el cálculo de los totales, el descuento y la devolución del stock, las restricciones de horario y anticipación, el límite de unidades, la disponibilidad de productos y los permisos según el rol del usuario. También se comprobó que los pedidos no puedan avanzar o retroceder incorrectamente entre estados.

### Punto 5: Autenticación y navegación en React

**Resumen del prompt:**

Solicité ayuda para implementar el inicio de sesión en React utilizando tokens JWT, la protección de rutas según el rol del usuario y la navegación para clientes y encargados.

**Respuesta de la IA:**

Proporcionó orientación para implementar la autenticación con JWT, el envío y renovación automática de tokens, las rutas protegidas según el rol del usuario, los mensajes de acceso denegado y la opción de cerrar sesión.

### Punto 6: Funcionalidades de clientes y encargados

**Resumen del prompt:**

Solicité ayuda para implementar las funcionalidades del cliente y del encargado, incluyendo el catálogo de productos, el carrito de compras, la gestión de pedidos y la administración de productos.

**Respuesta de la IA:**

Proporcionó orientación para implementar la búsqueda y filtros del catálogo, el carrito, la confirmación e historial de pedidos, la cancelación de pedidos pendientes, la creación, edición y eliminación de productos, la actualización de estados de pedidos y la visualización de errores de validación.

### Punto 7: Despliegue de la aplicación

**Resumen del prompt:**

Solicité ayuda para publicar el backend y el frontend de Cafetería Fiores en servicios gratuitos, configurar la conexión con la base de datos, solucionar problemas de despliegue y comprobar que la aplicación funcionara correctamente en línea.

**Respuesta de la IA:**

Proporcionó instrucciones paso a paso para desplegar el backend en Render, conectar la base de datos Neon y publicar el frontend en Vercel. También orientó la configuración de las variables de entorno, CORS, `DEBUG=False` y los comandos necesarios para construir y ejecutar el backend.

Se comprobó el funcionamiento del inicio de sesión para clientes y encargados, la conexión entre el frontend y el backend, el catálogo y la gestión de pedidos.

## API REST – Endpoints disponibles

| Método | Endpoint | Función |
|---|---|---|
| POST | `/api/auth/login/` | Iniciar sesión y obtener tokens JWT. |
| POST | `/api/auth/refresh/` | Renovar el token. |
| GET | `/api/me/` | Consultar los datos del usuario autenticado. |
| GET, POST | `/api/categorias/` | Consultar y crear categorías. |
| GET, POST | `/api/productos/` | Consultar y crear productos. |
| GET, PUT, PATCH, DELETE | `/api/categorias/{id}/` | Consultar, modificar y eliminar una categoría. |
| GET, PUT, PATCH, DELETE | `/api/productos/{id}/` | Consultar, modificar y eliminar un producto. |
| POST | `/api/pedidos/` | Crear un pedido. |
| GET | `/api/mis-pedidos/` | Consultar el historial del cliente. |
| POST | `/api/cancelar-pedido/{pedido_id}/` | Cancelar un pedido pendiente. |
| GET | `/api/pedidos-del-dia/` | Consultar los pedidos del día como encargado. |
| PATCH | `/api/pedidos/{pedido_id}/estado/` | Cambiar el estado de un pedido. |

---

**Proyecto:** Cafetería Fiores  
**Repositorio:** https://github.com/Alee-Belen/cafeteria_fiores.git  
**Frontend:** Vercel  
https://cafeteria-fiores.vercel.app/login
**Backend:** Render