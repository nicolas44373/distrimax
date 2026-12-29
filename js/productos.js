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
     variantes       (opcional) presentaciones con precio propio:
                     [{ "nombre": "Nº 6", "precio": 73000 }, …]
                     precio = el más bajo de las variantes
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
  "empresa": "Avícola DistriMax",
  "eslogan": "Distribuidora avícola · Tucumán",
  "whatsapp": "5493812392852",
  "telefono": "+54 9 381 239-2852",
  "email": "",
  "horario": "Lun a Sáb de 7 a 14 h",
  "moneda": "$",
  "pedidoMinimo": 0,
  "instagram": "https://www.instagram.com/avicola.distrimax/",
  "facebook": "",
  "zonas": [
    "San Miguel de Tucumán",
    "Alderetes",
    "Banda del Río Salí",
    "San Andrés"
  ],
  "sucursales": [
    {
      "id": "san-andres",
      "nombre": "Sucursal San Andrés",
      "direccion": "Ruta 306, km 6",
      "localidad": "San Andrés, Tucumán",
      "horario": "Lun a Sáb de 7 a 14 h",
      "imagen": "img/fachada-san-andres.jpg",
      "mapa": "Ruta 306 km 6, San Andrés, Tucumán, Argentina"
    },
    {
      "id": "smt",
      "nombre": "Sucursal San Miguel de Tucumán",
      "direccion": "Av. Juan B. Justo 1111",
      "localidad": "San Miguel de Tucumán",
      "horario": "Lun a Sáb de 7 a 14 h",
      "imagen": "img/fachada-juan-b-justo.jpg",
      "mapa": "Av. Juan B. Justo 1111, San Miguel de Tucumán, Tucumán, Argentina"
    }
  ]
};

const CATEGORIAS = [
  {
    "id": "pollo-entero",
    "foto": "img/categorias/pollo-entero.jpg",
    "nombre": "Cajón de pollo entero",
    "descripcion": "Fresco y congelado, por cajón de 20 kg",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "filet-de-pechuga",
    "foto": "img/categorias/filet-de-pechuga.jpg",
    "nombre": "Filet de pechuga",
    "descripcion": "Fadel, Pollotuc y Noelma",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "patamuslo",
    "foto": "img/categorias/patamuslo.jpg",
    "nombre": "Patamuslo",
    "descripcion": "Con y sin cadera, por caja",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "noelma",
    "foto": "img/categorias/noelma.jpg",
    "nombre": "Noelma",
    "descripcion": "Hamburguesas, milanesas, chorizos y más",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "fadel",
    "foto": "img/categorias/fadel.jpg",
    "nombre": "Fadel",
    "descripcion": "Menudos, alas, gallina y CMS",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "pan-rallado",
    "foto": "img/categorias/pan-rallado.jpg",
    "nombre": "Pan rallado",
    "descripcion": "Sol de Campo y Buon, x 10 y x 25 kg",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "grangys",
    "foto": "img/categorias/grangys.jpg",
    "nombre": "Grangy's",
    "descripcion": "Rebozados de pollo, merluza y bocaditos",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "trigotuc",
    "foto": "img/categorias/trigotuc.jpg",
    "nombre": "Trigotuc",
    "descripcion": "Trocitos y gallina Pollotuc",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "papas-mccain",
    "foto": "img/categorias/papas-mccain.jpg",
    "nombre": "Papas McCain",
    "descripcion": "Tradicionales, noisettes y smiles",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "mardi",
    "foto": "img/categorias/mardi.jpg",
    "nombre": "Mardi",
    "descripcion": "Filet de merluza rebozado",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "grangys-vegetales",
    "foto": "img/categorias/grangys-vegetales.jpg",
    "nombre": "Grangy's vegetales",
    "descripcion": "Papas y vegetales congelados",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  },
  {
    "id": "san-sebastian",
    "foto": "img/categorias/san-sebastian.jpg",
    "nombre": "San Sebastián",
    "descripcion": "Carne mecánicamente separada",
    "color": "#EF8225",
    "tinte": "#FFF3E7",
    "ilus": {
      "envase": "caja",
      "color": "#F4CDA5",
      "acento": "#EF8225",
      "rotulo": ""
    }
  }
];

