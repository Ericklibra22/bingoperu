
# 🎰 Manual de Instalación: Bingo Perú AI (AWS Cloud Ready)

Este paquete ha sido optimizado para evitar errores de arranque en AWS.

---

## 🆘 Solución a la "Pantalla Negra" en AWS
Si después de subir los archivos ves una pantalla negra, el problema es que AWS (Amplify/CloudFront) no sabe cómo manejar las rutas internas de React. **DEBES APLICAR ESTE PASO**:

1. **AWS Amplify Console**: Ve a "App settings" > "Rewrites and redirects".
2. Haz clic en **Edit** y añade esta regla:
   - **Source address**: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json)$)([^.]+$)/>`
   - **Target address**: `/index.html`
   - **Type**: `200 (Rewrite)`
3. Guarda los cambios. Esto asegura que cualquier ruta que no sea un archivo físico cargue el `index.html`.

---

## 🚀 Proceso de Instalación Correcta

1. **Sube los archivos**: Coloca todos los archivos en tu bucket S3 o repositorio conectado a Amplify.
2. **Acceso Inicial**: Entra a tu dominio. Si ves el portal de "Sistema Bloqueado", haz clic en **Abrir Instalador Maestro**.
3. **Instalador Inteligente**:
   - Se abrirá `installer.html`.
   - El sistema ejecutará diagnósticos de IA y almacenamiento.
   - Define la contraseña para **Ericklibra22** (Esta contraseña será la que uses para entrar al Panel Admin).
   - El sistema inyectará automáticamente los S/ 50,000 de balance inicial.
4. **Finalizar**: Una vez que el instalador marque 100%, haz clic en "Entrar al Bingo".

## 🔑 Variables de Entorno
Asegúrate de configurar `API_KEY` en AWS Amplify > Environment Variables para activar las cantadas de voz de la IA.

## 🛠️ Modo de Recuperación Forzada
Si por algún motivo necesitas reinstalar todo, escribe en la consola de tu navegador:
`localStorage.clear(); location.reload();`

---
**Nexus Engine v4.5 - AWS Cloud Support.**
