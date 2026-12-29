/* =========================================================================
   AVÍCOLA DISTRIMAX · Servidor
   -------------------------------------------------------------------------
   Sirve el sitio público y el panel de administración (/admin).
   Sin dependencias externas: solo Node.js 18 o superior.

   Uso:
     node server.js                           inicia en http://localhost:3000
     node server.js --crear-admin USUARIO CLAVE   crea o cambia el acceso al panel
   Variables de entorno opcionales:
     PORT=3000         puerto
     COOKIE_SECURE=1   marca la cookie como Secure (usar detrás de HTTPS)
   ========================================================================= */

const http = require("http");
const fs = require("fs");
const fsp = fs.promises;
const path = require("path");
const crypto = require("crypto");

const RAIZ = __dirname;
const DATOS = path.join(RAIZ, "data");
const CATALOGO = path.join(DATOS, "catalogo.json");
const ADMIN = path.join(DATOS, "admin.json");
const RESPALDOS = path.join(DATOS, "respaldos");
const SUBIDAS = path.join(RAIZ, "img", "subidas");
const PUERTO = Number(process.env.PORT) || 3000;
const DURACION_SESION = 8 * 60 * 60 * 1000; // 8 horas
const MAX_CUERPO = 8 * 1024 * 1024;          // 8 MB

fs.mkdirSync(DATOS, { recursive: true });
fs.mkdirSync(RESPALDOS, { recursive: true });
fs.mkdirSync(SUBIDAS, { recursive: true });

/* ---------- Contraseñas (scrypt + sal) ---------- */
function hashClave(clave, sal = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.scryptSync(clave, sal, 64).toString("hex");
  return { sal, hash };
}
function verificarClave(clave, { sal, hash }) {
  const calculado = crypto.scryptSync(String(clave), sal, 64);
  const guardado = Buffer.from(hash, "hex");
  return calculado.length === guardado.length && crypto.timingSafeEqual(calculado, guardado);
}
function guardarAdmin(usuario, clave) {
  fs.writeFileSync(ADMIN, JSON.stringify({ usuario, ...hashClave(clave) }, null, 2), { mode: 0o600 });
}
function leerAdmin() {
  return JSON.parse(fs.readFileSync(ADMIN, "utf8"));
}

/* ---------- Modo: crear administrador ---------- */
if (process.argv[2] === "--crear-admin") {
  const [usuario, clave] = process.argv.slice(3);
  if (!usuario || !clave || clave.length < 6) {
    console.error("Uso: node server.js --crear-admin USUARIO CLAVE   (la clave debe tener al menos 6 caracteres)");
    process.exit(1);
  }
  guardarAdmin(usuario, clave);
  console.log(`Acceso al panel actualizado para el usuario "${usuario}".`);
  process.exit(0);
}

// En un hosting (Render, Railway…) el acceso se define con variables de entorno,
// así la contraseña nunca queda publicada en el repositorio.
if (!fs.existsSync(ADMIN) && process.env.ADMIN_CLAVE) {
  guardarAdmin(process.env.ADMIN_USUARIO || "admin", process.env.ADMIN_CLAVE);
  console.log("Acceso al panel tomado de las variables de entorno.");
}

if (!fs.existsSync(ADMIN)) {
  const clave = crypto.randomBytes(9).toString("base64url");
  guardarAdmin("admin", clave);
  console.log("\n================================================================");
  console.log("  Se creó el acceso al panel de administración:");
  console.log("    Usuario:    admin");
  console.log(`    Contraseña: ${clave}`);
  console.log("  Guárdala. Puedes cambiarla desde el panel (pestaña Seguridad).");
  console.log("================================================================\n");
}

/* ---------- Sesiones ---------- */
const sesiones = new Map(); // token -> { usuario, vence }
function crearSesion(usuario) {
  const token = crypto.randomBytes(32).toString("hex");
  sesiones.set(token, { usuario, vence: Date.now() + DURACION_SESION });
  return token;
}
function leerCookies(req) {
  return Object.fromEntries((req.headers.cookie || "").split(";").map((c) => c.trim().split("=")).filter((p) => p.length === 2));
}
function sesionActual(req) {
  const token = leerCookies(req).dmx_sesion;
  const s = token && sesiones.get(token);
  if (!s) return null;
  if (s.vence < Date.now()) { sesiones.delete(token); return null; }
  s.vence = Date.now() + DURACION_SESION; // renovación por actividad
  return { token, ...s };
}
function cookieSesion(token, maxAge) {
  const seguro = process.env.COOKIE_SECURE === "1" ? "; Secure" : "";
  return `dmx_sesion=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${seguro}`;
}
setInterval(() => { const ahora = Date.now(); for (const [t, s] of sesiones) if (s.vence < ahora) sesiones.delete(t); }, 10 * 60 * 1000).unref();

