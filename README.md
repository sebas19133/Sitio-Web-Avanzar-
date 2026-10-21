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
5. `frontend/js/config.js` contiene la URL de la API. Déjala vacía para usar la misma ruta/origen o configúrala con la URL base del backend, por ejemplo `https://api.ejemplo.com`.
6. Configura `FRONTEND_ORIGINS=http://localhost:5500` en `backend/.env` para desarrollo.

La API ofrece `POST /api/contact` y `GET /api/health`. Los correos se entregan a `credilibranza.avanzar@gmail.com`. El frontend confirma el envío solo después de que SMTP acepta el mensaje.

## Despliegue

Despliega `frontend/` como sitio estático y ejecuta `backend/` en un hosting compatible con Node.js 20+. Configura `FRONTEND_ORIGINS` con el origen HTTPS exacto del frontend y establece las variables SMTP como secretos del hosting. Configura la URL pública de la API en `frontend/js/config.js`.

Para Gmail, activa la verificación en dos pasos y crea una contraseña de aplicación para la cuenta emisora. Guárdala en `SMTP_PASS`; nunca uses la contraseña normal ni publiques archivos `.env`. `.gitignore` excluye archivos `.env` en todos los subdirectorios.

## Verificación

Desde `backend/`, ejecuta `npm test` para las pruebas de validación del formulario. La API limita los envíos, restringe CORS a los orígenes configurados, limita el tamaño del JSON y valida todos los campos antes de enviar.
