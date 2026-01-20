
# 🚀 Nexus Bingo: Manual de Despliegue en Servidor Real

Este documento explica cómo utilizar el **Instalador Admi Bingo** para montar tu casino en producción.

## 📋 Requisitos Previos
1. **Hosting/VPS:** Un servidor web (Nginx o Apache).
2. **Dominio con SSL:** Es **OBLIGATORIO** usar `https://` para que la IA de voz (Gemini) y el acceso al micrófono funcionen.
3. **API Key de Google:** Asegúrate de que la variable `process.env.API_KEY` esté configurada en tu pipeline de construcción.

## 🛠️ Proceso de Instalación Automática
El sistema incluye un asistente de primera ejecución. Una vez que subas los archivos a tu servidor:

1.  **Sube los archivos:** Copia el contenido de la carpeta de construcción a tu directorio raíz (ej: `public_html`).
2.  **Abre tu dominio:** Al entrar por primera vez, verás el **Instalador Admi Bingo**.
3.  **Paso 1 (Salud del Sistema):** El instalador verificará si tu conexión es segura (HTTPS).
4.  **Paso 2 (Admin Erick):** Configura la contraseña de tu cuenta `Ericklibra22`. Ingresa tus datos reales de DNI/País. Estos datos son vitales para auditorías legales de retiros.
5.  **Paso 3 (Identidad):** Personaliza el nombre de tu casino y el color de la interfaz.
6.  **Finalizar:** El sistema inicializará la base de datos persistente y te redirigirá a la Home.

## 🔐 Seguridad de Producción
-   La cuenta **Ericklibra22** es la única con acceso al **Nexus Control Panel**.
-   Si necesitas resetear el casino, limpia el `Local Storage` del navegador en la consola de desarrollador o elimina la entrada `nexus_installed`.

## 📦 Recomendación de Servidor (Nginx)
Si usas un servidor Linux (Ubuntu/Debian), usa esta configuración de sitio para manejar las rutas de React correctamente:

```nginx
server {
    listen 80;
    server_name tu-bingo-peru.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name tu-bingo-peru.com;

    root /var/www/tu-bingo/html;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

---
**Nexus Engine - World Class Bingo Software**