/* ---------- Límite de intentos de login ---------- */
const intentos = new Map(); // ip -> { n, desde }
function bloqueado(ip) {
  const r = intentos.get(ip);
  if (!r) return false;
  if (Date.now() - r.desde > 15 * 60 * 1000) { intentos.delete(ip); return false; }
  return r.n >= 5;
}
function registrarFallo(ip) {
  const r = intentos.get(ip);
  if (!r || Date.now() - r.desde > 15 * 60 * 1000) intentos.set(ip, { n: 1, desde: Date.now() });
  else r.n++;
}

/* ---------- Utilidades HTTP ---------- */
const TIPOS = {
  ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8", ".png": "image/png", ".jpg": "image/jpeg", ".jpeg": "image/jpeg",
  ".webp": "image/webp", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".txt": "text/plain; charset=utf-8",
};
const CABECERAS_SEGURIDAD = {
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "strict-origin-when-cross-origin",
  "X-Frame-Options": "SAMEORIGIN",
};
function enviarJSON(res, codigo, datos, extra = {}) {
  res.writeHead(codigo, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...CABECERAS_SEGURIDAD, ...extra });
  res.end(JSON.stringify(datos));
}
function leerCuerpo(req) {
  return new Promise((ok, mal) => {
    let tam = 0; const partes = [];
    req.on("data", (c) => {
      tam += c.length;
      if (tam > MAX_CUERPO) { mal(Object.assign(new Error("Archivo demasiado grande"), { codigo: 413 })); req.destroy(); return; }
      partes.push(c);
    });
    req.on("end", () => {
      try { ok(JSON.parse(Buffer.concat(partes).toString("utf8") || "{}")); }
      catch { mal(Object.assign(new Error("JSON inválido"), { codigo: 400 })); }
    });
    req.on("error", mal);
  });
}
// Las peticiones que modifican datos deben venir del propio panel (defensa CSRF)
function origenValido(req) {
  return req.headers["x-requested-with"] === "distrimax-admin" && (req.headers["content-type"] || "").startsWith("application/json");
}

