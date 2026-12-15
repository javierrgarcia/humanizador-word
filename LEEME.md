# Revisor de estilo humano (complemento de Word)

Panel lateral que marca en tu documento frases y estructuras típicas de texto automático en español. Es una guía de estilo, no un detector de IA.

## Instalar en Word de escritorio (Mac)

1. Certificado local (una sola vez; pide tu contraseña de Mac):

   ```bash
   npx office-addin-dev-certs install
   ```

2. Arrancar el servidor local (déjalo abierto mientras uses el complemento):

   ```bash
   node server.js
   ```

3. Cargar el complemento en Word:

   ```bash
   mkdir -p ~/Library/Containers/com.microsoft.Word/Data/Documents/wef
   cp manifest.xml ~/Library/Containers/com.microsoft.Word/Data/Documents/wef/
   ```

4. Reinicia Word. Abre un documento y entra en **Insertar > Mis complementos > Carpeta compartida (Shared Folder)**, y elige "Revisor de estilo humano". También aparece un botón "Revisar estilo" en la pestaña Inicio.

## Uso

- **Revisar documento** o **Revisar selección** analiza el texto y lista los hallazgos.
- Pulsa un hallazgo para saltar a ese pasaje.
- Opciones: resaltar (rojo = fuerte, amarillo = probable, gris = débil), añadir comentarios, incluir señales débiles.
- **Quitar resaltado** borra todo el resaltado del documento, también el que hayas puesto tú.

## Probar las reglas sin Word

```bash
node test/probar.js
node test/probar.js mi_texto.txt
```

O con `node server.js --http` y abriendo http://localhost:3000 (modo de texto pegado).

## Ajustar las reglas

Todo está en `rules.js`: cada regla tiene un patrón, un mensaje y una sugerencia. Severidad 3 = actuar con una aparición, 2 = probable, 1 = señal débil.

## Límites

- No detecta negritas decorativas, encabezados en título ni comillas curvas (requieren leer el formato).
- Las reglas son de coincidencia de patrones: habrá falsos positivos (por ejemplo, «no solo... sino también» es español correcto). Revisa cada aviso.
- Requiere internet para cargar Office.js desde el CDN de Microsoft.
