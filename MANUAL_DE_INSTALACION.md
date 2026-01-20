
# 🎰 Manual de Instalación: Bingo Perú AI (AWS Cloud Package)

Este paquete ha sido diseñado para un despliegue optimizado en la nube de Amazon Web Services.

---

## 🚀 Pasos para Instalar en AWS Amplify

1.  **Repositorio**: Sube este código a un repositorio de GitHub, GitLab o Bitbucket.
2.  **Consola AWS**: Entra a [AWS Amplify Console](https://console.aws.amazon.com/amplify/home).
3.  **Nueva App**: Haz clic en "New App" > "Host web app".
4.  **Conexión**: Conecta tu repositorio y selecciona la rama `main`.
5.  **Configuración de Build**: Amplify detectará automáticamente el archivo `amplify.yml` incluido en este paquete. No necesitas cambiar nada.
6.  **Variables de Entorno**: 
    - Ve a "App settings" > "Environment variables".
    - Crea la variable `API_KEY` con tu llave de Google Gemini.
7.  **Redirecciones (Crítico)**:
    - Ve a "Rewrites and redirects".
    - Asegúrate de que exista una regla: 
      `Source: /<*>`, `Target: /index.html`, `Type: 200 (Rewrite)`.

## 📦 Configuración de S3 (Hosting Estático)

Si decides no usar Amplify y prefieres S3 directo:

1. **Bucket Policy**: En la pestaña de permisos del Bucket, debes aplicar esta política para que los archivos sean legibles por el público:
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": "*",
      "Action": "s3:GetObject",
      "Resource": "arn:aws:s3:::NOMBRE_DE_TU_BUCKET/*"
    }
  ]
}
```
2. **CORS**: Para que la IA y las fuentes carguen correctamente, añade esta configuración CORS en S3:
```json
[
  {
    "AllowedHeaders": ["*"],
    "AllowedMethods": ["GET", "HEAD"],
    "AllowedOrigins": ["*"],
    "ExposeHeaders": []
  }
]
```

## 🔒 Certificados SSL y Audio
AWS Amplify proporciona certificados SSL (HTTPS) gratuitos. Es **obligatorio** usarlos para que la IA pueda "cantar" los números, ya que los navegadores bloquean el audio en conexiones `http://`.

## 🛠️ Modo de Recuperación AWS
Si necesitas reiniciar la configuración inicial en el dominio de AWS, accede a:
`https://tu-app-id.amplifyapp.com/?setup=true`

---
**Desarrollado por Nexus Engine v3.2 - AWS Cloud Certified Architecture.**
