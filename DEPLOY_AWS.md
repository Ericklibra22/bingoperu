
# ☁️ Guía de Despliegue en AWS - Nexus Bingo

Para instalar con éxito este paquete en **Amazon Web Services**, sigue estas instrucciones técnicas:

## Opción A: AWS Amplify (Recomendado)
1. Conecta tu repositorio a **AWS Amplify Console**.
2. Utiliza la siguiente configuración de **Build Settings (amplify.yml)**:
```yaml
version: 1
frontend:
  phases:
    preBuild:
      commands:
        - npm install
    build:
      commands:
        - npm run build
  artifacts:
    baseDirectory: dist
    files:
      - '**/*'
  cache:
    paths:
      - node_modules/**/*
  customHeaders:
    - pattern: '**/*'
      headers:
        - key: 'Permissions-Policy'
          value: 'microphone=(self), camera=(self)'
```
3. **IMPORTANTE:** En "Rewrites and redirects", añade una regla:
   - Source: `</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json)$)([^.]+$)/>`
   - Target: `/index.html`
   - Type: `200 (Rewrite)`

## Opción B: S3 + CloudFront
1. Crea un bucket S3 y activa "Static Website Hosting".
2. **Configuración de Permisos (Bucket Policy):**
   - Ve a la pestaña **Permissions**.
   - Desactiva "Block all public access".
   - En **Bucket Policy**, pega el siguiente JSON (reemplaza `TU_NOMBRE_DE_BUCKET`):
```json
{
    "Version": "2012-10-17",
    "Statement": [
        {
            "Sid": "PublicReadGetObject",
            "Effect": "Allow",
            "Principal": "*",
            "Action": "s3:GetObject",
            "Resource": "arn:aws:s3:::TU_NOMBRE_DE_BUCKET/*"
        }
    ]
}
```
3. Crea una distribución de **CloudFront**.
4. **Configuración de Rutas (Vital):**
   - Ve a la pestaña **Error Responses**.
   - Crea una respuesta para el error **404**.
   - Customize Error Response: **Yes**.
   - Response Page Path: `/index.html`.
   - HTTP Response Code: **200**.

## 🔑 Configuración de API_KEY
En la consola de AWS (Amplify o Lambda/Environment), debes declarar:
`API_KEY` = `TU_LLAVE_DE_GOOGLE_AI_STUDIO`

---
**Nexus Engine AWS Support v3.2**
