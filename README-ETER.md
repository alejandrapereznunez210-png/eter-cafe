# ÉTER Café — versión integrada con diseño Figma

## Requisitos
- Node.js 20.19+ o 22.12+ (recomendado usar una versión LTS compatible con Vite).
- npm.

## Instalación en Windows (PowerShell)
1. Abre esta carpeta en VS Code.
2. Abre Terminal > Nueva terminal.
3. Ejecuta:
   ```powershell
   npm install
   ```
4. Abre el archivo `.env` y reemplaza `52XXXXXXXXXX` por el WhatsApp de ÉTER con código de país, solo números. Para México: `52` + los 10 dígitos. No agregues `+`, espacios ni guiones.
5. Guarda `.env` y reinicia el servidor si estaba abierto.
6. Ejecuta:
   ```powershell
   npm run dev
   ```

## Prueba de producción
```powershell
npm run build
npm run preview
```

## WhatsApp
Al confirmar el pedido, el navegador abre WhatsApp con un mensaje prellenado que incluye productos, cantidades, total, nombre, modalidad, pago, notas y ubicación si el cliente la compartió. El cliente debe tocar **Enviar** dentro de WhatsApp. Esta integración no envía mensajes silenciosamente ni requiere guardar credenciales de WhatsApp.

## Ubicación
La ubicación se obtiene con el permiso explícito del cliente. Geolocalización requiere HTTPS en el sitio publicado (localhost funciona para desarrollo). Si no concede permiso, puede escribir dirección y referencia.

## Publicación
Para que personas en otras redes entren, debes publicar el proyecto en un hosting público (por ejemplo Vercel). No basta con `npm run dev` ni con la IP local. Antes de publicar, configura la variable de entorno `VITE_WHATSAPP_NUMBER` en el panel del hosting con el mismo número y vuelve a desplegar.

## Importante
- No compartas el archivo `.env` públicamente.
- El número debe ser el de ÉTER, no el del cliente.
- Haz pedidos de prueba antes de anunciar el enlace.
