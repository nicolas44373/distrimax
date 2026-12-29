/* =========================================================================
   DISTRIMAX · Núcleo compartido
   Iconos, ilustraciones de envases, carrito, buscador, vista rápida,
   cabecera, pie de página y animaciones.
   ========================================================================= */

/* ---------- Utilidades ---------- */
const $  = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];
const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const fmt = (n) => (n == null ? "Consultar" : `${CONFIG.moneda} ${Math.round(n).toLocaleString("es-AR")}`);
const waLink = (texto) => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
const categoria = (id) => CATEGORIAS.find((c) => c.id === id);
const producto = (id) => PRODUCTOS.find((p) => p.id === id);
const normalizar = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const descuento = (p) => (p.precioAnterior && p.precio ? Math.round((1 - p.precio / p.precioAnterior) * 100) : 0);
const reducirMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Iconos (trazos estilo Lucide) ---------- */
const ICONOS = {
  buscar: '<circle cx="11" cy="11" r="7.5"/><path d="m20.5 20.5-4-4"/>',
  bolsa: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  cerrar: '<path d="M18 6 6 18M6 6l12 12"/>',
  telefono: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail: '<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
  ubicacion: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  reloj: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
  camion: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><path d="M15 18H9"/><path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
  etiqueta: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r="1"/>',
  paquete: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
  escudo: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
  chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
  flecha: '<path d="M5 12h14M13 5l7 7-7 7"/>',
  der: '<path d="m9 18 6-6-6-6"/>',
  izq: '<path d="m15 18-6-6 6-6"/>',
  abajo: '<path d="m6 9 6 6 6-6"/>',
  mas: '<path d="M12 5v14M5 12h14"/>',
  menos: '<path d="M5 12h14"/>',
  basura: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  grilla: '<rect width="7" height="7" x="3" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="3" rx="1.5"/><rect width="7" height="7" x="14" y="14" rx="1.5"/><rect width="7" height="7" x="3" y="14" rx="1.5"/>',
  lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  filtros: '<path d="M21 4h-7M10 4H3M21 12h-9M8 12H3M21 20h-5M12 20H3M14 2v4M8 10v4M16 18v4"/>',
  check: '<path d="M20 6 9 17l-5-5"/>',
  ojo: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  tienda: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-2-.9 2.7 2.7 0 0 1-4 0 2.7 2.7 0 0 1-4 0 2.7 2.7 0 0 1-4 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2Z"/>',
  lista2: '<rect width="8" height="4" x="8" y="2" rx="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><path d="M12 11h4M12 16h4M8 11h.01M8 16h.01"/>',
  tarjeta: '<rect width="20" height="14" x="2" y="5" rx="2"/><path d="M2 10h20"/>',
  usuarios: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
  instagram: '<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
  facebook: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
  enviar: '<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
  volver: '<path d="M19 12H5M12 19l-7-7 7-7"/>',
  navegar: '<path d="M3 11 22 2l-9 19-2-8Z"/>',
  frio: '<path d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/><path d="m9 3 3 3 3-3M9 21l3-3 3 3M3 9l3 3-3 3M21 9l-3 3 3 3"/>',
  mapa: '<path d="M14.1 6.1 9.9 3.9a2 2 0 0 0-1.8 0L3.6 6.2A1 1 0 0 0 3 7.1v12.3a1 1 0 0 0 1.4.9l3.7-1.9a2 2 0 0 1 1.8 0l4.2 2.2a2 2 0 0 0 1.8 0l4.5-2.3a1 1 0 0 0 .6-.9V5.1a1 1 0 0 0-1.4-.9l-3.7 1.9a2 2 0 0 1-1.8 0Z"/><path d="M15 6v15M9 3.5v15"/>',
};
const icono = (n, cls = "") =>
  `<svg class="ico ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONOS[n] || ""}</svg>`;

const WHATSAPP_SVG = `<svg class="ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.47-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.21 3.07.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 7c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z"/></svg>`;

const LOGO = () => `
  <img class="logo-gallo" src="img/logo-gallo.png" alt="" width="48" height="48">
  <span class="logo-texto"><small>AVÍCOLA</small><strong>Distri<em>Max</em></strong></span>`;

const precioRef = (p) =>
  p.precio && p.unidades ? `${fmt(p.precio / p.unidades)} c/u` : "";
const porUnidad = (p) => `/ ${esc(p.unidad)}`;

/* ---------- Presentaciones (variantes con su propio precio) ---------- */
const variantesDe = (p) => (Array.isArray(p.variantes) && p.variantes.length > 1 ? p.variantes : null);
const precioDe = (p, v) => { const vs = variantesDe(p); return vs && vs[v] ? vs[v].precio : p.precio; };
const presTexto = (p) => p.presentacion || (variantesDe(p) ? `${p.variantes.length} presentaciones` : "");
const nombreVariante = (p, v) => variantesDe(p)?.[v]?.nombre || "";
// Por defecto se elige la presentación más económica
const varianteInicial = (p) => {
  const vs = variantesDe(p);
  if (!vs) return 0;
  let m = 0;
  vs.forEach((x, i) => { if (x.precio != null && (vs[m].precio == null || x.precio < vs[m].precio)) m = i; });
  return m;
};
const selectorVariantes = (p, sel = varianteInicial(p)) => {
  const vs = variantesDe(p);
  if (!vs) return "";
  return `<label class="variante"><span class="solo-lectores">Presentación de ${esc(p.nombre)}</span>
    <select data-variante="${p.id}">${vs.map((x, i) => `<option value="${i}" ${i === sel ? "selected" : ""}>${esc(x.nombre)}${x.precio != null ? ` · ${fmt(x.precio)}` : ""}</option>`).join("")}</select></label>`;
};
// Texto de zonas a partir de CONFIG.zonas (corto: abrevia San Miguel de Tucumán)
const zonasTexto = (corto = false) => {
  const z = CONFIG.zonas.map((x) => (corto && /san miguel de tucum/i.test(x) ? "SMT" : x));
  return z.length > 1 ? z.slice(0, -1).join(", ") + " y " + z[z.length - 1] : z.join("");
};
const mapsDir = (q) => `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
const mapsVer = (q) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const mapsEmbed = (q) => `https://maps.google.com/maps?q=${encodeURIComponent(q)}&z=15&output=embed`;

/* ---------- Ilustración de envases (SVG generado) ---------- */
let _svgId = 0;
function hexRgb(h) {
  h = h.replace("#", "");
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  const n = parseInt(h, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
function mezclar(hex, con, t) {
  const a = hexRgb(hex), b = hexRgb(con);
  return "#" + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, "0")).join("");
}
function contraste(hex) {
  const [r, g, b] = hexRgb(hex).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.45 ? "#0F172A" : "#FFFFFF";
}

