# Avanzar Créditos y Libranzas

El proyecto está separado en dos aplicaciones independientes:

- `frontend/`: sitio estático (HTML, CSS, imágenes y JavaScript), desplegable en cualquier hosting estático.
- `backend/`: API REST de Node.js/Express, organizada en configuración, rutas, controladores, middleware y servicios.

## Desarrollo local

Se requiere Node.js 20 o superior.

1. Instala las dependencias de la API: `cd backend` y `npm install`.
2. Copia `backend/.env.example` a `backend/.env` y configura SMTP.
3. Inicia la API desde `backend/` con `npm start`.
4. Sirve la carpeta `frontend/` con un servidor estático (por ejemplo, VS Code Live Server en `http://localhost:5500`).
5. `frontend/js/config.js` configura automáticamente la API en `http://localhost:3000` al abrir el frontend desde `localhost` o `127.0.0.1`. En producción, déjala vacía si frontend y API comparten origen o configúrala con la URL pública del backend, por ejemplo `https://api.ejemplo.com`.
6. Configura `FRONTEND_ORIGINS=http://localhost:5500` en `backend/.env` para desarrollo.

La API ofrece `POST /api/contact` y `GET /api/health`. Los correos del formulario se entregan a `sebastian.bedoya965@gmail.com` de forma predeterminada; puedes cambiar el destinatario con `CONTACT_RECIPIENT`. El frontend confirma el envío solo después de que SMTP acepta el mensaje.

## Organización de recursos multimedia

Los recursos visuales están en `frontend/img/`, siguiendo la clasificación por páginas del material de referencia:

- `00 - Interfaz/`: logotipo, iconos sociales y controles de navegación; incluye `Menu/` y `Botones sistema/`.
- `01 - Inicio/`: banner, beneficios, publicaciones destacadas y botones de la página principal.
- `02 - Quienes Somos/`: banner e ilustraciones institucionales.
- `03 - Productos y Servicios/`: banner, iconos de productos y botones.
- `04 - Blog y Noticias/`: imágenes de publicaciones y botones.
- `05 - Contactenos/`: banner, iconos de contacto y mapa.

Los iconos compartidos se incluyen en las carpetas de las páginas donde se utilizan. Se conservan también los recursos que ya usaba el sitio y que no aparecen en la referencia. Hay 128 imágenes PNG locales; actualmente no hay archivos independientes de audio ni de video.

## Despliegue

Despliega `frontend/` como sitio estático y ejecuta `backend/` en un hosting compatible con Node.js 20+. Configura `FRONTEND_ORIGINS` con el origen HTTPS exacto del frontend y establece las variables SMTP como secretos del hosting. Configura la URL pública de la API en `frontend/js/config.js`.

Para Gmail, activa la verificación en dos pasos y crea una contraseña de aplicación para la cuenta emisora. Guárdala en `SMTP_PASS`; nunca uses la contraseña normal ni publiques archivos `.env`. `.gitignore` excluye archivos `.env` en todos los subdirectorios.

## Verificación

Desde `backend/`, ejecuta `npm test` para las pruebas de validación del formulario. La API limita los envíos, restringe CORS a los orígenes configurados, limita el tamaño del JSON y valida todos los campos antes de enviar.
