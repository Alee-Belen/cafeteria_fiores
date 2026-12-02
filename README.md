## Uso de Inteligencia Artificial

Utilice ChatGPT como apoyo durante el desarrollo del proyecto. La IA ayudó a explicar los conceptos, orientar la implementación del código, revisar errores y proponer pruebas.

### Punto 1: Configuración inicial y datos de prueba

**Resumen del prompt:**

Solicite ayuda para configurar el entorno de desarrollo, organizar el proyecto Django, instalar las dependencias necesarias y preparar los datos iniciales de la cafetería.

**Respuesta de la IA:**

Entregó instrucciones paso a paso para configurar Django, preparar las variables de entorno, configurar la base de datos y crear datos de prueba con categorías, productos y usuarios.

### Punto 2: Autenticación y autorización

**Resumen del prompt:**

Solicite ayuda para implementar la autenticación mediante JWT y diferenciar los permisos de clientes y encargados.

**Respuesta de la IA:**

Explicó cómo configurar los tokens de acceso y actualización, proteger las rutas de la API y obtener los datos del usuario autenticado junto con su rol.

### Punto 3: API RESTful de categorías y productos

**Resumen del prompt:**

Solicite ayuda para implementar los endpoints RESTful para administrar categorías y productos, incluyendo operaciones CRUD, filtros y validaciones.

**Respuesta de la IA:**

Proporcionó orientación para crear los serializadores y las vistas de categorías y productos, validar códigos, precios y stock, controlar los permisos y manejar errores al eliminar registros relacionados.

### Punto 4: Gestión de pedidos

**Resumen del prompt:**

Solicité ayuda para implementar la gestión de pedidos, considerando las reglas de negocio, las cantidades permitidas, los horarios de retiro, el cálculo de totales y el control del stock.

**Respuesta de la IA:**

Me orientó en la creación de los modelos, serializadores, vistas y rutas para gestionar los pedidos. También me ayudó a implementar las validaciones, el cálculo de totales, el control del stock y los permisos según el rol del usuario.

Se verificó la creación de pedidos, el cálculo de los totales, el descuento y la devolución del stock, las restricciones de horario y anticipación, el límite de unidades, la disponibilidad de productos y los permisos según el rol. También se comprobó que los pedidos no puedan avanzar o retroceder incorrectamente entre estados.


## Punto 5: Autenticación y navegación en React

Implemente el inicio de sesión con mensajes de error cuando las credenciales son incorrectas.

El sistema utiliza tokens JWT, los envía automáticamente en las peticiones y renueva el token de acceso cuando vence.

También se implementaron rutas protegidas para clientes y encargados, mostrando un mensaje de acceso denegado cuando un cliente intenta ingresar al panel del encargado.

El menú muestra el nombre del usuario, su rol y la opción para cerrar sesión.

Cuando la renovación del token falla, el sistema elimina los tokens y devuelve al usuario al inicio de sesión.
