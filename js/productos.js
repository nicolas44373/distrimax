/* =========================================================================
   AVÍCOLA DISTRIMAX · Configuración y catálogo
   -------------------------------------------------------------------------
   Este es el único archivo que hace falta editar para mantener el sitio.

   Campos de cada producto:
     id              número único
     sku             código interno
     nombre          nombre comercial
     categoria       id de una de las CATEGORIAS
     presentacion    texto del bulto (ej. "Caja x 10 kg")
     unidad          cómo se vende: "cajón", "caja", "maple", "bolsa"…
     precio          precio por esa unidad, sin símbolos. null = "Consultar"
     precioAnterior  (opcional) precio tachado para ofertas
     kg              (opcional) peso aproximado del bulto (solo informativo)
     unidades        (opcional) unidades del bulto → muestra precio por unidad
     canal           "mayorista" (por bulto) o "minorista" (por unidad: maple, bolsa)
     conservacion    "Fresco", "Congelado" o "Seco"
     destacado/nuevo (opcional) true para mostrar la etiqueta
     imagen          (opcional) foto real, ej. "img/productos/pata-muslo.jpg"
                     Sin foto se dibuja una ilustración con:
     envase          pollo | pata | filet | cms | huevos | bolsa | caja
     color, acento, rotulo, detalle   colores y textos de la ilustración
   ========================================================================= */

const CONFIG = {
  empresa: "Avícola DistriMax",
  eslogan: "Distribuidora avícola · Tucumán",
  whatsapp: "5493810000000",              // código de país + número, sin + ni espacios
  telefono: "+54 9 381 000-0000",
  email: "ventas@distrimax.com.ar",
  horario: "Lun a Sáb de 7 a 14 h",
  moneda: "$",
  pedidoMinimo: 0,                         // sin pedido mínimo
  instagram: "https://www.instagram.com/", // reemplazar por el perfil real
  facebook: "https://www.facebook.com/",   // reemplazar por la página real
  zonas: ["San Miguel de Tucumán", "Alderetes", "Banda del Río Salí", "San Andrés"],
  sucursales: [
    {
      id: "san-andres",
      nombre: "Sucursal San Andrés",
      direccion: "Ruta 306, km 6",
      localidad: "San Andrés, Tucumán",
      horario: "Lun a Sáb de 7 a 14 h",
      imagen: "img/sucursal-san-andres.jpg",
      mapa: "Ruta 306 km 6, San Andrés, Tucumán, Argentina",
    },
    {
      id: "smt",
      nombre: "Sucursal San Miguel de Tucumán",
      direccion: "Av. Juan B. Justo 1111",
      localidad: "San Miguel de Tucumán",
      horario: "Lun a Sáb de 7 a 14 h",
      imagen: "img/sucursal-smt.jpg",
      mapa: "Av. Juan B. Justo 1111, San Miguel de Tucumán, Tucumán, Argentina",
    },
  ],
};

const CATEGORIAS = [
  { id: "pollo-entero", foto: "img/cat-pollo.jpg", nombre: "Pollo entero", descripcion: "Fresco, con y sin menudos, por cajón",
    color: "#EF8225", tinte: "#FFF3E7", ilus: { envase: "pollo", color: "#F4CDA5", acento: "#EF8225", rotulo: "ENTERO" } },
  { id: "trozados", foto: "img/cat-trozados.jpg", nombre: "Trozados", descripcion: "Pata muslo, filet de pechuga y CMS",
    color: "#D9541E", tinte: "#FDEDE6", ilus: { envase: "pata", color: "#F2C29B", acento: "#D9541E", rotulo: "PATA MUSLO" } },
  { id: "huevos", foto: "img/cat-huevos.jpg", nombre: "Huevos", descripcion: "Blancos y de color, por maple o por cajón",
    color: "#B7862F", tinte: "#FBF4E5", ilus: { envase: "huevos", color: "#FFFDF7", acento: "#B7862F", rotulo: "x30" } },
  { id: "pan-rallado", foto: "img/cat-pan-rallado.jpg", nombre: "Pan rallado", descripcion: "Bolsas de 1, 5 y 25 kg",
    color: "#A86B1C", tinte: "#F8EFE2", ilus: { envase: "bolsa", color: "#E9C27D", acento: "#A86B1C", rotulo: "RALLADO" } },
  { id: "congelados", foto: "img/banner-presas.jpg", nombre: "Congelados", descripcion: "Milanesas, medallones, bocaditos y hamburguesas",
    color: "#2378B5", tinte: "#E9F3FA", ilus: { envase: "bolsa", color: "#2B86C5", acento: "#FFFFFF", rotulo: "FROZEN" } },
];

