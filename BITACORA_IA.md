## Errores de la IA detectados y soluciones

### Error 1: Configuración de la variable DATABASE_URL

**Error detectado:**

La IA entregó instrucciones para ejecutar comandos de Django sin comprobar primero que la variable DATABASE_URL estuviera cargada correctamente. Esto provocó problemas al conectarse a la base de datos Neon.

**Cómo se solucionó:**

Se revisó la configuración de las variables de entorno y se cargó DATABASE_URL desde .env.production antes de ejecutar los comandos de Django.

### Error 2: Problema con la paginación del catálogo

**Error detectado:**

La IA inicialmente no consideró que Django REST Framework tenía configurada una paginación de 10 productos por página. Por eso, el catálogo del cliente mostraba menos productos que el panel del encargado.

**Cómo se solucionó:**

Se revisó la configuración de PAGE_SIZE y se modificó el componente Catalogo.jsx para recorrer las páginas siguientes y cargar todos los productos.

### Error 3: Configuración incorrecta de CORS

**Error detectado:**

La configuración inicial de CORS no permitía correctamente la comunicación entre el frontend publicado en Vercel y el backend alojado en Render.

**Cómo se solucionó:**

Se revisó settings.py, se agregó la URL del frontend a CORS_ALLOWED_ORIGINS y se comprobó que CorsMiddleware estuviera ubicado correctamente.