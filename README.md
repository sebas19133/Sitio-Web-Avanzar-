# Avanzar Créditos y Libranzas

## Ejecutar el sitio y el backend

Se requiere Node.js 20 o superior.

1. Instala las dependencias con `npm install`.
2. Copia `.env.example` a `.env`.
3. Completa las variables SMTP en `.env` con una cuenta autorizada para enviar correo.
4. Inicia el servidor con `npm start` y abre `http://localhost:3000`.

El formulario entrega los mensajes a `credilibranza.avanzar@gmail.com`. La respuesta de éxito aparece únicamente cuando el servidor SMTP acepta el correo; si faltan credenciales o falla el envío, la página informa que no se pudo enviar.

## Configuración de Gmail

Para usar `smtp.gmail.com`, activa la verificación en dos pasos en la cuenta que enviará los correos y crea una contraseña de aplicación. Configura esa contraseña en `SMTP_PASS`, no la contraseña habitual de Gmail. Nunca publiques ni compartas el archivo `.env`; en producción configura estos valores como variables secretas del hosting.

Si el hosting no permite ejecutar una aplicación Node.js, será necesario desplegar este backend en un proveedor que lo permita y configurar el sitio para que `/api/contact` se dirija a este servidor bajo el mismo dominio.