function envaseSVG(p) {
  const n = ++_svgId;
  const c = p.color || "#94A3B8";
  const a = p.acento || "#0F172A";
  const oscuro = mezclar(c, "#000000", 0.22);
  const claro = mezclar(c, "#FFFFFF", 0.35);
  const rot = esc(p.rotulo || "");
  const det = esc(p.detalle || "");
  const brillo = `url(#b${n})`;

  const etiqueta = (x, y, w, h, r = 6) => {
    const fs = Math.min(15, (w - 12) / Math.max(rot.length * 0.7, 1));
    const tc = contraste(a);
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${a}"/>
      <text x="${x + w / 2}" y="${y + h * 0.5}" text-anchor="middle" font-family="Manrope, Inter, sans-serif" font-weight="800" font-size="${fs.toFixed(1)}" letter-spacing=".5" fill="${tc}">${rot}</text>
      <text x="${x + w / 2}" y="${y + h * 0.8}" text-anchor="middle" font-family="Inter, sans-serif" font-weight="600" font-size="8" fill="${tc}" opacity=".82">${det}</text>`;
  };

  const sticker = (x, y, w, h) => {
    const fs = Math.min(10, (w - 8) / Math.max(rot.length * 0.68, 1));
    return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${a}"/>
      <text x="${x + w / 2}" y="${y + h / 2 + fs * 0.36}" text-anchor="middle" font-family="Manrope, Inter, sans-serif" font-weight="800" font-size="${fs.toFixed(1)}" fill="${contraste(a)}">${rot}</text>`;
  };
  const bandeja = `<path d="M28 138h144l-14 36H42Z" fill="#E7E5E4"/><path d="M28 138h144l-3 8H31Z" fill="#F5F5F4"/>`;
  const hueso = "#FFF7ED";

  let cuerpo = "";
  switch (p.envase) {
    case "pollo":
      cuerpo = `${bandeja}
        <path d="M66 110c-16-12-24-32-15-46 7-10 19-6 23 7 4 12 5 26 4 39Z" fill="${c}"/>
        <path d="M134 110c16-12 24-32 15-46-7-10-19-6-23 7-4 12-5 26-4 39Z" fill="${c}"/>
        <circle cx="50" cy="60" r="7" fill="${hueso}"/><circle cx="57" cy="55" r="6" fill="${hueso}"/>
        <circle cx="150" cy="60" r="7" fill="${hueso}"/><circle cx="143" cy="55" r="6" fill="${hueso}"/>
        <ellipse cx="100" cy="114" rx="62" ry="38" fill="${c}"/>
        <ellipse cx="100" cy="114" rx="62" ry="38" fill="${brillo}"/>
        <path d="M100 80q-6 34 0 68" stroke="${oscuro}" stroke-opacity=".35" stroke-width="2" fill="none"/>
        <path d="M42 118q-9 15 6 26 11-4 13-17Z" fill="${oscuro}" opacity=".3"/>
        <path d="M158 118q9 15-6 26-11-4-13-17Z" fill="${oscuro}" opacity=".3"/>
        ${sticker(116, 150, 50, 18)}`;
      break;
    case "pata": {
      const pieza = `<path d="M-30 6C-34-18-10-30 8-22L40-50c5-6 13 0 8 6L22-12C30 8 10 26-8 24-20 22-28 16-30 6Z" fill="${c}"/>
        <path d="M-30 6C-34-18-10-30 8-22L40-50c5-6 13 0 8 6L22-12C30 8 10 26-8 24-20 22-28 16-30 6Z" fill="${brillo}"/>
        <path d="M-18 10c10 6 22 4 30-6" stroke="${oscuro}" stroke-opacity=".3" stroke-width="2" fill="none"/>
        <circle cx="46" cy="-52" r="6" fill="${hueso}"/><circle cx="52" cy="-46" r="6" fill="${hueso}"/>`;
      cuerpo = `${bandeja}
        <g transform="translate(78 112) rotate(-8)">${pieza}</g>
        <g transform="translate(128 126) rotate(8) scale(-1 1)">${pieza}</g>
        ${sticker(116, 150, 50, 18)}`;
      break;
    }
    case "filet": {
      const f = `<path d="M0 0C20-26 70-26 88-6c6 8-2 16-14 16C46 14 16 14 0 0Z" fill="${c}"/>
        <path d="M0 0C20-26 70-26 88-6c6 8-2 16-14 16C46 14 16 14 0 0Z" fill="${brillo}"/>
        <path d="M14-2c20-10 46-12 66-4" stroke="${oscuro}" stroke-opacity=".25" stroke-width="2" fill="none"/>`;
      cuerpo = `${bandeja}
        <g transform="translate(54 98) rotate(-8)">${f}</g>
        <g transform="translate(50 118) rotate(3)">${f}</g>
        <g transform="translate(60 136) rotate(-3)">${f}</g>
        ${sticker(116, 152, 50, 18)}`;
      break;
    }
    case "cms": {
      let puntos = "";
      for (let i = 0; i < 46; i++) {
        const x = 60 + ((i * 37) % 80), y = 102 + ((i * 23) % 36);
        puntos += `<circle cx="${x}" cy="${y}" r="${1.6 + (i % 3) * 0.7}" fill="${oscuro}" opacity=".35"/>`;
      }
      cuerpo = `${bandeja}
        <path d="M44 142C48 104 74 88 100 88s52 16 56 54Z" fill="${c}"/>
        <path d="M44 142C48 104 74 88 100 88s52 16 56 54Z" fill="${brillo}"/>
        ${puntos}
        ${sticker(116, 150, 50, 18)}`;
      break;
    }
    case "huevos": {
      const carton = "#D8C4A4", cartonOsc = "#BFA785";
      let filas = "";
      for (let r = 0; r < 3; r++) {
        const y = 106 + r * 21, sep = 25 + r * 2.5, rx = 10.5 + r, ry = 8.5 + r * 0.8;
        for (let k = 0; k < 5; k++) {
          const x = 100 + (k - 2) * sep;
          filas += `<ellipse cx="${x}" cy="${y + 4}" rx="${rx + 2.5}" ry="${ry}" fill="${cartonOsc}" opacity=".7"/>
            <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/>
            <ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${brillo}"/>
            <ellipse cx="${x - rx * 0.35}" cy="${y - ry * 0.35}" rx="${rx * 0.3}" ry="${ry * 0.25}" fill="#fff" opacity=".6"/>`;
        }
      }
      cuerpo = `<path d="M40 90h120l16 66H24Z" fill="${carton}"/>
        ${filas}
        <path d="M24 156h152l-6 20H30Z" fill="${cartonOsc}"/>
        ${sticker(112, 159, 56, 14)}`;
      break;
    }
    case "caja":
      cuerpo = `
        <path d="M58 48 76 36h76l-18 12Z" fill="${claro}"/>
        <path d="M134 48 152 36v128l-18 12Z" fill="${oscuro}"/>
        <rect x="58" y="48" width="76" height="128" fill="${c}"/>
        <rect x="58" y="48" width="76" height="128" fill="${brillo}"/>
        ${etiqueta(58, 92, 76, 46, 0)}`;
      break;
    case "bolsa":
      cuerpo = `
        <path d="M60 46h80q7 64 0 124H60q-7-60 0-124Z" fill="${c}"/>
        <path d="M60 46h80q7 64 0 124H60q-7-60 0-124Z" fill="${brillo}"/>
        <rect x="57" y="34" width="86" height="15" rx="2" fill="${oscuro}"/>
        <path d="M57 34h86" stroke="${claro}" stroke-width="2" stroke-dasharray="3 3"/>
        <rect x="57" y="166" width="86" height="10" rx="2" fill="${oscuro}"/>
        ${etiqueta(68, 86, 64, 50, 9)}`;
      break;
    case "botella":
      cuerpo = `
        <rect x="88" y="18" width="24" height="15" rx="3" fill="${a}"/>
        <rect x="88" y="29" width="24" height="3" fill="${mezclar(a, "#000000", 0.25)}"/>
        <path d="M90 32h20v14q22 12 22 38v82q0 10-10 10H78q-10 0-10-10V84q0-26 22-38Z" fill="${c}"/>
        <path d="M90 32h20v14q22 12 22 38v82q0 10-10 10H78q-10 0-10-10V84q0-26 22-38Z" fill="${brillo}"/>
        ${etiqueta(68, 102, 64, 46, 0)}`;
      break;
    case "lata":
      cuerpo = `
        <rect x="68" y="40" width="64" height="136" rx="9" fill="${c}"/>
        <rect x="68" y="40" width="64" height="136" rx="9" fill="${brillo}"/>
        <ellipse cx="100" cy="42" rx="32" ry="6" fill="#D1D5DB"/>
        <ellipse cx="100" cy="42" rx="25" ry="4" fill="#9CA3AF"/>
        <rect x="70" y="166" width="60" height="9" rx="4" fill="#CBD5E1"/>
        ${etiqueta(68, 90, 64, 44, 0)}`;
      break;
    case "bidon":
      cuerpo = `
        <rect x="93" y="30" width="22" height="14" rx="3" fill="${a}"/>
        <path d="M62 72q0-16 16-16h18V44h16v12h12q14 0 14 16v92q0 12-12 12H74q-12 0-12-12Z" fill="${c}"/>
        <path d="M62 72q0-16 16-16h18V44h16v12h12q14 0 14 16v92q0 12-12 12H74q-12 0-12-12Z" fill="${brillo}"/>
        <path d="M116 60h10a9 9 0 0 1 9 9v22" fill="none" stroke="${oscuro}" stroke-width="5" stroke-linecap="round"/>
        ${etiqueta(70, 100, 60, 50, 6)}`;
      break;
    case "rollo":
      cuerpo = `
        <rect x="52" y="42" width="96" height="134" rx="18" fill="${c}"/>
        <rect x="52" y="42" width="96" height="134" rx="18" fill="${brillo}"/>
        <ellipse cx="77" cy="48" rx="21" ry="7" fill="${claro}" stroke="${oscuro}" stroke-opacity=".25"/>
        <ellipse cx="123" cy="48" rx="21" ry="7" fill="${claro}" stroke="${oscuro}" stroke-opacity=".25"/>
        <ellipse cx="77" cy="48" rx="6" ry="2.2" fill="${oscuro}" opacity=".5"/>
        <ellipse cx="123" cy="48" rx="6" ry="2.2" fill="${oscuro}" opacity=".5"/>
        <path d="M100 56v116" stroke="${oscuro}" stroke-opacity=".18" stroke-width="2"/>
        ${etiqueta(62, 94, 76, 46, 9)}`;
      break;
    case "tubo":
      cuerpo = `
        <rect x="80" y="22" width="40" height="22" rx="6" fill="${a}"/>
        <path d="M72 54q0-12 12-12h32q12 0 12 12v114q0 8-8 8H80q-8 0-8-8Z" fill="${c}"/>
        <path d="M72 54q0-12 12-12h32q12 0 12 12v114q0 8-8 8H80q-8 0-8-8Z" fill="${brillo}"/>
        ${etiqueta(72, 96, 56, 46, 0)}`;
      break;
    default: // paquete
      cuerpo = `
        <rect x="34" y="72" width="12" height="96" rx="3" fill="${oscuro}"/>
        <rect x="154" y="72" width="12" height="96" rx="3" fill="${oscuro}"/>
        <rect x="42" y="66" width="116" height="108" rx="12" fill="${c}"/>
        <rect x="42" y="66" width="116" height="108" rx="12" fill="${brillo}"/>
        ${etiqueta(62, 94, 76, 50, 8)}`;
  }

  return `<svg class="envase" viewBox="0 0 200 200" role="img" aria-label="${esc(p.nombre || p.rotulo || "")}">
    <defs><linearGradient id="b${n}" x1="0" x2="1">
      <stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".28" stop-color="#fff" stop-opacity=".06"/>
      <stop offset=".62" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/>
    </linearGradient></defs>
    <ellipse cx="100" cy="182" rx="50" ry="6" fill="#0F172A" opacity=".13"/>
    ${cuerpo}
  </svg>`;
}