const PRODUCTOS = [
  {
    "id": 1,
    "sku": "",
    "nombre": "Pollo entero fresco Noelma",
    "marca": "Noelma",
    "categoria": "pollo-entero",
    "presentacion": "Cajón x 20 kg · 4 calibres",
    "unidad": "cajón",
    "precio": 73000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/pollo-entero-fresco-noelma.jpg",
    "kg": 20,
    "variantes": [
      {
        "nombre": "Nº 6",
        "precio": 73000
      },
      {
        "nombre": "Nº 7",
        "precio": 73000
      },
      {
        "nombre": "Nº 8",
        "precio": 73000
      },
      {
        "nombre": "Nº 9 (congelado)",
        "precio": 73000
      }
    ],
    "destacado": true
  },
  {
    "id": 2,
    "sku": "",
    "nombre": "Pollo entero fresco Parrillero",
    "marca": "Parrillero",
    "categoria": "pollo-entero",
    "presentacion": "Cajón x 20 kg · 2 calibres",
    "unidad": "cajón",
    "precio": 56000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/pollo-entero-fresco-parrillero.jpg",
    "kg": 20,
    "variantes": [
      {
        "nombre": "Nº 6",
        "precio": 56000
      },
      {
        "nombre": "Nº 7",
        "precio": 56000
      }
    ]
  },
  {
    "id": 3,
    "sku": "",
    "nombre": "Pollo entero fresco Fadel",
    "marca": "Fadel",
    "categoria": "pollo-entero",
    "presentacion": "Cajón x 20 kg · 4 calibres",
    "unidad": "cajón",
    "precio": 66000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/pollo-entero-fresco-fadel.jpg",
    "kg": 20,
    "variantes": [
      {
        "nombre": "Fresco Nº 6",
        "precio": 66000
      },
      {
        "nombre": "Fresco Nº 7",
        "precio": 66000
      },
      {
        "nombre": "Fresco Nº 8",
        "precio": 67000
      },
      {
        "nombre": "Congelado Nº 8",
        "precio": 67000
      }
    ]
  },
  {
    "id": 4,
    "sku": "",
    "nombre": "Pollo entero fresco Pollotuc",
    "marca": "Pollotuc",
    "categoria": "pollo-entero",
    "presentacion": "Cajón x 20 kg · 5 calibres",
    "unidad": "cajón",
    "precio": 59000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/pollo-entero-fresco-pollotuc.jpg",
    "kg": 20,
    "variantes": [
      {
        "nombre": "Nº 8",
        "precio": 72000
      },
      {
        "nombre": "Nº 9",
        "precio": 60000
      },
      {
        "nombre": "Nº 10",
        "precio": 60000
      },
      {
        "nombre": "Nº 11",
        "precio": 60000
      },
      {
        "nombre": "Nº 12",
        "precio": 59000
      }
    ]
  },
  {
    "id": 5,
    "sku": "",
    "nombre": "Pollo entero congelado Promo",
    "marca": "Óptimo",
    "categoria": "pollo-entero",
    "presentacion": "Cajón x 20 kg · 2 calibres",
    "unidad": "cajón",
    "precio": 56000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/pollo-entero-congelado-promo.jpg",
    "kg": 20,
    "variantes": [
      {
        "nombre": "Nº 6",
        "precio": 56000
      },
      {
        "nombre": "Nº 7",
        "precio": 56000
      }
    ]
  },
  {
    "id": 6,
    "sku": "",
    "nombre": "Filet de pechuga IQF x 15 Fadel",
    "marca": "Fadel",
    "categoria": "filet-de-pechuga",
    "presentacion": "Caja x 15 kg",
    "unidad": "caja",
    "precio": 103000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/filet-de-pechuga-iqf-x-15-fadel.jpg",
    "kg": 15,
    "destacado": true
  },
  {
    "id": 7,
    "sku": "",
    "nombre": "Filet de pechuga IQF x 5 Fadel",
    "marca": "Fadel",
    "categoria": "filet-de-pechuga",
    "presentacion": "Caja x 5 kg",
    "unidad": "caja",
    "precio": 37000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/filet-de-pechuga-iqf-x-5-fadel.jpg",
    "kg": 5
  },
  {
    "id": 8,
    "sku": "",
    "nombre": "Filet de pechuga fresco Pollotuc",
    "marca": "Pollotuc",
    "categoria": "filet-de-pechuga",
    "presentacion": "",
    "unidad": "caja",
    "precio": 110000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/filet-de-pechuga-fresco-pollotuc.jpg",
    "kg": 15,
    "variantes": [
      {
        "nombre": "Opción 1",
        "precio": 110000
      },
      {
        "nombre": "Opción 2",
        "precio": 120000
      }
    ]
  },
  {
    "id": 9,
    "sku": "",
    "nombre": "Filet de pechuga Noelma fresco x 20 kg",
    "marca": "Noelma",
    "categoria": "filet-de-pechuga",
    "presentacion": "Caja x 20 kg",
    "unidad": "caja",
    "precio": 160000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/filet-de-pechuga-noelma-fresco-x-20-kg.jpg",
    "kg": 20
  },
  {
    "id": 10,
    "sku": "",
    "nombre": "Filet de patamuslo x 15 Fadel",
    "marca": "Fadel",
    "categoria": "filet-de-pechuga",
    "presentacion": "Caja",
    "unidad": "caja",
    "precio": 69000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/filet-de-patamuslo-x-15-fadel.jpg"
  },
  {
    "id": 11,
    "sku": "",
    "nombre": "Patamuslo IQF x 15 kg Fadel",
    "marca": "Fadel",
    "categoria": "patamuslo",
    "presentacion": "Caja x 15 kg",
    "unidad": "caja",
    "precio": 62000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/patamuslo-iqf-x-15-kg-fadel.jpg",
    "kg": 15,
    "destacado": true
  },
  {
    "id": 12,
    "sku": "",
    "nombre": "Patamuslo Resistiré x 15 kg",
    "marca": "Resistiré",
    "categoria": "patamuslo",
    "presentacion": "Caja x 15 kg",
    "unidad": "caja",
    "precio": 40000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/patamuslo-resistire-x-15-kg.jpg",
    "kg": 15
  },
  {
    "id": 13,
    "sku": "",
    "nombre": "Patamuslo sin cadera x 20 kg Noelma",
    "marca": "Noelma",
    "categoria": "patamuslo",
    "presentacion": "Caja x 20 kg",
    "unidad": "caja",
    "precio": 62000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/patamuslo-sin-cadera-x-20-kg-noelma.jpg",
    "kg": 20
  },
  {
    "id": 14,
    "sku": "",
    "nombre": "Patamuslo con cadera x 15 kg Noelma",
    "marca": "Noelma",
    "categoria": "patamuslo",
    "presentacion": "Caja x 15 kg",
    "unidad": "caja",
    "precio": 43000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/patamuslo-con-cadera-x-15-kg-noelma.jpg",
    "kg": 15
  },
  {
    "id": 15,
    "sku": "",
    "nombre": "Carcasa de pollo x 15 kg",
    "marca": "Noelma",
    "categoria": "noelma",
    "presentacion": "Caja x 15 kg",
    "unidad": "caja",
    "precio": 27000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/carcasa-de-pollo-x-15-kg.jpg",
    "kg": 15,
    "destacado": true
  },
  {
    "id": 16,
    "sku": "",
    "nombre": "Hamburguesa sin rebozar x 12 kg",
    "marca": "Noelma",
    "categoria": "noelma",
    "presentacion": "Caja x 12 kg",
    "unidad": "caja",
    "precio": 80000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/hamburguesa-sin-rebozar-x-12-kg.jpg",
    "kg": 12
  },
  {
    "id": 17,
    "sku": "",
    "nombre": "Albóndigas x 12 kg",
    "marca": "Noelma",
    "categoria": "noelma",
    "presentacion": "Caja x 12 kg",
    "unidad": "caja",
    "precio": 80000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/albondigas-x-12-kg.jpg",
    "kg": 12
  },
  {
    "id": 18,
    "sku": "",
    "nombre": "Chorizo pollo",
    "marca": "Noelma",
    "categoria": "noelma",
    "presentacion": "",
    "unidad": "caja",
    "precio": 49000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/chorizo-pollo.jpg",
    "kg": 12,
    "variantes": [
      {
        "nombre": "Caja x 12 kg",
        "precio": 91000
      },
      {
        "nombre": "Caja x 6 kg",
        "precio": 49000
      }
    ]
  },
  {
    "id": 19,
    "sku": "",
    "nombre": "Milanesa de pollo x 6 kg",
    "marca": "Noelma",
    "categoria": "noelma",
    "presentacion": "Caja x 6 kg",
    "unidad": "caja",
    "precio": 43500,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/milanesa-de-pollo-x-6-kg.jpg",
    "kg": 6
  },
  {
    "id": 20,
    "sku": "",
    "nombre": "Alas al pimentón x 12 kg",
    "marca": "Noelma",
    "categoria": "noelma",
    "presentacion": "Caja x 12 kg",
    "unidad": "caja",
    "precio": 52000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/alas-al-pimenton-x-12-kg.jpg",
    "kg": 12
  },
  {
    "id": 21,
    "sku": "",
    "nombre": "Menudo de pollo Noelma x 20 kg",
    "marca": "Noelma",
    "categoria": "noelma",
    "presentacion": "Caja x 20 kg",
    "unidad": "caja",
    "precio": 23500,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/menudo-de-pollo-noelma-x-20-kg.jpg",
    "kg": 20
  },
  {
    "id": 22,
    "sku": "",
    "nombre": "Medallones sin rebozar x 12 kg",
    "marca": "Noelma",
    "categoria": "noelma",
    "presentacion": "Caja x 12 kg",
    "unidad": "caja",
    "precio": 76500,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/medallones-sin-rebozar-x-12-kg.jpg",
    "kg": 12
  },
  {
    "id": 23,
    "sku": "",
    "nombre": "Menudo de pollo x 20 kg",
    "marca": "Fadel",
    "categoria": "fadel",
    "presentacion": "Caja x 20 kg",
    "unidad": "caja",
    "precio": 25000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/menudo-de-pollo-x-20-kg.jpg",
    "kg": 20,
    "destacado": true
  },
  {
    "id": 24,
    "sku": "",
    "nombre": "Carne mecánicamente separada x 25 kg",
    "marca": "Fadel",
    "categoria": "fadel",
    "presentacion": "Caja x 25 kg",
    "unidad": "caja",
    "precio": 29000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/carne-mecanicamente-separada-x-25-kg.jpg",
    "kg": 25
  },
  {
    "id": 25,
    "sku": "",
    "nombre": "Alas Fadel x 15 kg",
    "marca": "Fadel",
    "categoria": "fadel",
    "presentacion": "Caja x 15 kg",
    "unidad": "caja",
    "precio": 37000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/alas-fadel-x-15-kg.jpg",
    "kg": 15
  },
  {
    "id": 26,
    "sku": "",
    "nombre": "Gallina Fadel x 20 kg",
    "marca": "Fadel",
    "categoria": "fadel",
    "presentacion": "Caja x 20 kg",
    "unidad": "caja",
    "precio": 45000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/gallina-fadel-x-20-kg.jpg",
    "kg": 20
  },
  {
    "id": 27,
    "sku": "",
    "nombre": "Pan rallado Sol de Campo",
    "marca": "Sol de Campo",
    "categoria": "pan-rallado",
    "presentacion": "",
    "unidad": "bolsa",
    "precio": 16000,
    "canal": "mayorista",
    "conservacion": "Seco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/pan-rallado-sol-de-campo.jpg",
    "kg": 10,
    "variantes": [
      {
        "nombre": "Bolsa x 10 kg",
        "precio": 16000
      },
      {
        "nombre": "Bolsa x 25 kg",
        "precio": 32000
      }
    ],
    "destacado": true
  },
  {
    "id": 28,
    "sku": "",
    "nombre": "Pan rallado Buon",
    "marca": "Buon",
    "categoria": "pan-rallado",
    "presentacion": "",
    "unidad": "bolsa",
    "precio": 14000,
    "canal": "mayorista",
    "conservacion": "Seco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/pan-rallado-buon.jpg",
    "kg": 25,
    "variantes": [
      {
        "nombre": "Bolsa x 25 kg",
        "precio": 30000
      },
      {
        "nombre": "Premium x 25 kg",
        "precio": 32000
      },
      {
        "nombre": "Bolsa x 10 kg",
        "precio": 14000
      },
      {
        "nombre": "Premium x 10 kg",
        "precio": 16000
      }
    ]
  },
  {
    "id": 29,
    "sku": "",
    "nombre": "Medallones de pollo",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "",
    "unidad": "caja",
    "precio": 30500,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/medallones-de-pollo.jpg",
    "kg": 5,
    "variantes": [
      {
        "nombre": "Tradicional",
        "precio": 30500
      },
      {
        "nombre": "Jamón y queso",
        "precio": 34500
      },
      {
        "nombre": "Espinaca y queso",
        "precio": 34500
      }
    ],
    "destacado": true
  },
  {
    "id": 30,
    "sku": "",
    "nombre": "Patitas de pollo",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "",
    "unidad": "caja",
    "precio": 30500,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/patitas-de-pollo.jpg",
    "kg": 5,
    "variantes": [
      {
        "nombre": "Tradicional",
        "precio": 30500
      },
      {
        "nombre": "Jamón y queso",
        "precio": 34500
      }
    ]
  },
  {
    "id": 31,
    "sku": "",
    "nombre": "Bocadito de pollo crocante",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "",
    "unidad": "caja",
    "precio": 38500,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/bocadito-de-pollo-crocante.jpg",
    "kg": 5,
    "variantes": [
      {
        "nombre": "Caja x 5 kg",
        "precio": 38500
      },
      {
        "nombre": "Caja x 6 kg",
        "precio": 46600
      }
    ]
  },
  {
    "id": 32,
    "sku": "",
    "nombre": "Medallones de merluza",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "",
    "unidad": "caja",
    "precio": 22100,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/medallones-de-merluza.jpg",
    "kg": 5,
    "variantes": [
      {
        "nombre": "Tradicional",
        "precio": 22100
      },
      {
        "nombre": "Espinaca",
        "precio": 26500
      }
    ]
  },
  {
    "id": 33,
    "sku": "",
    "nombre": "Bocaditos varios",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "",
    "unidad": "caja",
    "precio": 22800,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/bocaditos-varios.jpg",
    "kg": 5,
    "variantes": [
      {
        "nombre": "Bocaditos muzzarella x 5 kg",
        "precio": 50000
      },
      {
        "nombre": "Bocaditos muzzarella y jamón x 5 kg",
        "precio": 49000
      },
      {
        "nombre": "Bocaditos de papa y queso x 5 kg",
        "precio": 24400
      },
      {
        "nombre": "Bocaditos de calabaza y muzzarella x 5 kg",
        "precio": 30000
      },
      {
        "nombre": "Bocadito caprese x 5 kg",
        "precio": 53400
      },
      {
        "nombre": "Bocadito primavera x 5 kg",
        "precio": 22800
      },
      {
        "nombre": "Bastón de muzzarella x 6 kg",
        "precio": 65500
      }
    ]
  },
  {
    "id": 34,
    "sku": "",
    "nombre": "Milanesa de soja",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "",
    "unidad": "caja",
    "precio": 26000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/milanesa-de-soja.jpg",
    "kg": 5,
    "variantes": [
      {
        "nombre": "Común",
        "precio": 29000
      },
      {
        "nombre": "Con espinaca",
        "precio": 30000
      },
      {
        "nombre": "Con calabaza",
        "precio": 26000
      }
    ]
  },
  {
    "id": 35,
    "sku": "",
    "nombre": "Filet de merluza sin rebozar",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "",
    "unidad": "caja",
    "precio": 35800,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/filet-de-merluza-sin-rebozar.jpg",
    "variantes": [
      {
        "nombre": "Caja x 4,5 kg",
        "precio": 35800
      },
      {
        "nombre": "Caja x 7 kg",
        "precio": 56000
      }
    ]
  },
  {
    "id": 36,
    "sku": "",
    "nombre": "Dinos de pollo x 5 kg",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "Caja x 5 kg",
    "unidad": "caja",
    "precio": 30800,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/dinos-de-pollo-x-5-kg.jpg",
    "kg": 5
  },
  {
    "id": 37,
    "sku": "",
    "nombre": "Rebozados de merluza",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "",
    "unidad": "caja",
    "precio": 44500,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/rebozados-de-merluza.jpg",
    "kg": 5,
    "variantes": [
      {
        "nombre": "Rebozado común x 5 kg",
        "precio": 48000
      },
      {
        "nombre": "Crocante a las finas hierbas x 5 kg",
        "precio": 49500
      },
      {
        "nombre": "A la romana 5 kg",
        "precio": 49500
      },
      {
        "nombre": "Crujiente 5 kg",
        "precio": 44500
      }
    ]
  },
  {
    "id": 38,
    "sku": "",
    "nombre": "Suprema crocante Grangy's",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "Caja x 6 kg",
    "unidad": "caja",
    "precio": 65000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/suprema-crocante-grangy-s.jpg",
    "kg": 6
  },
  {
    "id": 39,
    "sku": "",
    "nombre": "Medallones de carne vacuna",
    "marca": "Grangy's",
    "categoria": "grangys",
    "presentacion": "Caja",
    "unidad": "caja",
    "precio": 62000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/medallones-de-carne-vacuna.jpg"
  },
  {
    "id": 40,
    "sku": "",
    "nombre": "Trocitos Trigotuc x 15 kg",
    "marca": "Trigotuc",
    "categoria": "trigotuc",
    "presentacion": "Caja x 15 kg",
    "unidad": "caja",
    "precio": 45000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/trocitos-trigotuc-x-15-kg.jpg",
    "kg": 15,
    "destacado": true
  },
  {
    "id": 41,
    "sku": "",
    "nombre": "Gallina Pollotuc",
    "marca": "Pollotuc",
    "categoria": "trigotuc",
    "presentacion": "",
    "unidad": "caja",
    "precio": 37000,
    "canal": "mayorista",
    "conservacion": "Fresco",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/gallina-pollotuc.jpg",
    "kg": 20,
    "variantes": [
      {
        "nombre": "Opción 1",
        "precio": 37000
      },
      {
        "nombre": "Opción 2",
        "precio": 42000
      }
    ]
  },
  {
    "id": 42,
    "sku": "",
    "nombre": "Papas McCain tradicionales x 2,5 kg",
    "marca": "McCain",
    "categoria": "papas-mccain",
    "presentacion": "Bolsa x 2,5 kg",
    "unidad": "bolsa",
    "precio": 15000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/papas-mccain-tradicionales-x-2-5-kg.jpg",
    "kg": 2.5
  },
  {
    "id": 43,
    "sku": "",
    "nombre": "Papas McCain noisettes x 2,5 kg",
    "marca": "McCain",
    "categoria": "papas-mccain",
    "presentacion": "Bolsa x 2,5 kg",
    "unidad": "bolsa",
    "precio": 23500,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/papas-mccain-noisettes-x-2-5-kg.jpg",
    "kg": 2.5
  },
  {
    "id": 44,
    "sku": "",
    "nombre": "Papas McCain smiles x 1,5 kg",
    "marca": "McCain",
    "categoria": "papas-mccain",
    "presentacion": "Bolsa x 1,5 kg",
    "unidad": "bolsa",
    "precio": 14000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/papas-mccain-smiles-x-1-5-kg.jpg",
    "kg": 1.5
  },
  {
    "id": 45,
    "sku": "",
    "nombre": "Filet de merluza rebozado Mardi",
    "marca": "Mardi",
    "categoria": "mardi",
    "presentacion": "",
    "unidad": "caja",
    "precio": 35500,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/filet-de-merluza-rebozado-mardi.jpg",
    "kg": 4,
    "variantes": [
      {
        "nombre": "Rebozado",
        "precio": 35500
      },
      {
        "nombre": "A la romana",
        "precio": 37500
      }
    ]
  },
  {
    "id": 46,
    "sku": "",
    "nombre": "Papas Grangy's",
    "marca": "Grangy's",
    "categoria": "grangys-vegetales",
    "presentacion": "",
    "unidad": "bolsa",
    "precio": 5100,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/papas-grangy-s.jpg",
    "variantes": [
      {
        "nombre": "Papas tradicionales 2 kg",
        "precio": 9500
      },
      {
        "nombre": "Papas caritas 1,05 kg",
        "precio": 6100
      },
      {
        "nombre": "Papas noisettes 1,05 kg",
        "precio": 6100
      },
      {
        "nombre": "Papas rosti 400 g",
        "precio": 5100
      },
      {
        "nombre": "Daditos de papa y queso 400 g",
        "precio": 5900
      }
    ]
  },
  {
    "id": 47,
    "sku": "",
    "nombre": "Vegetales Grangy's",
    "marca": "Grangy's",
    "categoria": "grangys-vegetales",
    "presentacion": "",
    "unidad": "bolsa",
    "precio": 5000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/vegetales-grangy-s.jpg",
    "variantes": [
      {
        "nombre": "Aros de cebolla 1 kg",
        "precio": 9500
      },
      {
        "nombre": "Arvejas congeladas 1 kg",
        "precio": 6000
      },
      {
        "nombre": "Choclo congelado 1 kg",
        "precio": 7100
      },
      {
        "nombre": "Espinaca en hojas congeladas 1 kg",
        "precio": 5000
      },
      {
        "nombre": "Brócoli super congelado 750 g",
        "precio": 6000
      },
      {
        "nombre": "Chauchas cortadas 1 kg",
        "precio": 5500
      },
      {
        "nombre": "Ensalada rusa 1 kg",
        "precio": 5500
      }
    ]
  },
  {
    "id": 48,
    "sku": "",
    "nombre": "Carne mecánicamente separada San Sebastián x 20 kg",
    "marca": "San Sebastián",
    "categoria": "san-sebastian",
    "presentacion": "Caja x 20 kg",
    "unidad": "caja",
    "precio": 22000,
    "canal": "mayorista",
    "conservacion": "Congelado",
    "activo": true,
    "envase": "caja",
    "color": "#F4CDA5",
    "acento": "#EF8225",
    "rotulo": "",
    "imagen": "img/productos/carne-mecanicamente-separada-san-sebastian-x-20-kg.jpg",
    "kg": 20
  }
];
