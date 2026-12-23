# Avícola DistriMax · Sitio web y catálogo online

Distribuidora avícola en Tucumán. Sitio en HTML + CSS + JavaScript con un pequeño servidor en Node.js (sin dependencias)
que agrega el **panel de administración** para editar el catálogo.

## Cómo iniciarlo

```
node server.js        (o: npm start)
```

- Sitio: http://localhost:3000
- Panel: http://localhost:3000/admin

La primera vez, el servidor crea el usuario `admin` con una contraseña al azar y la muestra en la consola.
Se puede cambiar desde el panel (Seguridad y respaldos) o con:

```
node server.js --crear-admin USUARIO CLAVE
```

## Panel de administración (/admin)

- **Productos**: alta, edición, duplicar, eliminar, precio directo en la tabla, mostrar/ocultar, marca, foto real,
  destacado/nuevo/oferta (precio anterior) y ajuste de precios en bloque por porcentaje.
- **Categorías**: nombre, descripción, foto de portada, colores y orden.
- **Sucursales y envíos**: locales (dirección, horario, foto, Google Maps) y zonas de envío.
- **Empresa y contacto**: WhatsApp de pedidos, teléfono, email, horario, Instagram, Facebook, pedido mínimo.
- **Seguridad y respaldos**: cambio de contraseña, respaldo automático en cada guardado (últimos 30) con restauración,
  exportar/importar el catálogo.

Seguridad: contraseña con scrypt, cookie de sesión HttpOnly + SameSite=Strict (8 h), bloqueo de 15 min tras 5 intentos
fallidos, protección CSRF, validación de todos los datos en el servidor, imágenes verificadas (JPG/PNG/WEBP, máx. 5 MB)
y solo se sirven las carpetas públicas (`data/` y `server.js` no son accesibles desde la web). En producción usar HTTPS
y la variable `COOKIE_SECURE=1`.

Los datos se guardan en `data/catalogo.json`. `js/productos.js` queda como respaldo: si se abre `index.html`
directo (sin servidor), el sitio usa esos datos.

## Estructura

```
index.html          Inicio: slider, productos, destacados, envíos, cómo comprar, sucursales, nosotros, mayoristas, FAQ, contacto
catalogo.html       Catálogo: búsqueda, filtros (mayor/menor, fresco/congelado), vista rápida y pedido
css/styles.css      Diseño (colores del logo en :root)
admin.html          Panel de administración (requiere el servidor)
server.js           Servidor: sitio + API del panel
data/catalogo.json  Catálogo vigente (lo edita el panel)
data/admin.json     Usuario y contraseña (hash) del panel · NO compartir
data/respaldos/     Copias automáticas del catálogo
js/productos.js     Datos de respaldo (se usan solo sin servidor)
js/admin.js         Lógica del panel
css/admin.css       Diseño del panel
js/app.js           Núcleo: logo, ilustraciones, carrito, buscador, vista rápida, pie
js/inicio.js        Portada (slider, carrusel, zonas, sucursales, formulario mayorista)
js/catalogo.js      Lógica del catálogo
img/                Fotos y logo (logo-gallo.png, logo-distrimax.jpg)
img/subidas/        Fotos subidas desde el panel
```

## Antes de publicar (todo se completa desde el panel)

- `whatsapp`: número real (ej. `5493811234567`). Ahí llegan los pedidos.
- `telefono`, `email`, `horario` y el horario de cada sucursal.
- `instagram` y `facebook`: enlaces a los perfiles reales.
- Precios de `PRODUCTOS`: hoy son **de ejemplo**.
- Fotos de sucursales: subir fotos reales desde Sucursales y envíos.

## Cómo llegan los pedidos

El cliente arma el pedido, elige envío a domicilio (SMT, Alderetes, Banda del Río Salí, San Andrés) o retiro en sucursal,
y se abre WhatsApp con el detalle completo listo para enviar.

## Publicar

Como el panel necesita el servidor, se publica en un hosting con Node.js (por ejemplo Render, Railway, Fly.io o un VPS)
con disco persistente para la carpeta `data/` e `img/subidas/`. Sin el panel, el sitio también funciona como estático.

## Publicar con el panel en Render (gratis)

1. https://render.com → New → Web Service → conectar el repositorio `distrimax`.
2. Runtime: Node · Build command: (vacío) · Start command: `node server.js` · Plan: Free.
3. Environment: `ADMIN_USUARIO`, `ADMIN_CLAVE` y `COOKIE_SECURE=1`.

En el plan gratis el disco no es permanente: los cambios hechos en el panel se pierden cuando el servicio se reinicia.
Para uso real, agregar un disco persistente o bajar el catálogo con “Exportar” y subirlo al repositorio.

## Créditos de fotografías (de referencia, reemplazables por fotos propias)

- Unsplash (licencia Unsplash, uso libre): portada, huevos, congelados, gallinas, entrega, sucursales.
- `img/cat-trozados.jpg`: "Raw leg chicken quarters", Wikimedia Commons, CC BY-SA 4.0.
- `img/cat-pan-rallado.jpg`: "Bread crumbs", Wikimedia Commons, CC BY-SA 3.0.