const visual = (p) => (p.imagen ? `<img src="${esc(p.imagen)}" alt="${esc(p.nombre)}" loading="lazy">` : envaseSVG(p));

/* ---------- Tarjeta de producto ---------- */
function tarjetaProducto(p) {
  const cat = categoria(p.categoria);
  const d = descuento(p);
  const badges = [
    d ? `<span class="badge badge-oferta">-${d}%</span>` : "",
    p.nuevo ? `<span class="badge badge-nuevo">Nuevo</span>` : "",
    p.destacado && !d ? `<span class="badge badge-destacado">Destacado</span>` : "",
  ].join("");
  const ref = precioRef(p);
  const unitario = ref ? `<span class="precio-unidad">${ref}</span>` : "";

  return `
  <article class="producto" data-id="${p.id}">
    <div class="producto-media" style="--tinte:${cat ? cat.tinte : "#F1F5F9"}">
      <div class="badges">${badges}</div>
      <button class="btn-vista" data-vista="${p.id}" aria-label="Vista rápida de ${esc(p.nombre)}">${icono("ojo")}</button>
      <button class="producto-visual" data-vista="${p.id}" tabindex="-1" aria-hidden="true">${visual(p)}</button>
    </div>
    <div class="producto-info">
      <span class="producto-cat">${esc(cat ? cat.nombre : "")}${p.marca && p.marca !== cat?.nombre ? ` · <b class="marca">${esc(p.marca)}</b>` : ""}</span>
      <h3 class="producto-nombre"><button data-vista="${p.id}">${esc(p.nombre)}</button></h3>
      <span class="producto-pres">${icono("paquete")} ${esc(presTexto(p))}</span>
      <span class="producto-tags"><i class="tag tag-${normalizar(p.conservacion || "")}">${esc(p.conservacion || "")}</i><i class="tag">${p.canal === "mayorista" ? "Por mayor" : "Por menor"}</i></span>
      ${selectorVariantes(p)}
      <div class="producto-precio">
        ${precioDe(p, varianteInicial(p)) == null ? `<span class="precio consultar">Precio a consultar</span>` :
          `<span class="precio" data-precio-txt>${fmt(precioDe(p, varianteInicial(p)))}</span><span class="por">${porUnidad(p)}</span>${p.precioAnterior && !variantesDe(p) ? `<s>${fmt(p.precioAnterior)}</s>` : ""}`}
        ${unitario}
      </div>
      <div class="producto-acciones">
        <div class="stepper" data-stepper>
          <button type="button" data-step="-1" aria-label="Restar">${icono("menos")}</button>
          <input type="number" min="1" value="1" inputmode="numeric" aria-label="Cantidad (${esc(p.unidad)})">
          <button type="button" data-step="1" aria-label="Sumar">${icono("mas")}</button>
        </div>
        <button class="btn-agregar" data-agregar="${p.id}">${icono("bolsa")}<span>Agregar</span></button>
      </div>
    </div>
  </article>`;
}

