
# 🚀 Manual de Despliegue: Bingo Perú AI (Nexus Engine)

Este documento detalla los pasos para montar la plataforma en un servidor real y asegurar que funcione de forma óptima.

## 1. Requisitos del Servidor
- **Servidor Web:** Nginx (Recomendado), Apache o cualquier Hosting Estático (Vercel, Netlify).
- **SSL:** Certificado HTTPS obligatorio (para el uso de micrófono/IA).
- **API Key:** Debes tener tu clave de Google AI Studio configurada en el entorno.

## 2. Pasos de Instalación
1. **Clonar/Copiar Archivos:** Sube todos los archivos (`index.html`, `index.tsx`, `App.tsx`, etc.) a la carpeta pública de tu servidor (ej: `/var/www/html`).
2. **Configuración de Nginx:** Si usas un VPS, asegúrate de que todas las peticiones apunten a `index.html` para que React maneje las rutas:
   ```nginx
   location / {
       try_files $uri $uri/ /index.html;
   }
   ```
3. **Variables de Entorno:** El sistema detectará automáticamente la `API_KEY` inyectada en el proceso de construcción o mediante el entorno del servidor.

## 3. Seguridad del Administrador
- **Acceso Maestro:** Solo el usuario `Ericklibra22` tiene privilegios de Admin.
- **Clave por Defecto:** `123456789` (Se recomienda cambiarla inmediatamente desde el código en `database.ts` antes de subir).
- **Persistencia:** Los datos se guardan en el navegador de cada usuario. Para una base de datos centralizada SQL, se requeriría un backend adicional, pero esta versión está optimizada para ser "Serverless".

## 4. Gestión de Contenido
- Accede con tu cuenta Master.
- Ve a la pestaña **"Nexus Admin"** en la barra lateral.
- Desde ahí podrás:
  - Gestionar el nombre del casino.
  - Publicar noticias y eventos.
  - Inyectar saldo a usuarios reales.
  - Activar/Desactivar los 50 bots.