const PRODUCTOS = [
  // Pollo entero
  { id: 1,  sku: "POL-001", nombre: "Pollo entero con menudos", categoria: "pollo-entero", presentacion: "Cajón x 10 u. (≈ 26 kg)", unidad: "cajón", kg: 26, precio: 98000, canal: "mayorista", conservacion: "Fresco", destacado: true,
    envase: "pollo", color: "#F4CDA5", acento: "#EF8225", rotulo: "CAJÓN" },
  { id: 2,  sku: "POL-002", nombre: "Pollo entero sin menudos", categoria: "pollo-entero", presentacion: "Cajón x 10 u. (≈ 25 kg)", unidad: "cajón", kg: 25, precio: 95000, canal: "mayorista", conservacion: "Fresco",
    envase: "pollo", color: "#F6D3AF", acento: "#20201E", rotulo: "S/MENUDOS" },

  // Trozados
  { id: 4,  sku: "TRZ-001", nombre: "Pata muslo", categoria: "trozados", presentacion: "Caja x 10 kg", unidad: "caja", kg: 10, precio: 42000, precioAnterior: 45000, canal: "mayorista", conservacion: "Fresco", destacado: true,
    envase: "pata", color: "#F2C29B", acento: "#D9541E", rotulo: "10 KG" },
  { id: 6,  sku: "TRZ-003", nombre: "Filet de pechuga", categoria: "trozados", presentacion: "Caja x 10 kg", unidad: "caja", kg: 10, precio: 79000, canal: "mayorista", conservacion: "Fresco", destacado: true,
    envase: "filet", color: "#F5C6B4", acento: "#D9541E", rotulo: "10 KG" },
  { id: 8,  sku: "TRZ-005", nombre: "CMS · Carne de pollo mecánicamente separada", categoria: "trozados", presentacion: "Caja x 10 kg", unidad: "caja", kg: 10, precio: 21000, canal: "mayorista", conservacion: "Congelado", nuevo: true,
    envase: "cms", color: "#E9A3A0", acento: "#2378B5", rotulo: "CMS" },

  // Huevos
  { id: 10, sku: "HUE-001", nombre: "Huevo blanco grande", categoria: "huevos", presentacion: "Maple x 30 u.", unidad: "maple", unidades: 30, precio: 6900, canal: "minorista", conservacion: "Fresco", destacado: true,
    envase: "huevos", color: "#FFFDF7", acento: "#EF8225", rotulo: "BLANCO" },
  { id: 11, sku: "HUE-002", nombre: "Huevo de color grande", categoria: "huevos", presentacion: "Maple x 30 u.", unidad: "maple", unidades: 30, precio: 7500, canal: "minorista", conservacion: "Fresco",
    envase: "huevos", color: "#E9B88A", acento: "#B7862F", rotulo: "COLOR" },
  { id: 12, sku: "HUE-003", nombre: "Huevo blanco grande", categoria: "huevos", presentacion: "Cajón x 12 maples (360 u.)", unidad: "cajón", unidades: 360, precio: 78000, precioAnterior: 82800, canal: "mayorista", conservacion: "Fresco",
    envase: "huevos", color: "#FFFDF7", acento: "#20201E", rotulo: "x12 MAPLES" },

  // Pan rallado
  { id: 13, sku: "PAN-001", nombre: "Pan rallado", categoria: "pan-rallado", presentacion: "Bolsa x 1 kg", unidad: "bolsa", precio: 2600, canal: "minorista", conservacion: "Seco",
    envase: "bolsa", color: "#E9C27D", acento: "#A86B1C", rotulo: "RALLADO", detalle: "1 kg" },
  { id: 14, sku: "PAN-002", nombre: "Pan rallado", categoria: "pan-rallado", presentacion: "Bolsa x 5 kg", unidad: "bolsa", kg: 5, precio: 11500, canal: "mayorista", conservacion: "Seco",
    envase: "bolsa", color: "#E3B866", acento: "#7A4A12", rotulo: "RALLADO", detalle: "5 kg" },
  { id: 15, sku: "PAN-003", nombre: "Pan rallado", categoria: "pan-rallado", presentacion: "Bolsón x 25 kg", unidad: "bolsón", kg: 25, precio: 52000, canal: "mayorista", conservacion: "Seco", nuevo: true,
    envase: "caja", color: "#D9A95A", acento: "#20201E", rotulo: "25 KG", detalle: "Pan rallado" },

  // Congelados
  { id: 16, sku: "CON-001", nombre: "Milanesas de pollo", categoria: "congelados", presentacion: "Caja x 5 kg", unidad: "caja", precio: 39500, canal: "mayorista", conservacion: "Congelado", destacado: true,
    envase: "bolsa", color: "#2B86C5", acento: "#FFFFFF", rotulo: "MILANESAS", detalle: "de pollo" },
  { id: 17, sku: "CON-002", nombre: "Medallones de pollo", categoria: "congelados", presentacion: "Caja x 5 kg", unidad: "caja", precio: 34500, canal: "mayorista", conservacion: "Congelado",
    envase: "bolsa", color: "#1F6FA8", acento: "#F2C14E", rotulo: "MEDALLONES", detalle: "de pollo" },
  { id: 18, sku: "CON-003", nombre: "Bocaditos de pollo rebozados", categoria: "congelados", presentacion: "Caja x 5 kg", unidad: "caja", precio: 37000, canal: "mayorista", conservacion: "Congelado", nuevo: true,
    envase: "bolsa", color: "#EF8225", acento: "#FFFFFF", rotulo: "BOCADITOS", detalle: "rebozados" },
  { id: 19, sku: "CON-004", nombre: "Hamburguesas de pollo", categoria: "congelados", presentacion: "Caja x 5 kg", unidad: "caja", precio: 32500, precioAnterior: 36000, canal: "mayorista", conservacion: "Congelado",
    envase: "caja", color: "#2378B5", acento: "#FFFFFF", rotulo: "BURGER", detalle: "de pollo" },
];