/* ---------- Carrito ---------- */
const Carrito = {
  clave: "distrimax_avicola_pedido",
  items: [],
  // Cada ítem: { id, v (presentación elegida), cantidad }. La clave une producto y presentación.
  claveDe: (id, v) => `${id}-${v ?? 0}`,
  cargar() {
    try { this.items = JSON.parse(localStorage.getItem(this.clave)) || []; } catch { this.items = []; }
    this.items = this.items.filter((i) => {
      const p = producto(i.id);
      if (!p) return false;
      const vs = variantesDe(p);
      i.v = vs ? (vs[i.v] ? i.v : varianteInicial(p)) : 0;
      return true;
    });
  },
  guardar() {
    try { localStorage.setItem(this.clave, JSON.stringify(this.items)); } catch { /* sin almacenamiento */ }
    renderCarrito();
  },
  buscar(clave) { return this.items.find((i) => this.claveDe(i.id, i.v) === clave); },
  agregar(id, cant = 1, v = 0) {
    const it = this.buscar(this.claveDe(id, v));
    it ? (it.cantidad += cant) : this.items.push({ id, v, cantidad: cant });
    this.guardar();
  },
  fijar(clave, cant) {
    const it = this.buscar(clave);
    if (!it) return;
    if (cant < 1) return this.quitar(clave);
    it.cantidad = cant;
    this.guardar();
  },
  quitar(clave) { this.items = this.items.filter((i) => this.claveDe(i.id, i.v) !== clave); this.guardar(); },
  vaciar() { this.items = []; this.guardar(); },
  get detalle() {
    return this.items.map((i) => {
      const p = producto(i.id);
      return { ...i, p, clave: this.claveDe(i.id, i.v), precio: precioDe(p, i.v), variante: nombreVariante(p, i.v) };
    });
  },
  get bultos() { return this.items.reduce((s, i) => s + i.cantidad, 0); },
  get total() { return this.detalle.reduce((s, i) => s + (i.precio || 0) * i.cantidad, 0); },
  get ahorro() { return this.detalle.reduce((s, i) => s + (i.p.precioAnterior && !i.variante ? (i.p.precioAnterior - i.p.precio) * i.cantidad : 0), 0); },
};

function renderCarrito() {
  $$("[data-contador]").forEach((el) => {
    el.textContent = Carrito.bultos;
    el.classList.toggle("vacio", !Carrito.bultos);
  });
  const lista = $("#carritoLista");
  if (!lista) return;

  const det = Carrito.detalle;
  $("#carritoCantidad").textContent = det.length ? `${det.length} producto${det.length === 1 ? "" : "s"}` : "";
  $("#carrito").classList.toggle("sin-items", !det.length);

  lista.innerHTML = det.length
    ? det.map(({ clave, cantidad, p, precio, variante }) => `
      <li class="item">
        <div class="item-media" style="--tinte:${categoria(p.categoria)?.tinte || "#F1F5F9"}">${visual(p)}</div>
        <div class="item-info">
          <strong>${esc(p.nombre)}</strong>
          <small>${esc(variante || presTexto(p))} · ${fmt(precio)} ${porUnidad(p)}</small>
          <div class="stepper stepper-sm">
            <button data-item-step="${clave}" data-delta="-1" aria-label="Restar">${icono("menos")}</button>
            <input type="number" min="1" value="${cantidad}" data-item-input="${clave}" aria-label="Cantidad">
            <button data-item-step="${clave}" data-delta="1" aria-label="Sumar">${icono("mas")}</button>
          </div>
        </div>
        <div class="item-fin">
          <span>${precio == null ? "A cotizar" : fmt(precio * cantidad)}</span>
          <button class="btn-icono" data-item-quitar="${clave}" aria-label="Quitar">${icono("basura")}</button>
        </div>
      </li>`).join("")
    : `<li class="carrito-vacio">${icono("bolsa")}<strong>Tu pedido está vacío</strong><p>Explora el catálogo y agrega productos por cajón, caja o bolsa.</p><a href="catalogo.html" class="btn btn-primario">Ir al catálogo</a></li>`;

  const total = Carrito.total;
  $("#carritoSubtotal").textContent = fmt(total);
  $("#carritoAhorro").textContent = `- ${fmt(Carrito.ahorro)}`;
  $("#filaAhorro").hidden = !Carrito.ahorro;
  $("#carritoTotal").textContent = fmt(total);
  $("#notaCotizar").hidden = !det.some((i) => i.precio == null);

  const min = CONFIG.pedidoMinimo || 0;
  const barra = $("#minimo");
  barra.hidden = !min || !det.length;
  if (min) {
    const pct = Math.min(100, (total / min) * 100);
    $("#minimoBarra").style.width = pct + "%";
    $("#minimoTexto").innerHTML = total >= min
      ? `${icono("check")} <span>¡Alcanzaste el pedido mínimo!</span>`
      : `Te faltan <strong>${fmt(min - total)}</strong> para el pedido mínimo de ${fmt(min)}`;
    barra.classList.toggle("ok", total >= min);
  }
  const bloqueado = !det.length || (min && total < min);
  $("#btnContinuar").disabled = bloqueado;
}