/* ---------- Validación del catálogo ---------- */
const errorDatos = (m) => Object.assign(new Error(m), { codigo: 400 });
const HEX = /^#[0-9a-fA-F]{6}$/;
const texto = (v, max = 200) => String(v ?? "").slice(0, max).trim();
const numero = (v) => (v === null || v === "" || v === undefined ? null : Number.isFinite(Number(v)) && Number(v) >= 0 ? Math.round(Number(v) * 100) / 100 : null);
const color = (v, def) => (HEX.test(String(v)) ? String(v) : def);
const url = (v) => (/^https?:\/\/[^\s"'<>]+$/i.test(String(v || "")) ? String(v) : "");
const rutaImagen = (v) => (/^img\/[\w\-./]+\.(jpe?g|png|webp)$/i.test(String(v || "")) && !String(v).includes("..") ? String(v) : "");
const slug = (v) => texto(v, 60).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const ENVASES = ["pollo", "pata", "filet", "cms", "huevos", "bolsa", "caja", "botella", "lata", "bidon", "rollo", "tubo", "paquete"];

function validarCatalogo(d) {
  if (!d || typeof d !== "object") throw errorDatos("Datos inválidos");
  const c = d.config || {};
  const config = {
    empresa: texto(c.empresa, 80) || "Avícola DistriMax",
    eslogan: texto(c.eslogan, 120),
    whatsapp: texto(c.whatsapp, 20).replace(/\D/g, ""),
    telefono: texto(c.telefono, 40),
    email: texto(c.email, 120),
    horario: texto(c.horario, 120),
    moneda: texto(c.moneda, 4) || "$",
    pedidoMinimo: numero(c.pedidoMinimo) || 0,
    instagram: url(c.instagram),
    facebook: url(c.facebook),
    zonas: (Array.isArray(c.zonas) ? c.zonas : []).map((z) => texto(z, 80)).filter(Boolean).slice(0, 30),
    sucursales: (Array.isArray(c.sucursales) ? c.sucursales : []).slice(0, 20).map((s, i) => ({
      id: slug(s.id || s.nombre) || `sucursal-${i + 1}`,
      nombre: texto(s.nombre, 80),
      direccion: texto(s.direccion, 120),
      localidad: texto(s.localidad, 120),
      horario: texto(s.horario, 120),
      imagen: rutaImagen(s.imagen),
      mapa: texto(s.mapa, 200),
    })),
  };

  const categorias = (Array.isArray(d.categorias) ? d.categorias : []).slice(0, 50).map((k) => {
    const il = k.ilus || {};
    return {
      id: slug(k.id || k.nombre),
      foto: rutaImagen(k.foto),
      nombre: texto(k.nombre, 60),
      descripcion: texto(k.descripcion, 160),
      color: color(k.color, "#EF8225"),
      tinte: color(k.tinte, "#FFF3E7"),
      ilus: { envase: ENVASES.includes(il.envase) ? il.envase : "caja", color: color(il.color, "#F4CDA5"), acento: color(il.acento, "#EF8225"), rotulo: texto(il.rotulo, 14) },
    };
  }).filter((k) => k.id && k.nombre);
  if (!categorias.length) throw errorDatos("Debe haber al menos una categoría");
  const idsCat = new Set(categorias.map((k) => k.id));
  if (new Set(categorias.map((k) => k.id)).size !== categorias.length) throw errorDatos("Hay categorías con el mismo nombre");

  const vistos = new Set();
  const productos = (Array.isArray(d.productos) ? d.productos : []).slice(0, 2000).map((p) => {
    let id = Number.isInteger(Number(p.id)) && Number(p.id) > 0 ? Number(p.id) : 0;
    if (!id || vistos.has(id)) id = Math.max(0, ...vistos) + 1;
    vistos.add(id);
    const out = {
      id,
      sku: texto(p.sku, 30),
      nombre: texto(p.nombre, 120),
      marca: texto(p.marca, 60),
      categoria: idsCat.has(p.categoria) ? p.categoria : categorias[0]?.id || "",
      presentacion: texto(p.presentacion, 80),
      unidad: texto(p.unidad, 20) || "unidad",
      precio: numero(p.precio),
      canal: p.canal === "minorista" ? "minorista" : "mayorista",
      conservacion: ["Fresco", "Congelado", "Seco"].includes(p.conservacion) ? p.conservacion : "Fresco",
      activo: p.activo !== false,
      envase: ENVASES.includes(p.envase) ? p.envase : "caja",
      color: color(p.color, "#F4CDA5"),
      acento: color(p.acento, "#EF8225"),
      rotulo: texto(p.rotulo, 14),
    };
    const vs = (Array.isArray(p.variantes) ? p.variantes : []).slice(0, 30)
      .map((v) => ({ nombre: texto(v?.nombre, 120), precio: numero(v?.precio) }))
      .filter((v) => v.nombre);
    if (vs.length > 1) {
      out.variantes = vs;
      const precios = vs.map((v) => v.precio).filter((x) => x !== null);
      out.precio = precios.length ? Math.min(...precios) : null;
    }
    const pa = numero(p.precioAnterior); if (pa && out.precio && pa > out.precio && !out.variantes) out.precioAnterior = pa;
    const u = numero(p.unidades); if (u) out.unidades = u;
    const kg = numero(p.kg); if (kg) out.kg = kg;
    if (p.destacado) out.destacado = true;
    if (p.nuevo) out.nuevo = true;
    const det = texto(p.detalle, 20); if (det) out.detalle = det;
    const img = rutaImagen(p.imagen); if (img) out.imagen = img;
    return out;
  }).filter((p) => p.nombre);

  return { config, categorias, productos };
}

async function guardarCatalogo(datos) {
  // Respaldo de la versión anterior (se guardan las últimas 30)
  if (fs.existsSync(CATALOGO)) {
    const marca = new Date().toISOString().replace(/[:.]/g, "-");
    await fsp.copyFile(CATALOGO, path.join(RESPALDOS, `catalogo-${marca}.json`));
    const lista = (await fsp.readdir(RESPALDOS)).filter((f) => f.endsWith(".json")).sort();
    for (const f of lista.slice(0, Math.max(0, lista.length - 30))) await fsp.unlink(path.join(RESPALDOS, f));
  }
  const tmp = CATALOGO + ".tmp";
  await fsp.writeFile(tmp, JSON.stringify(datos, null, 2));
  await fsp.rename(tmp, CATALOGO);
}

/* ---------- Subida de imágenes ---------- */
function tipoImagen(buf) {
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf.slice(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "png";
  if (buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP") return "webp";
  return null;
}

/* ---------- Archivos estáticos ---------- */
// Solo se sirven estas carpetas y archivos. data/, server.js, etc. quedan inaccesibles.
const PERMITIDOS = /^\/(index\.html|catalogo\.html|admin\.html|robots\.txt|(css|js|img)\/[\w\-./]+)$/;
async function servirEstatico(req, res, ruta) {
  if (ruta === "/") ruta = "/index.html";
  if (ruta === "/admin" || ruta === "/admin/") ruta = "/admin.html";
  if (!PERMITIDOS.test(ruta) || ruta.includes("..")) return noEncontrado(res);
  const archivo = path.join(RAIZ, path.normalize(ruta));
  if (!archivo.startsWith(RAIZ + path.sep)) return noEncontrado(res);
  try {
    const st = await fsp.stat(archivo);
    if (!st.isFile()) return noEncontrado(res);
    const ext = path.extname(archivo).toLowerCase();
    const cabeceras = { "Content-Type": TIPOS[ext] || "application/octet-stream", ...CABECERAS_SEGURIDAD };
    cabeceras["Cache-Control"] = /\.(jpe?g|png|webp|svg)$/.test(ext) ? "public, max-age=86400" : "no-cache";
    if (ruta === "/admin.html") { cabeceras["X-Robots-Tag"] = "noindex, nofollow"; cabeceras["X-Frame-Options"] = "DENY"; }
    res.writeHead(200, cabeceras);
    fs.createReadStream(archivo).pipe(res);
  } catch { noEncontrado(res); }
}
function noEncontrado(res) {
  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8", ...CABECERAS_SEGURIDAD });
  res.end("No encontrado");
}

/* ---------- API ---------- */
async function api(req, res, ruta) {
  const ip = req.socket.remoteAddress || "";
  const metodo = req.method;

  // Público: catálogo (solo productos activos)
  if (ruta === "/api/catalogo" && metodo === "GET") {
    const d = JSON.parse(await fsp.readFile(CATALOGO, "utf8"));
    d.productos = d.productos.filter((p) => p.activo !== false);
    return enviarJSON(res, 200, d);
  }

  if (ruta === "/api/login" && metodo === "POST") {
    if (!origenValido(req)) return enviarJSON(res, 403, { error: "Origen no permitido" });
    if (bloqueado(ip)) return enviarJSON(res, 429, { error: "Demasiados intentos. Espera 15 minutos." });
    const { usuario, clave } = await leerCuerpo(req);
    const admin = leerAdmin();
    const a = Buffer.from(String(usuario || "")), b = Buffer.from(admin.usuario);
    const usuarioOk = a.length === b.length && crypto.timingSafeEqual(a, b);
    if (!(usuarioOk & verificarClave(clave || "", admin))) {
      registrarFallo(ip);
      await new Promise((r) => setTimeout(r, 600));
      return enviarJSON(res, 401, { error: "Usuario o contraseña incorrectos" });
    }
    intentos.delete(ip);
    const token = crearSesion(admin.usuario);
    return enviarJSON(res, 200, { ok: true, usuario: admin.usuario }, { "Set-Cookie": cookieSesion(token, DURACION_SESION / 1000) });
  }

  // A partir de aquí, todo requiere sesión
  const sesion = sesionActual(req);

  if (ruta === "/api/sesion" && metodo === "GET") {
    return sesion ? enviarJSON(res, 200, { ok: true, usuario: sesion.usuario }) : enviarJSON(res, 401, { ok: false });
  }
  if (!sesion) return enviarJSON(res, 401, { error: "Sesión vencida. Vuelve a ingresar." });
  if (metodo !== "GET" && !origenValido(req)) return enviarJSON(res, 403, { error: "Origen no permitido" });

  if (ruta === "/api/logout" && metodo === "POST") {
    sesiones.delete(sesion.token);
    return enviarJSON(res, 200, { ok: true }, { "Set-Cookie": cookieSesion("", 0) });
  }

  if (ruta === "/api/admin/catalogo" && metodo === "GET") {
    return enviarJSON(res, 200, JSON.parse(await fsp.readFile(CATALOGO, "utf8")));
  }

  if (ruta === "/api/admin/catalogo" && metodo === "PUT") {
    const datos = validarCatalogo(await leerCuerpo(req));
    await guardarCatalogo(datos);
    return enviarJSON(res, 200, { ok: true, catalogo: datos });
  }

  if (ruta === "/api/admin/imagen" && metodo === "POST") {
    const { nombre, datos } = await leerCuerpo(req);
    const buf = Buffer.from(String(datos || "").replace(/^data:[^,]+,/, ""), "base64");
    if (buf.length < 100) return enviarJSON(res, 400, { error: "Imagen vacía" });
    if (buf.length > 5 * 1024 * 1024) return enviarJSON(res, 413, { error: "La imagen supera 5 MB" });
    const ext = tipoImagen(buf);
    if (!ext) return enviarJSON(res, 400, { error: "Formato no permitido (usa JPG, PNG o WEBP)" });
    const base = slug(String(nombre || "imagen").replace(/\.[^.]+$/, "")) || "imagen";
    const archivo = `${base}-${Date.now().toString(36)}.${ext}`;
    await fsp.writeFile(path.join(SUBIDAS, archivo), buf);
    return enviarJSON(res, 200, { ok: true, ruta: `img/subidas/${archivo}` });
  }

  if (ruta === "/api/admin/clave" && metodo === "POST") {
    const { actual, nueva } = await leerCuerpo(req);
    const admin = leerAdmin();
    if (!verificarClave(actual || "", admin)) return enviarJSON(res, 400, { error: "La contraseña actual no es correcta" });
    if (typeof nueva !== "string" || nueva.length < 6) return enviarJSON(res, 400, { error: "La nueva contraseña debe tener al menos 6 caracteres" });
    guardarAdmin(admin.usuario, nueva);
    for (const [t] of sesiones) if (t !== sesion.token) sesiones.delete(t); // cierra otras sesiones
    return enviarJSON(res, 200, { ok: true });
  }

  if (ruta === "/api/admin/respaldos" && metodo === "GET") {
    const lista = (await fsp.readdir(RESPALDOS)).filter((f) => f.endsWith(".json")).sort().reverse();
    return enviarJSON(res, 200, { respaldos: lista });
  }

  if (ruta === "/api/admin/restaurar" && metodo === "POST") {
    const { archivo } = await leerCuerpo(req);
    if (!/^catalogo-[\w-]+\.json$/.test(String(archivo))) return enviarJSON(res, 400, { error: "Respaldo inválido" });
    const datos = validarCatalogo(JSON.parse(await fsp.readFile(path.join(RESPALDOS, archivo), "utf8")));
    await guardarCatalogo(datos);
    return enviarJSON(res, 200, { ok: true, catalogo: datos });
  }

  return enviarJSON(res, 404, { error: "No encontrado" });
}

/* ---------- Servidor ---------- */
const servidor = http.createServer(async (req, res) => {
  let ruta;
  try { ruta = decodeURIComponent(new URL(req.url, "http://x").pathname); }
  catch { return noEncontrado(res); }
  try {
    if (ruta.startsWith("/api/")) return await api(req, res, ruta);
    if (req.method !== "GET" && req.method !== "HEAD") return noEncontrado(res);
    return await servirEstatico(req, res, ruta);
  } catch (e) {
    console.error(e);
    if (!res.headersSent) enviarJSON(res, e.codigo || 500, { error: e.codigo ? e.message : "Error del servidor" });
  }
});

servidor.listen(PUERTO, () => {
  console.log(`Avícola DistriMax en http://localhost:${PUERTO}`);
  console.log(`Panel de administración: http://localhost:${PUERTO}/admin`);
});