function enviarPedido(datos) {
  const det = Carrito.detalle;
  let m = `*NUEVO PEDIDO · ${CONFIG.empresa.toUpperCase()}*\n\n`;
  m += `*Cliente:* ${datos.nombre}\n`;
  if (datos.comercio) m += `*Comercio:* ${datos.comercio}\n`;
  if (datos.cuit) m += `*CUIT/DNI:* ${datos.cuit}\n`;
  if (datos.entrega) m += `*Modalidad:* ${datos.entrega}\n`;
  const envio = !datos.entrega || datos.entrega.startsWith("Envío");
  if (envio && datos.direccion) m += `*Dirección:* ${datos.direccion} (${datos.zona})\n`;
  if (envio && datos.pago) m += `*Pago:* ${datos.pago}\n`;
  m += `\n*Detalle*\n`;
  det.forEach(({ cantidad, p, precio, variante }) => {
    const plural = { "cajón": "cajones", "bolsón": "bolsones" }[p.unidad] || p.unidad + "s";
    const u = `${cantidad} ${cantidad > 1 ? plural : p.unidad}`;
    m += `• ${u} — ${p.nombre} (${variante || presTexto(p)})${p.sku ? ` [${p.sku}]` : ""} — ${precio == null ? "a cotizar" : fmt(precio * cantidad)}\n`;
  });
  m += `\n*Total estimado: ${fmt(Carrito.total)}*`;
  if (det.some((i) => i.precio == null)) m += `\n_(más productos a cotizar)_`;
  if (datos.notas) m += `\n\n*Notas:* ${datos.notas}`;
  window.open(waLink(m), "_blank", "noopener");
}

/* ---------- Componentes inyectados ---------- */
function inyectarComponentes() {
  const cats = CATEGORIAS.map((c) => `<li><a href="catalogo.html?cat=${c.id}">${esc(c.nombre)}</a></li>`).join("");
  const anio = new Date().getFullYear();

  document.body.insertAdjacentHTML("beforeend", `
  <!-- Buscador -->
  <div class="buscador-panel" id="buscador" role="dialog" aria-modal="true" aria-label="Buscar productos">
    <div class="contenedor">
      <form class="buscador-form" action="catalogo.html">
        ${icono("buscar")}
        <input type="search" name="q" id="buscadorInput" placeholder="¿Qué producto buscas?" autocomplete="off">
        <button type="button" class="btn-icono" data-cerrar-buscador aria-label="Cerrar">${icono("cerrar")}</button>
      </form>
      <div class="buscador-resultados" id="buscadorResultados"></div>
    </div>
  </div>

  <!-- Carrito -->
  <aside class="carrito" id="carrito" aria-label="Tu pedido" aria-hidden="true">
    <header class="carrito-cabecera">
      <div><h2>Tu pedido</h2><span id="carritoCantidad"></span></div>
      <button class="btn-icono" data-cerrar-carrito aria-label="Cerrar">${icono("cerrar")}</button>
    </header>
    <div class="minimo" id="minimo" hidden>
      <p id="minimoTexto"></p>
      <div class="minimo-pista"><span id="minimoBarra"></span></div>
    </div>
    <div class="carrito-paso" id="paso1">
      <ul class="carrito-lista" id="carritoLista"></ul>
      <footer class="carrito-pie">
        <dl class="resumen">
          <div><dt>Subtotal</dt><dd id="carritoSubtotal"></dd></div>
          <div id="filaAhorro" class="ahorro"><dt>Ahorro en ofertas</dt><dd id="carritoAhorro"></dd></div>
          <div class="total"><dt>Total estimado</dt><dd id="carritoTotal"></dd></div>
        </dl>
        <p class="nota" id="notaCotizar" hidden>Incluye productos con precio a cotizar.</p>
        <button class="btn btn-primario btn-bloque" id="btnContinuar">Continuar ${icono("flecha")}</button>
        <button class="btn-texto" data-vaciar>Vaciar pedido</button>
      </footer>
    </div>
    <form class="carrito-paso carrito-form" id="paso2" hidden>
      <button type="button" class="btn-texto volver" data-volver>${icono("volver")} Volver al pedido</button>
      <h3>Datos para la entrega</h3>
      <label>Nombre y apellido *<input name="nombre" required autocomplete="name"></label>
      <label>Comercio (opcional)<input name="comercio" autocomplete="organization" placeholder="Pollería, carnicería, rotisería…"></label>
      <label>¿Cómo lo recibes?
        <select name="entrega" id="modoEntrega">
          <option>Envío a domicilio</option>
          ${CONFIG.sucursales.map((s) => `<option>Retiro en ${esc(s.nombre)}</option>`).join("")}
        </select>
      </label>
      <div class="dos" data-solo-envio>
        <label>Zona
          <select name="zona">${CONFIG.zonas.map((z) => `<option>${esc(z)}</option>`).join("")}</select>
        </label>
        <label>Forma de pago
          <select name="pago"><option>Efectivo</option><option>Transferencia</option><option>Mercado Pago</option><option>Cuenta corriente</option></select>
        </label>
      </div>
      <label data-solo-envio>Dirección *<input name="direccion" required autocomplete="street-address" placeholder="Calle y número"></label>
      <label>Notas<textarea name="notas" rows="2" placeholder="Horario de recepción, aclaraciones…"></textarea></label>
      <div class="carrito-form-total"><span>Total estimado</span><strong data-total-form></strong></div>
      <button class="btn btn-whatsapp btn-bloque" type="submit">${WHATSAPP_SVG} Enviar pedido por WhatsApp</button>
      <p class="nota">Te confirmamos stock, peso final y horario de entrega por WhatsApp.</p>
    </form>
  </aside>

  <!-- Vista rápida -->
  <div class="modal" id="modal" role="dialog" aria-modal="true" aria-hidden="true">
    <div class="modal-caja" id="modalCaja"></div>
  </div>

  <div class="velo" id="velo"></div>
  <div class="toast" id="toast" role="status" aria-live="polite"></div>

  <a class="wsp-flotante" data-wsp aria-label="Escríbenos por WhatsApp">${WHATSAPP_SVG}<span>¿Necesitas ayuda?</span></a>

  <footer class="pie">
    <div class="contenedor">
      <div class="pie-cta">
        <div><h3>Pollo fresco, directo a tu puerta</h3><p>Envíos a ${esc(zonasTexto())}.</p></div>
        <div class="pie-cta-botones">
          <a href="catalogo.html" class="btn btn-primario">Ver catálogo ${icono("flecha")}</a>
          <a data-wsp class="btn btn-contorno-claro">${WHATSAPP_SVG} WhatsApp</a>
        </div>
      </div>
      <div class="pie-grid">
        <div class="pie-marca">
          <a href="index.html" class="logo logo-claro">${LOGO()}</a>
          <p>Distribuidora avícola en Tucumán. Pollo entero, filet, patamuslo, rebozados, papas, pescados y pan rallado de las mejores marcas.</p>
          <div class="redes">
            <a data-ig aria-label="Instagram">${icono("instagram")}</a>
            <a data-fb aria-label="Facebook">${icono("facebook")}</a>
            <a data-wsp aria-label="WhatsApp">${WHATSAPP_SVG}</a>
          </div>
        </div>
        <div><h4>Productos</h4><ul>${cats}</ul></div>
        <div><h4>Envíos a</h4><ul>${CONFIG.zonas.map((z) => `<li>${esc(z)}</li>`).join("")}</ul></div>
        <div><h4>Sucursales</h4><ul class="pie-contacto">
          ${CONFIG.sucursales.map((s) => `<li>${icono("ubicacion")}<a href="${mapsDir(s.mapa)}" target="_blank" rel="noopener">${esc(s.direccion)}<br><small>${esc(s.localidad)}</small></a></li>`).join("")}
          <li>${icono("telefono")}<a href="tel:${CONFIG.telefono.replace(/[^\d+]/g, "")}">${esc(CONFIG.telefono)}</a></li>
          <li>${icono("reloj")}<span>${esc(CONFIG.horario)}</span></li>
        </ul></div>
      </div>
      <div class="pie-legal">
        <span>© ${anio} ${esc(CONFIG.empresa)}. Todos los derechos reservados.</span>
        <span>Precios de referencia, sujetos a modificación sin previo aviso.</span>
      </div>
    </div>
  </footer>`);

  // Mega menú
  const mega = $("#mega");
  if (mega) {
    mega.innerHTML = `
      <div class="mega-grid">
        ${CATEGORIAS.map((c) => `
          <a href="catalogo.html?cat=${c.id}" class="mega-item">
            <span class="mega-ilus" style="--tinte:${c.tinte}">${c.foto ? `<img src="${esc(c.foto)}" alt="" loading="lazy">` : envaseSVG({ ...c.ilus, nombre: c.nombre })}</span>
            <span><strong>${esc(c.nombre)}</strong><small>${esc(c.descripcion)}</small></span>
          </a>`).join("")}
      </div>
      <a href="catalogo.html" class="mega-todo">Ver catálogo completo ${icono("flecha")}</a>`;
  }

  $$("[data-logo]").forEach((el) => (el.innerHTML = LOGO()));
  // Redes: si no hay enlace cargado, el botón no se muestra
  [["[data-ig]", CONFIG.instagram], ["[data-fb]", CONFIG.facebook]].forEach(([sel, url]) =>
    $$(sel).forEach((a) => { if (!url) { a.hidden = true; a.style.display = "none"; return; } a.href = url; a.target = "_blank"; a.rel = "noopener"; }));

  // Envío / retiro en el formulario del pedido
  const modo = $("#modoEntrega");
  const alCambiarModo = () => {
    const envio = modo.selectedIndex === 0;
    $$("[data-solo-envio]").forEach((el) => (el.hidden = !envio));
    $('#paso2 [name="direccion"]').required = envio;
  };
  modo.addEventListener("change", alCambiarModo);
  alCambiarModo();
  $$("[data-icono]").forEach((el) => el.insertAdjacentHTML("afterbegin", icono(el.dataset.icono)));
  $$("[data-icono-fin]").forEach((el) => el.insertAdjacentHTML("beforeend", icono(el.dataset.iconoFin)));
  $$("[data-tel]").forEach((a) => (a.href = "tel:" + CONFIG.telefono.replace(/[^\d+]/g, "")));
  $$("[data-mail]").forEach((a) => (a.href = "mailto:" + CONFIG.email));
  $$("[data-minimo]").forEach((el) => (el.textContent = CONFIG.pedidoMinimo ? fmt(CONFIG.pedidoMinimo) : "sin mínimo"));
  $$("[data-wsp-icono]").forEach((el) => el.insertAdjacentHTML("afterbegin", WHATSAPP_SVG));
  $$("[data-conf]").forEach((el) => (el.textContent = CONFIG[el.dataset.conf] ?? ""));
  $$("[data-wsp]").forEach((a) => {
    a.href = waLink(a.dataset.wsp || `¡Hola ${CONFIG.empresa}! Quisiera hacer una consulta.`);
    a.target = "_blank";
    a.rel = "noopener";
  });
}

/* ---------- Capas (carrito, buscador, modal) ---------- */
const Capas = {
  abrir(id) {
    this.cerrarTodo(id);
    const el = $("#" + id);
    el.classList.add("abierto");
    el.setAttribute("aria-hidden", "false");
    $("#velo").classList.add("visible");
    document.documentElement.classList.add("bloqueado");
  },
  cerrar(id) {
    const el = $("#" + id);
    if (!el) return;
    el.classList.remove("abierto");
    el.setAttribute("aria-hidden", "true");
    if (!$$(".carrito.abierto, .buscador-panel.abierto, .modal.abierto, .nav.abierto").length) {
      $("#velo").classList.remove("visible");
      document.documentElement.classList.remove("bloqueado");
    }
  },
  cerrarTodo(excepto) {
    ["carrito", "buscador", "modal"].filter((x) => x !== excepto).forEach((x) => this.cerrar(x));
    if (excepto !== "nav") cerrarNav();
  },
};
function abrirCarrito() { mostrarPaso(1); Capas.abrir("carrito"); }
function mostrarPaso(n) {
  $("#paso1").hidden = n !== 1;
  $("#paso2").hidden = n !== 2;
  if (n === 2) { $("[data-total-form]").textContent = fmt(Carrito.total); $("#paso2 input")?.focus(); }
}
function cerrarTodo() {
  Capas.cerrarTodo();
  $(".filtros")?.classList.remove("abierto");
  $("#velo").classList.remove("visible");
  document.documentElement.classList.remove("bloqueado");
}
function cerrarNav() {
  $(".nav")?.classList.remove("abierto");
  $(".nav-desplegable")?.classList.remove("abierto");
  const b = $(".menu-toggle");
  if (b) { b.setAttribute("aria-expanded", "false"); b.innerHTML = icono("menu"); }
}

/* ---------- Vista rápida ---------- */
function abrirVista(id) {
  const p = producto(id);
  if (!p) return;
  const cat = categoria(p.categoria);
  const d = descuento(p);
  $("#modalCaja").innerHTML = `
    <button class="btn-icono modal-cerrar" data-cerrar-modal aria-label="Cerrar">${icono("cerrar")}</button>
    <div class="vista-media" style="--tinte:${cat?.tinte}">${visual(p)}
      <div class="badges">${d ? `<span class="badge badge-oferta">-${d}%</span>` : ""}${p.nuevo ? `<span class="badge badge-nuevo">Nuevo</span>` : ""}</div>
    </div>
    <div class="vista-info">
      <a class="producto-cat" href="catalogo.html?cat=${p.categoria}">${esc(cat?.nombre)}</a>
      <h2>${esc(p.nombre)}</h2>
      ${(p.marca && p.marca !== cat?.nombre) || p.sku ? `<span class="sku">${[p.marca && p.marca !== cat?.nombre ? `Marca: ${esc(p.marca)}` : "", p.sku ? `Código: ${esc(p.sku)}` : ""].filter(Boolean).join(" · ")}</span>` : ""}
      <div class="vista-precio">
        ${precioDe(p, varianteInicial(p)) == null ? `<span class="precio consultar">Precio a consultar</span>` : `<span class="precio" data-precio-txt>${fmt(precioDe(p, varianteInicial(p)))}</span>${p.precioAnterior && !variantesDe(p) ? `<s>${fmt(p.precioAnterior)}</s>` : ""}<small>${porUnidad(p)}</small>`}
      </div>
      ${variantesDe(p) ? `<div class="vista-variantes"><span>Elige la presentación</span>${selectorVariantes(p)}</div>` : ""}
      <dl class="vista-datos">
        <div><dt>Presentación</dt><dd>${esc(presTexto(p))}</dd></div>
        <div><dt>Venta</dt><dd>${p.canal === "mayorista" ? "Por mayor" : "Por menor"} · por ${esc(p.unidad)}</dd></div>
        <div><dt>Conservación</dt><dd>${esc(p.conservacion || "-")}</dd></div>
        ${precioRef(p) ? `<div><dt>Precio de referencia</dt><dd>${precioRef(p)}</dd></div>` : ""}
      </dl>
      <div class="producto-acciones">
        <div class="stepper" data-stepper>
          <button type="button" data-step="-1" aria-label="Restar">${icono("menos")}</button>
          <input type="number" min="1" value="1" aria-label="Cantidad (${esc(p.unidad)})">
          <button type="button" data-step="1" aria-label="Sumar">${icono("mas")}</button>
        </div>
        <button class="btn-agregar btn-agregar-lg" data-agregar="${p.id}">${icono("bolsa")}<span>Agregar al pedido</span></button>
      </div>
      <a class="vista-consulta" target="_blank" rel="noopener" href="${waLink(`¡Hola ${CONFIG.empresa}! Quisiera consultar por: ${p.nombre}${p.sku ? ` (${p.sku})` : ""}.`)}">${WHATSAPP_SVG} Consultar por este producto</a>
      <ul class="vista-beneficios">
        <li>${icono("camion")} Envíos a ${esc(zonasTexto(true))}</li>
        <li>${icono("escudo")} Cadena de frío garantizada</li>
      </ul>
    </div>`;
  Capas.abrir("modal");
}

/* ---------- Buscador en vivo ---------- */
function buscarProductos(q, limite = 6) {
  const t = normalizar(q.trim());
  if (!t) return [];
  const partes = t.split(/\s+/);
  return PRODUCTOS.filter((p) => {
    const texto = normalizar(`${p.nombre} ${p.marca || ""} ${p.sku} ${categoria(p.categoria)?.nombre} ${p.presentacion} ${(p.variantes || []).map((v) => v.nombre).join(" ")}`);
    return partes.every((x) => texto.includes(x));
  }).slice(0, limite);
}
function renderBuscador(q) {
  const cont = $("#buscadorResultados");
  if (!q.trim()) {
    cont.innerHTML = `<p class="buscador-titulo">Categorías</p><div class="chips">${CATEGORIAS.map((c) => `<a class="chip" href="catalogo.html?cat=${c.id}">${esc(c.nombre)}</a>`).join("")}</div>`;
    return;
  }
  const r = buscarProductos(q);
  cont.innerHTML = r.length
    ? `<p class="buscador-titulo">Productos</p><ul class="buscador-lista">${r.map((p) => `
        <li><button data-vista="${p.id}">
          <span class="mini" style="--tinte:${categoria(p.categoria)?.tinte}">${visual(p)}</span>
          <span class="txt"><strong>${esc(p.nombre)}</strong><small>${esc(categoria(p.categoria)?.nombre)} · ${esc(presTexto(p))}</small></span>
          <span class="pr">${variantesDe(p) ? `<small>desde</small> ` : ""}${fmt(p.precio)}</span>
        </button></li>`).join("")}</ul>
        <a class="buscador-todos" href="catalogo.html?q=${encodeURIComponent(q)}">Ver todos los resultados ${icono("flecha")}</a>`
    : `<p class="buscador-vacio">Sin resultados para “${esc(q)}”. <a data-wsp-consulta href="${waLink(`¡Hola! ¿Tienen ${q}?`)}" target="_blank" rel="noopener">Consúltanos por WhatsApp</a>.</p>`;
}

/* ---------- Toast ---------- */
function toast(html) {
  const t = $("#toast");
  t.innerHTML = html;
  t.classList.add("visible");
  clearTimeout(t._t);
  t._t = setTimeout(() => t.classList.remove("visible"), 2600);
}

/* ---------- Animaciones de aparición y contadores ---------- */
function iniciarAnimaciones() {
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("visible");
      if (e.target.dataset.contar != null) contar(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
  $$(".revelar, [data-contar]").forEach((el) => io.observe(el));
}
function contar(el) {
  const fin = parseFloat(el.dataset.contar);
  const pre = el.dataset.prefijo || "", suf = el.dataset.sufijo || "";
  if (reducirMovimiento) { el.textContent = pre + fin.toLocaleString("es-AR") + suf; return; }
  const dur = 1600, t0 = performance.now();
  const paso = (t) => {
    const k = Math.min(1, (t - t0) / dur);
    const v = Math.round(fin * (1 - Math.pow(1 - k, 3)));
    el.textContent = pre + v.toLocaleString("es-AR") + suf;
    if (k < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}

/* ---------- Eventos globales ---------- */
function iniciarEventos() {
  // Cabecera al hacer scroll
  const cab = $(".cabecera");
  const alScroll = () => cab?.classList.toggle("scrolled", scrollY > 24);
  alScroll();
  addEventListener("scroll", alScroll, { passive: true });

  // Menú móvil
  $(".menu-toggle")?.addEventListener("click", () => {
    const nav = $(".nav");
    const abierto = !nav.classList.contains("abierto");
    Capas.cerrarTodo("nav");
    nav.classList.toggle("abierto", abierto);
    $(".menu-toggle").setAttribute("aria-expanded", abierto);
    $(".menu-toggle").innerHTML = icono(abierto ? "cerrar" : "menu");
    $("#velo").classList.toggle("visible", abierto);
    document.documentElement.classList.toggle("bloqueado", abierto);
  });
  $$(".nav a").forEach((a) => a.addEventListener("click", cerrarTodo));
  $(".nav-desplegable > button")?.addEventListener("click", (e) => {
    if (matchMedia("(max-width: 1024px)").matches) e.currentTarget.parentElement.classList.toggle("abierto");
  });

  // Buscador
  $$("[data-abrir-buscador]").forEach((b) => b.addEventListener("click", () => {
    Capas.abrir("buscador");
    renderBuscador($("#buscadorInput").value);
    setTimeout(() => $("#buscadorInput").focus(), 120);
  }));
  $("#buscadorInput").addEventListener("input", (e) => renderBuscador(e.target.value));

  // Delegación de clics
  document.addEventListener("click", (e) => {
    const t = e.target.closest("button, a");
    if (!t) return;

    if (t.matches("[data-abrir-carrito]")) return abrirCarrito();
    if (t.matches("[data-cerrar-carrito]")) return Capas.cerrar("carrito");
    if (t.matches("[data-cerrar-buscador]")) return Capas.cerrar("buscador");
    if (t.matches("[data-cerrar-modal]")) return Capas.cerrar("modal");
    if (t.matches("[data-vista]")) return abrirVista(+t.dataset.vista);
    if (t.matches("[data-vaciar]")) { if (confirm("¿Vaciar todo el pedido?")) Carrito.vaciar(); return; }
    if (t.id === "btnContinuar") return mostrarPaso(2);
    if (t.matches("[data-volver]")) return mostrarPaso(1);

    if (t.matches("[data-step]")) {
      const inp = t.closest("[data-stepper]").querySelector("input");
      inp.value = Math.max(1, (parseInt(inp.value) || 1) + +t.dataset.step);
      return;
    }
    if (t.matches("[data-item-step]")) {
      const clave = t.dataset.itemStep;
      const it = Carrito.buscar(clave);
      return it && Carrito.fijar(clave, it.cantidad + +t.dataset.delta);
    }
    if (t.matches("[data-item-quitar]")) return Carrito.quitar(t.dataset.itemQuitar);

    if (t.matches("[data-agregar]")) {
      const id = +t.dataset.agregar;
      const inp = t.parentElement.querySelector("[data-stepper] input");
      const cant = Math.max(1, parseInt(inp?.value) || 1);
      const sel = t.closest(".producto, .vista-info")?.querySelector("[data-variante]");
      const v = sel ? +sel.value : 0;
      Carrito.agregar(id, cant, v);
      if (inp) inp.value = 1;
      const label = t.querySelector("span");
      const original = label.textContent;
      t.classList.add("agregado");
      label.textContent = "Agregado";
      setTimeout(() => { t.classList.remove("agregado"); label.textContent = original; }, 1400);
      $$("[data-contador]").forEach((c) => { c.classList.remove("latido"); void c.offsetWidth; c.classList.add("latido"); });
      const vn = nombreVariante(producto(id), v);
      toast(`${icono("check")} <span><strong>${cant} x ${esc(producto(id).nombre)}${vn ? ` (${esc(vn)})` : ""}</strong> agregado</span> <button data-abrir-carrito>Ver pedido</button>`);
    }
  });

  document.addEventListener("change", (e) => {
    if (e.target.matches("[data-item-input]")) Carrito.fijar(e.target.dataset.itemInput, parseInt(e.target.value) || 1);
    // Al cambiar la presentación se actualiza el precio mostrado
    if (e.target.matches("[data-variante]")) {
      const p = producto(+e.target.dataset.variante);
      const caja = e.target.closest(".producto, .vista-info");
      const precio = precioDe(p, +e.target.value);
      const txt = caja?.querySelector("[data-precio-txt]");
      if (txt) txt.textContent = precio == null ? "Consultar" : fmt(precio);
    }
  });

  $("#velo").addEventListener("click", cerrarTodo);
  $("#modal").addEventListener("click", (e) => { if (e.target.id === "modal") Capas.cerrar("modal"); });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") cerrarTodo();
    if (e.key === "/" && !/input|textarea|select/i.test(document.activeElement.tagName)) {
      e.preventDefault();
      const local = $("#buscar");
      local ? local.focus() : $("[data-abrir-buscador]")?.click();
    }
  });

  $("#paso2").addEventListener("submit", (e) => {
    e.preventDefault();
    enviarPedido(Object.fromEntries(new FormData(e.target)));
  });
}

/* ---------- Datos del catálogo ----------
   Si el sitio corre en el servidor (node server.js), el catálogo se lee de
   /api/catalogo, que es lo que se edita desde el panel /admin.
   Si se abre el HTML directo (doble clic), se usan los datos de js/productos.js. */
function aplicarDatos(d) {
  if (d.config) Object.assign(CONFIG, d.config);
  if (Array.isArray(d.categorias)) CATEGORIAS.splice(0, CATEGORIAS.length, ...d.categorias);
  if (Array.isArray(d.productos)) PRODUCTOS.splice(0, PRODUCTOS.length, ...d.productos);
}
async function cargarDatos() {
  if (location.protocol.startsWith("http")) {
    // 1) servidor con panel  2) hosting estático (GitHub Pages): data/catalogo.json  3) js/productos.js
    for (const url of ["/api/catalogo", "data/catalogo.json"]) {
      try {
        const r = await fetch(url, { cache: "no-store" });
        if (r.ok) { aplicarDatos(await r.json()); break; }
      } catch { /* probar la siguiente fuente */ }
    }
  }
  const visibles = PRODUCTOS.filter((p) => p.activo !== false);
  PRODUCTOS.splice(0, PRODUCTOS.length, ...visibles);
}

/* ---------- Arranque ---------- */
document.addEventListener("DOMContentLoaded", async () => {
  if (document.body.classList.contains("admin")) return; // el panel tiene su propio arranque
  await cargarDatos();
  $$("[data-zonas]").forEach((el) => (el.textContent = zonasTexto(el.dataset.zonas === "corto")));
  inyectarComponentes();
  Carrito.cargar();
  renderCarrito();
  iniciarEventos();
  document.dispatchEvent(new Event("datos-listos")); // las páginas renderizan aquí
  // Se ejecuta después de que cada página renderice su contenido
  setTimeout(() => { iniciarAnimaciones(); document.documentElement.classList.add("listo"); });
});
