/* =========================================================================
   AVÍCOLA DISTRIMAX · Panel de administración
   Funciona con el servidor (server.js) o en GitHub Pages (guarda con commits).
   Reutiliza utilidades de app.js
   ($, $$, esc, fmt, icono, visual, tarjetaProducto, aplicarDatos…).
   ========================================================================= */
"use strict";

(() => {
  // Íconos extra del panel
  Object.assign(ICONOS, {
    editar: '<path d="M12 20h9"/><path d="M16.4 3.6a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4Z"/>',
    copiar: '<rect width="13" height="13" x="9" y="9" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    subir: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m17 8-5-5-5 5"/><path d="M12 3v12"/>',
    descargar: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="m7 10 5 5 5-5"/><path d="M12 15V3"/>',
  });

  /* ---------- API ---------- */
  const CABECERAS = { "X-Requested-With": "distrimax-admin", "Content-Type": "application/json" };
  async function api(ruta, metodo = "GET", cuerpo) {
    const r = await fetch(ruta, {
      method: metodo, credentials: "same-origin", cache: "no-store", headers: CABECERAS,
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
    let d = {};
    try { d = await r.json(); } catch { /* respuesta sin cuerpo */ }
    if (r.status === 401 && ruta !== "/api/login" && ruta !== "/api/sesion") {
      mostrarLogin("Tu sesión venció. Vuelve a ingresar: tus cambios sin guardar siguen aquí.");
    }
    if (!r.ok) throw new Error(d.error || `Error ${r.status}`);
    return d;
  }


  /* =======================================================================
     ALMACENAMIENTO: dos modos con la misma interfaz
     - Servidor: server.js (uso local o hosting con Node)
     - GitHub:   sitio en GitHub Pages; cada "Guardar" es un commit en el repo.
                 El token de GitHub se guarda CIFRADO (AES-GCM + PBKDF2) con la
                 contraseña del panel en data/acceso.json.
     ======================================================================= */
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const fechaLarga = (d) => new Date(d).toLocaleString("es-AR", { dateStyle: "full", timeStyle: "short" });
  const vistasLocales = {}; // ruta de imagen recién subida -> dataURL (GitHub tarda ~1 min en publicarla)

  const Servidor = {
    modo: "servidor",
    sesion: () => api("/api/sesion"),
    login: (usuario, clave) => api("/api/login", "POST", { usuario, clave }),
    logout: () => api("/api/logout", "POST", {}).catch(() => {}),
    leer: () => api("/api/admin/catalogo"),
    guardar: (d) => api("/api/admin/catalogo", "PUT", d).then((r) => r.catalogo),
    subir: (nombre, datos) => api("/api/admin/imagen", "POST", { nombre, datos }).then((r) => r.ruta),
    clave: (actual, nueva) => api("/api/admin/clave", "POST", { actual, nueva }),
    respaldos: () => api("/api/admin/respaldos").then((r) => r.respaldos.map((f) => ({ id: f, fecha: fechaRespaldo(f) }))),
    restaurar: (id) => api("/api/admin/restaurar", "POST", { archivo: id }).then((r) => r.catalogo),
    avisoGuardado: "¡Listo! Los cambios ya se ven en el sitio.",
  };

  // --- Cifrado del token ---
  const b64 = { de: (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0)), a: (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); } };
  const textoAB64 = (t) => b64.a(new TextEncoder().encode(t));
  const b64ATexto = (s) => new TextDecoder().decode(b64.de(s.replace(/\s/g, "")));
  async function derivarClave(clave, sal, iter) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: iter, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function cifrarToken(token, clave) {
    const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), iter = 600000;
    const k = await derivarClave(clave, sal, iter);
    const datos = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, k, new TextEncoder().encode(token)));
    return { iter, sal: b64.a(sal), iv: b64.a(iv), datos: b64.a(datos) };
  }
  async function descifrarToken(acceso, clave) {
    const k = await derivarClave(clave, b64.de(acceso.sal), acceso.iter);
    const t = await crypto.subtle.decrypt({ name: "AES-GCM", iv: b64.de(acceso.iv) }, k, b64.de(acceso.datos));
    return new TextDecoder().decode(t);
  }

  const GitHub = {
    modo: "github",
    token: null, repo: null, sha: null,
    async acceso() {
      const r = await fetch("data/acceso.json", { cache: "no-store" });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error("No se pudo leer la configuración del panel");
      return r.json();
    },
    async sesion() {
      const token = sessionStorage.getItem("dmx_token"), repo = JSON.parse(sessionStorage.getItem("dmx_repo") || "null");
      if (!token || !repo) throw new Error("Sin sesión");
      Object.assign(this, { token, repo });
      return { usuario: repo.usuario };
    },
    async login(usuario, clave) {
      const a = await this.acceso();
      if (!a) throw Object.assign(new Error("El panel todavía no está configurado"), { configurar: true });
      let token = null;
      if (usuario === a.usuario) { try { token = await descifrarToken(a, clave); } catch { /* clave incorrecta */ } }
      if (!token) { await espera(600); throw new Error("Usuario o contraseña incorrectos"); }
      this.iniciar(token, a);
      return { usuario: a.usuario };
    },
    iniciar(token, a) {
      this.token = token;
      this.repo = { usuario: a.usuario, owner: a.owner, repo: a.repo, rama: a.rama || "main" };
      sessionStorage.setItem("dmx_token", token);
      sessionStorage.setItem("dmx_repo", JSON.stringify(this.repo));
    },
    async logout() { sessionStorage.removeItem("dmx_token"); sessionStorage.removeItem("dmx_repo"); this.token = null; },
    async gh(ruta, metodo = "GET", cuerpo) {
      const r = await fetch(`https://api.github.com/repos/${this.repo.owner}/${this.repo.repo}${ruta}`, {
        method: metodo, cache: "no-store",
        headers: { Authorization: `Bearer ${this.token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
        body: cuerpo ? JSON.stringify(cuerpo) : undefined,
      });
      const d = await r.json().catch(() => ({}));
      if (r.status === 401 && !sessionStorage.getItem("dmx_token")) throw new Error("GitHub rechazó el token: revisa que esté bien copiado y no haya vencido");
      if (r.status === 401) { await this.logout(); mostrarLogin("La llave de GitHub venció o fue revocada. Configura una nueva."); throw new Error("Llave de GitHub inválida"); }
      if (r.status === 409 || (r.status === 422 && /sha/i.test(d.message || ""))) throw new Error("El catálogo cambió desde otro lugar. Descarta y vuelve a intentar.");
      if (r.status === 403 || r.status === 404) throw new Error("La llave de GitHub no tiene permiso para modificar el repositorio");
      if (!r.ok) throw new Error(d.message || `GitHub respondió ${r.status}`);
      return d;
    },
    async leerArchivo(ruta, ref) {
      const d = await this.gh(`/contents/${ruta}?ref=${encodeURIComponent(ref || this.repo.rama)}`);
      return { texto: b64ATexto(d.content), sha: d.sha };
    },
    async escribir(ruta, contenidoB64, mensaje, sha) {
      const r = await this.gh(`/contents/${ruta}`, "PUT", { message: mensaje, content: contenidoB64, branch: this.repo.rama, ...(sha ? { sha } : {}) });
      return r.content.sha;
    },
    async leer() {
      const { texto, sha } = await this.leerArchivo("data/catalogo.json");
      this.sha = sha;
      return JSON.parse(texto);
    },
    async guardar(d) {
      this.sha = await this.escribir("data/catalogo.json", textoAB64(JSON.stringify(d, null, 2) + "\n"), "Actualizo catálogo desde el panel", this.sha);
      return d;
    },
    async subir(nombre, datos) {
      const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(datos);
      if (!m) throw new Error("Formato no permitido (usa JPG, PNG o WEBP)");
      const base = slugify(nombre.replace(/\.[^.]+$/, "")) || "imagen";
      const ruta = `img/subidas/${base}-${Date.now().toString(36)}.${m[1] === "jpeg" ? "jpg" : m[1]}`;
      await this.escribir(ruta, m[2], `Subo imagen ${ruta}`);
      vistasLocales[ruta] = datos;
      return ruta;
    },
    async clave(actual, nueva) {
      const { texto, sha } = await this.leerArchivo("data/acceso.json");
      const a = JSON.parse(texto);
      try { await descifrarToken(a, actual); } catch { throw new Error("La contraseña actual no es correcta"); }
      const nuevo = { ...a, ...(await cifrarToken(this.token, nueva)) };
      await this.escribir("data/acceso.json", textoAB64(JSON.stringify(nuevo, null, 2) + "\n"), "Cambio la contraseña del panel", sha);
    },
    async respaldos() {
      const lista = await this.gh(`/commits?path=data/catalogo.json&sha=${encodeURIComponent(this.repo.rama)}&per_page=31`);
      return lista.slice(1).map((c) => ({ id: c.sha, fecha: fechaLarga(c.commit.author.date) }));
    },
    async restaurar(id) {
      const { texto } = await this.leerArchivo("data/catalogo.json", id);
      await this.leer(); // sha actual
      return this.guardar(JSON.parse(texto));
    },
    // Primera configuración: verifica la llave y guarda data/acceso.json cifrado
    async configurar({ usuario, clave, token, owner, repo, rama }) {
      this.token = token;
      this.repo = { usuario, owner, repo, rama };
      let sha;
      try { sha = (await this.leerArchivo("data/acceso.json")).sha; } catch (e) { if (!/permiso/.test(e.message)) throw e; }
      const acceso = { usuario, owner, repo, rama, ...(await cifrarToken(token, clave)) };
      await this.escribir("data/acceso.json", textoAB64(JSON.stringify(acceso, null, 2) + "\n"), "Configuro el acceso al panel", sha);
      this.iniciar(token, acceso);
    },
    avisoGuardado: "¡Guardado! El sitio se actualiza en 1 o 2 minutos.",
  };

  let Almacen = Servidor;
  // Muestra las fotos recién subidas aunque GitHub todavía no las haya publicado
  const fotosLocales = (raiz = document) => $$("img", raiz).forEach((img) => {
    const v = vistasLocales[img.getAttribute("src")];
    if (v) img.src = v;
  });

  /* ---------- Estado ---------- */
  let datos = null;       // { config, categorias, productos } (mismos objetos que CONFIG, CATEGORIAS, PRODUCTOS)
  let guardado = "";      // copia de lo último publicado, para detectar cambios
  let guardando = false;
  const filtros = { q: "", cat: "", estado: "" };

  const hayCambios = () => datos && JSON.stringify(datos) !== guardado;
  const copia = (o) => JSON.parse(JSON.stringify(o));

  function cargarEnMemoria(d) {
    aplicarDatos(copia(d));
    datos = { config: CONFIG, categorias: CATEGORIAS, productos: PRODUCTOS };
  }
  function establecer(d) {
    cargarEnMemoria(d);
    guardado = JSON.stringify(datos);
    renderTodo();
  }

  /* ---------- Utilidades de interfaz ---------- */
  const pintarIconos = (raiz = document) => $$("[data-ico]", raiz).forEach((el) => {
    if (!el.firstChild) el.innerHTML = icono(el.dataset.ico);
  });
  const slugify = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
  const numero = (v) => (v === "" || v == null || !Number.isFinite(Number(v)) || Number(v) < 0 ? null : Number(v));

  function aviso(texto, tipo = "ok") {
    const el = document.createElement("div");
    el.className = `ad-aviso ${tipo}`;
    el.innerHTML = `${icono(tipo === "error" ? "cerrar" : "check")}<span>${esc(texto)}</span>`;
    $("#avisos").append(el);
    requestAnimationFrame(() => el.classList.add("visible"));
    setTimeout(() => { el.classList.remove("visible"); setTimeout(() => el.remove(), 300); }, tipo === "error" ? 6000 : 3200);
  }

  function dialogo({ titulo, cuerpo = "", ok = "Aceptar", peligro = false }) {
    const d = $("#dialogo");
    $("#dialogoTitulo").textContent = titulo;
    $("#dialogoCuerpo").innerHTML = cuerpo;
    const btn = $("#dialogoOk");
    btn.textContent = ok;
    btn.className = `ad-btn ${peligro ? "ad-btn-peligro-lleno" : "ad-btn-primario"}`;
    d.returnValue = "";
    d.showModal();
    ($("input, select", d) || btn).focus();
    return new Promise((resolver) => {
      d.addEventListener("close", () => resolver(d.returnValue === "si" ? new FormData($("#formDialogo")) : null), { once: true });
    });
  }
  const confirmar = (titulo, texto, ok = "Eliminar") =>
    dialogo({ titulo, cuerpo: `<p>${texto}</p>`, ok, peligro: true }).then(Boolean);

  // Campos de formulario
  const campo = (etiqueta, control, ayuda = "", clase = "") =>
    `<label class="ad-campo ${clase}"><span>${etiqueta}${ayuda ? ` <i>${ayuda}</i>` : ""}</span>${control}</label>`;
  const entrada = (name, valor, attrs = "") =>
    `<input class="ad-input" name="${name}" value="${esc(valor ?? "")}" ${attrs}>`;
  const selector = (name, opciones, valor) =>
    `<select class="ad-select" name="${name}">${opciones.map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(valor) ? "selected" : ""}>${esc(t)}</option>`).join("")}</select>`;
  const colorCampo = (name, valor, etiqueta) =>
    `<label class="ad-color"><input type="color" name="${name}" value="${esc(valor || "#EF8225")}"><span>${etiqueta}</span></label>`;
  const casilla = (name, marcado, texto, ayuda = "") =>
    `<label class="ad-check"><input type="checkbox" name="${name}" ${marcado ? "checked" : ""}><span><b>${texto}</b>${ayuda ? `<small>${ayuda}</small>` : ""}</span></label>`;
  const opcionesBoton = (name, opciones, valor) =>
    `<div class="ad-segmentado">${opciones.map(([v, t]) => `<label><input type="radio" name="${name}" value="${v}" ${v === valor ? "checked" : ""}><span>${t}</span></label>`).join("")}</div>`;
  const fotoCampo = (name, ruta, ayuda = "") => `
    <div class="ad-foto" data-foto="${name}">
      <div class="ad-foto-prev">${ruta ? `<img src="${esc(ruta)}" alt="">` : `<span>Sin foto</span>`}</div>
      <div class="ad-foto-acciones">
        <input type="hidden" name="${name}" value="${esc(ruta || "")}">
        <label class="ad-btn">${icono("subir")}<span>Subir foto</span><input type="file" accept="image/jpeg,image/png,image/webp" data-subir="${name}" hidden></label>
        <button type="button" class="ad-btn ad-btn-texto" data-quitar-foto="${name}" ${ruta ? "" : "hidden"}>Quitar foto</button>
        <small>${ayuda || "JPG, PNG o WEBP. Se optimiza automáticamente al subirla."}</small>
      </div>
    </div>`;
  const ENVASES = [["pollo", "Pollo entero"], ["pata", "Pata muslo"], ["filet", "Filet"], ["cms", "Carne molida (CMS)"], ["huevos", "Huevos"],
    ["bolsa", "Bolsa"], ["caja", "Caja"], ["paquete", "Paquete"], ["botella", "Botella"], ["lata", "Lata"], ["bidon", "Bidón"], ["rollo", "Rollo"], ["tubo", "Tubo"]];

  /* ---------- Subida de imágenes (con optimización en el navegador) ---------- */
  function optimizar(archivo) {
    return new Promise((ok, mal) => {
      const img = new Image();
      const url = URL.createObjectURL(archivo);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const max = 1600;
        const escala = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        if (escala === 1 && archivo.size < 900 * 1024) { // ya es liviana: se sube tal cual
          const lector = new FileReader();
          lector.onload = () => ok(lector.result);
          lector.onerror = mal;
          lector.readAsDataURL(archivo);
          return;
        }
        const c = document.createElement("canvas");
        c.width = Math.round(img.naturalWidth * escala);
        c.height = Math.round(img.naturalHeight * escala);
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/webp", 0.86));
      };
      img.onerror = () => { URL.revokeObjectURL(url); mal(new Error("No se pudo leer la imagen")); };
      img.src = url;
    });
  }
  async function subirImagen(archivo) {
    if (!/^image\/(jpeg|png|webp)$/.test(archivo.type)) throw new Error("Usa una imagen JPG, PNG o WEBP");
    const datosImg = await optimizar(archivo);
    return Almacen.subir(archivo.name, datosImg);
  }

  /* ---------- Editor lateral genérico ---------- */
  let editor = null;
  function abrirEditor(opciones) {
    editor = opciones;
    $("#editorTitulo").textContent = opciones.titulo;
    const form = $("#formEditor");
    form.innerHTML = opciones.html;
    pintarIconos(form);
    $("#btnEliminarEditor").hidden = !opciones.eliminar;
    $("#btnAplicar").textContent = opciones.textoAplicar || "Aplicar";
    $("#fondo").hidden = false;
    $("#editor").classList.add("abierto");
    $("#editor").setAttribute("aria-hidden", "false");
    document.documentElement.classList.add("bloqueado");
    opciones.alCambiar?.(form);
    setTimeout(() => $("input:not([type=hidden]), select", form)?.focus(), 250);
  }
  function cerrarEditor() {
    editor = null;
    $("#editor").classList.remove("abierto");
    $("#editor").setAttribute("aria-hidden", "true");
    $("#fondo").hidden = true;
    document.documentElement.classList.remove("bloqueado");
  }
  function errorCampo(form, name, texto) {
    const el = form.elements[name];
    el?.classList.add("invalido");
    el?.focus();
    aviso(texto, "error");
    return false;
  }

  /* =======================================================================
     PRODUCTOS
     ======================================================================= */
  function productosFiltrados() {
    const q = normalizar(filtros.q.trim());
    return PRODUCTOS.filter((p) =>
      (!filtros.cat || p.categoria === filtros.cat) &&
      (!filtros.estado || (filtros.estado === "visibles" ? p.activo !== false : p.activo === false)) &&
      (!q || normalizar(`${p.nombre} ${p.marca || ""} ${p.sku || ""} ${p.presentacion || ""} ${(p.variantes || []).map((x) => x.nombre).join(" ")}`).includes(q)));
  }

  function filaProducto(p) {
    const cat = categoria(p.categoria);
    const d = descuento(p);
    const marcas = [
      p.destacado ? `<i class="ad-tag naranja">Destacado</i>` : "",
      d ? `<i class="ad-tag rojo">Oferta -${d}%</i>` : "",
      p.nuevo ? `<i class="ad-tag verde">Nuevo</i>` : "",
    ].join("");
    return `
      <tr data-id="${p.id}" class="${p.activo === false ? "oculto" : ""}">
        <td><div class="ad-mini" style="--tinte:${cat ? cat.tinte : "#F4F1EC"}">${visual(p)}</div></td>
        <td class="ad-prod">
          <button class="ad-prod-nombre" data-accion="editar">${esc(p.nombre)}</button>
          <small>${[p.marca ? `<b>${esc(p.marca)}</b>` : "", p.sku ? esc(p.sku) : ""].filter(Boolean).join(" · ") || "&nbsp;"}</small>
          ${marcas ? `<span class="ad-tags">${marcas}</span>` : ""}
        </td>
        <td>${esc(cat ? cat.nombre : "—")}</td>
        <td class="ad-gris">${esc(p.presentacion || "")}</td>
        <td class="der">
          ${Array.isArray(p.variantes) && p.variantes.length > 1
            ? `<button class="ad-precio-var" data-accion="editar" title="Editar precios de cada presentación"><small>desde</small> <b>${p.precio != null ? esc(CONFIG.moneda) + " " + Number(p.precio).toLocaleString("es-AR") : "Consultar"}</b></button>
          <small class="ad-gris">${p.variantes.length} presentaciones</small>`
            : `<div class="ad-precio"><span>${esc(CONFIG.moneda)}</span><input type="number" min="0" step="1" inputmode="numeric" data-precio value="${p.precio ?? ""}" placeholder="Consultar" aria-label="Precio de ${esc(p.nombre)}"></div>
          <small class="ad-gris">por ${esc(p.unidad || "unidad")}</small>`}
        </td>
        <td><span class="ad-tag ${p.canal === "mayorista" ? "" : "claro"}">${p.canal === "mayorista" ? "Por mayor" : "Por menor"}</span><small class="ad-gris ad-bloque-txt">${esc(p.conservacion || "")}</small></td>
        <td class="cen"><label class="ad-switch" title="Mostrar u ocultar en el sitio"><input type="checkbox" data-activo ${p.activo !== false ? "checked" : ""}><i></i></label></td>
        <td class="ad-acciones">
          <button class="ad-btn ad-btn-icono" data-accion="editar" title="Editar">${icono("editar")}</button>
          <button class="ad-btn ad-btn-icono" data-accion="duplicar" title="Duplicar">${icono("copiar")}</button>
          <button class="ad-btn ad-btn-icono peligro" data-accion="eliminar" title="Eliminar">${icono("basura")}</button>
        </td>
      </tr>`;
  }

  function renderProductos() {
    const lista = productosFiltrados();
    $("#tablaProductos tbody").innerHTML = lista.map(filaProducto).join("");
    $("#vacioProductos").hidden = lista.length > 0;
    fotosLocales($("#tablaProductos"));
    const ocultos = PRODUCTOS.filter((p) => p.activo === false).length;
    $("#cuentaProductos").textContent = PRODUCTOS.length;
    $("#cuentaProductos").title = ocultos ? `${ocultos} ocultos` : "";
    const sel = $("#filtroCat");
    sel.innerHTML = `<option value="">Todas las categorías</option>` +
      CATEGORIAS.map((c) => `<option value="${esc(c.id)}" ${c.id === filtros.cat ? "selected" : ""}>${esc(c.nombre)} (${PRODUCTOS.filter((p) => p.categoria === c.id).length})</option>`).join("");
  }

  function productoDesdeForm(form, base) {
    const v = (n) => (form.elements[n]?.value ?? "").trim();
    const p = {
      ...base,
      nombre: v("nombre"),
      marca: v("marca"),
      sku: v("sku"),
      categoria: v("categoria"),
      presentacion: v("presentacion"),
      unidad: v("unidad") || "unidad",
      precio: numero(v("precio")),
      precioAnterior: numero(v("precioAnterior")) || undefined,
      unidades: numero(v("unidades")) || undefined,
      kg: numero(v("kg")) || undefined,
      canal: form.elements.canal.value,
      conservacion: form.elements.conservacion.value,
      activo: form.elements.activo.checked,
      destacado: form.elements.destacado.checked || undefined,
      nuevo: form.elements.nuevo.checked || undefined,
      imagen: v("imagen") || undefined,
      envase: v("envase"),
      color: v("color"),
      acento: v("acento"),
      rotulo: v("rotulo").toUpperCase(),
    };
    const vs = $$("[data-var-fila]", form)
      .map((f) => ({ nombre: $("[data-var-nombre]", f).value.trim(), precio: numero($("[data-var-precio]", f).value) }))
      .filter((x) => x.nombre);
    if (vs.length > 1) {
      p.variantes = vs;
      const precios = vs.map((x) => x.precio).filter((x) => x != null);
      p.precio = precios.length ? Math.min(...precios) : null;
      delete p.precioAnterior;
    } else {
      delete p.variantes;
      if (vs.length === 1 && vs[0].precio != null && p.precio == null) p.precio = vs[0].precio;
    }
    if (!(p.precioAnterior > p.precio)) delete p.precioAnterior;
    return copia(p); // quita las claves vacías
  }

  const filaVariante = (x = {}) => `
    <div class="ad-variante" data-var-fila>
      <input class="ad-input" data-var-nombre maxlength="120" placeholder="Ej.: Nº 6" value="${esc(x.nombre || "")}" aria-label="Nombre de la presentación">
      <div class="ad-precio"><span>${esc(CONFIG.moneda)}</span><input type="number" min="0" step="1" inputmode="numeric" data-var-precio value="${x.precio ?? ""}" placeholder="Consultar" aria-label="Precio"></div>
      <button type="button" class="ad-btn ad-btn-icono peligro" data-var-quitar title="Quitar">${icono("basura")}</button>
    </div>`;

  function formularioProducto(p) {
    const marcas = [...new Set(PRODUCTOS.map((x) => x.marca).filter(Boolean))].sort();
    const unidades = [...new Set(["cajón", "caja", "bolsa", "bolsón", "maple", "paquete", "bandeja", "unidad", ...PRODUCTOS.map((x) => x.unidad)])];
    return `
      <div class="ad-vista-previa"><div class="ad-vista-previa-tarjeta" id="vistaPrevia"></div><small>Así se verá en el catálogo</small></div>

      <fieldset class="ad-grupo">
        <legend>Datos principales</legend>
        ${campo("Nombre del producto *", entrada("nombre", p.nombre, 'maxlength="120" required placeholder="Ej.: Pata muslo"'))}
        <div class="ad-grid">
          ${campo("Marca", entrada("marca", p.marca, 'list="listaMarcasAdm" maxlength="60" placeholder="Ej.: Granja Tres Arroyos"'))}
          ${campo("Código / SKU", entrada("sku", p.sku, 'maxlength="30" placeholder="Opcional"'))}
        </div>
        <datalist id="listaMarcasAdm">${marcas.map((m) => `<option value="${esc(m)}">`).join("")}</datalist>
        ${campo("Categoría", selector("categoria", CATEGORIAS.map((c) => [c.id, c.nombre]), p.categoria))}
        <div class="ad-grid">
          ${campo("Presentación", entrada("presentacion", p.presentacion, 'maxlength="80" placeholder="Ej.: Cajón x 10 u. (≈ 26 kg)"'))}
          ${campo("Se vende por", entrada("unidad", p.unidad, 'list="listaUnidadesAdm" maxlength="20" placeholder="cajón"'))}
        </div>
        <datalist id="listaUnidadesAdm">${unidades.map((u) => `<option value="${esc(u)}">`).join("")}</datalist>
      </fieldset>

      <fieldset class="ad-grupo">
        <legend>Precio</legend>
        <div class="ad-grid">
          ${campo(`Precio (${esc(CONFIG.moneda)})`, entrada("precio", p.precio, 'type="number" min="0" step="1" inputmode="numeric" placeholder="Vacío = a consultar"'))}
          ${campo("Precio anterior", entrada("precioAnterior", p.precioAnterior, 'type="number" min="0" step="1" inputmode="numeric" placeholder="Opcional"'), "Si es mayor, se muestra como oferta")}
          ${campo("Unidades por bulto", entrada("unidades", p.unidades, 'type="number" min="0" step="1" placeholder="Opcional"'), "Muestra el precio c/u")}
          ${campo("Peso aprox. (kg)", entrada("kg", p.kg, 'type="number" min="0" step="0.1" placeholder="Opcional"'))}
        </div>
      </fieldset>

      <fieldset class="ad-grupo">
        <legend>Presentaciones con precio propio</legend>
        <p class="ad-ayuda">Opcional. Ej.: calibres Nº 6, 7, 8 o bolsa x 10 / x 25 kg. Con 2 o más, el cliente elige en el catálogo y el precio de arriba pasa a ser “desde” (el más bajo).</p>
        <div class="ad-variantes" id="listaVariantes">${(p.variantes || []).map(filaVariante).join("")}</div>
        <button type="button" class="ad-btn" data-var-agregar>+ Agregar presentación</button>
      </fieldset>

      <fieldset class="ad-grupo">
        <legend>Venta y conservación</legend>
        <div class="ad-grid">
          ${campo("Tipo de venta", opcionesBoton("canal", [["mayorista", "Por mayor"], ["minorista", "Por menor"]], p.canal))}
          ${campo("Conservación", opcionesBoton("conservacion", [["Fresco", "Fresco"], ["Congelado", "Congelado"], ["Seco", "Seco"]], p.conservacion))}
        </div>
        <div class="ad-checks">
          ${casilla("activo", p.activo !== false, "Visible en el sitio", "Si lo desmarcas, queda oculto pero no se borra")}
          ${casilla("destacado", p.destacado, "Destacado", "Aparece en la portada")}
          ${casilla("nuevo", p.nuevo, "Nuevo", "Muestra la etiqueta “Nuevo”")}
        </div>
      </fieldset>

      <fieldset class="ad-grupo">
        <legend>Imagen</legend>
        ${fotoCampo("imagen", p.imagen, "Foto real del producto (ideal: fondo claro, cuadrada). Si no subes una, se usa la ilustración.")}
        <details class="ad-detalles" ${p.imagen ? "" : "open"}>
          <summary>Ilustración automática</summary>
          <div class="ad-grid">
            ${campo("Forma", selector("envase", ENVASES, p.envase))}
            ${campo("Rótulo", entrada("rotulo", p.rotulo, 'maxlength="14" placeholder="Ej.: CAJÓN"'))}
          </div>
          <div class="ad-fila">${colorCampo("color", p.color, "Color principal")}${colorCampo("acento", p.acento, "Color de acento")}</div>
        </details>
      </fieldset>`;
  }

  function editarProducto(id, { nuevo = false, base = null } = {}) {
    const original = base || producto(id);
    if (!original) return;
    abrirEditor({
      titulo: nuevo ? "Nuevo producto" : "Editar producto",
      textoAplicar: nuevo ? "Agregar producto" : "Aplicar cambios",
      html: formularioProducto(original),
      alCambiar(form) {
        const p = productoDesdeForm(form, original);
        $("#vistaPrevia").innerHTML = tarjetaProducto({ ...p, nombre: p.nombre || "Nombre del producto" });
        fotosLocales($("#vistaPrevia"));
      },
      aplicar(form) {
        const p = productoDesdeForm(form, original);
        if (!p.nombre) return errorCampo(form, "nombre", "El producto necesita un nombre");
        if (nuevo) PRODUCTOS.unshift(p);
        else PRODUCTOS.splice(PRODUCTOS.indexOf(original), 1, p);
        cambio();
        aviso(nuevo ? "Producto agregado. Recuerda guardar los cambios." : "Producto actualizado. Recuerda guardar los cambios.");
      },
      eliminar: nuevo ? null : () => eliminarProducto(original.id),
    });
  }

  const siguienteId = () => Math.max(0, ...PRODUCTOS.map((p) => p.id)) + 1;

  function nuevoProducto() {
    const cat = CATEGORIAS.find((c) => c.id === filtros.cat) || CATEGORIAS[0];
    const il = cat?.ilus || {};
    editarProducto(null, {
      nuevo: true,
      base: { id: siguienteId(), nombre: "", marca: "", sku: "", categoria: cat?.id, presentacion: "", unidad: "cajón", precio: null,
        canal: "mayorista", conservacion: "Fresco", activo: true, envase: il.envase || "caja", color: il.color || "#F4CDA5", acento: il.acento || "#EF8225", rotulo: il.rotulo || "" },
    });
  }

  async function eliminarProducto(id) {
    const p = producto(id);
    if (!p) return;
    if (!(await confirmar("¿Eliminar producto?", `Se quitará <b>${esc(p.nombre)}</b> del catálogo. Si solo quieres dejar de mostrarlo, desmarca “Visible”.`))) return;
    PRODUCTOS.splice(PRODUCTOS.indexOf(p), 1);
    cerrarEditor();
    cambio();
    aviso("Producto eliminado. Recuerda guardar los cambios.");
  }

  function duplicarProducto(id) {
    const p = producto(id);
    if (!p) return;
    const c = { ...copia(p), id: siguienteId(), nombre: `${p.nombre} (copia)`, sku: "" };
    PRODUCTOS.splice(PRODUCTOS.indexOf(p) + 1, 0, c);
    cambio();
    editarProducto(c.id);
  }

  async function ajustarPrecios() {
    const r = await dialogo({
      titulo: "Ajustar precios en bloque",
      ok: "Aplicar ajuste",
      cuerpo: `
        <p>Aumenta o reduce todos los precios por porcentaje. Para bajar, usa un número negativo.</p>
        ${campo("Porcentaje", `<input class="ad-input" name="pct" type="number" step="0.1" required placeholder="Ej.: 8">`)}
        ${campo("Aplicar a", `<select class="ad-select" name="cat"><option value="">Todas las categorías</option>${CATEGORIAS.map((c) => `<option value="${esc(c.id)}">${esc(c.nombre)}</option>`).join("")}</select>`)}
        ${campo("Redondeo", `<select class="ad-select" name="red"><option value="100">A los $100 más cercanos</option><option value="10">A los $10</option><option value="1">Sin redondeo</option></select>`)}`,
    });
    if (!r) return;
    const pct = Number(r.get("pct"));
    if (!Number.isFinite(pct) || pct === 0 || pct <= -100) return aviso("Porcentaje no válido", "error");
    const red = Number(r.get("red")) || 1, cat = r.get("cat");
    const ajustar = (n) => Math.max(0, Math.round((n * (1 + pct / 100)) / red) * red);
    let n = 0;
    PRODUCTOS.forEach((p) => {
      if (cat && p.categoria !== cat) return;
      if (Array.isArray(p.variantes) && p.variantes.length > 1) {
        p.variantes.forEach((x) => { if (x.precio != null) x.precio = ajustar(x.precio); });
        const precios = p.variantes.map((x) => x.precio).filter((x) => x != null);
        p.precio = precios.length ? Math.min(...precios) : null;
        n++;
        return;
      }
      if (p.precio != null) { p.precio = ajustar(p.precio); n++; }
      if (p.precioAnterior) p.precioAnterior = ajustar(p.precioAnterior);
    });
    cambio();
    aviso(`${n} precios ajustados ${pct > 0 ? "+" : ""}${pct}%. Revisa y guarda los cambios.`);
  }

  /* =======================================================================
     CATEGORÍAS
     ======================================================================= */
  function renderCategorias() {
    $("#listaCategorias").innerHTML = CATEGORIAS.map((c, i) => {
      const n = PRODUCTOS.filter((p) => p.categoria === c.id).length;
      return `
        <article class="ad-tarjeta" data-cat="${esc(c.id)}">
          <div class="ad-tarjeta-foto" style="--tinte:${c.tinte}">${c.foto ? `<img src="${esc(c.foto)}" alt="">` : envaseSVG(c.ilus || {})}</div>
          <div class="ad-tarjeta-info">
            <h3><i class="ad-punto" style="background:${c.color}"></i>${esc(c.nombre)}</h3>
            <p>${esc(c.descripcion || "")}</p>
            <small>${n} producto${n === 1 ? "" : "s"} · <code>?cat=${esc(c.id)}</code></small>
          </div>
          <div class="ad-tarjeta-acciones">
            <button class="ad-btn ad-btn-icono" data-mover="-1" title="Subir" ${i === 0 ? "disabled" : ""}><span class="rot-arriba">${icono("abajo")}</span></button>
            <button class="ad-btn ad-btn-icono" data-mover="1" title="Bajar" ${i === CATEGORIAS.length - 1 ? "disabled" : ""}>${icono("abajo")}</button>
            <button class="ad-btn" data-editar-cat>Editar</button>
          </div>
        </article>`;
    }).join("");
  }

  function editarCategoria(id) {
    const original = CATEGORIAS.find((c) => c.id === id);
    const nueva = !original;
    const c = original || { id: "", nombre: "", descripcion: "", foto: "", color: "#EF8225", tinte: "#FFF3E7", ilus: { envase: "caja", color: "#F4CDA5", acento: "#EF8225", rotulo: "" } };
    abrirEditor({
      titulo: nueva ? "Nueva categoría" : "Editar categoría",
      textoAplicar: nueva ? "Agregar categoría" : "Aplicar cambios",
      html: `
        <fieldset class="ad-grupo">
          <legend>Datos</legend>
          ${campo("Nombre *", entrada("nombre", c.nombre, 'maxlength="60" required placeholder="Ej.: Embutidos"'))}
          ${campo("Descripción corta", entrada("descripcion", c.descripcion, 'maxlength="160" placeholder="Ej.: Frescos, por cajón"'))}
          ${nueva ? "" : `<p class="ad-nota">Enlace de la categoría: <code>catalogo.html?cat=${esc(c.id)}</code></p>`}
        </fieldset>
        <fieldset class="ad-grupo">
          <legend>Foto de portada</legend>
          ${fotoCampo("foto", c.foto, "Se muestra en la portada y en el menú de productos. Ideal: horizontal, buena luz.")}
        </fieldset>
        <fieldset class="ad-grupo">
          <legend>Colores</legend>
          <div class="ad-fila">${colorCampo("color", c.color, "Color")}${colorCampo("tinte", c.tinte, "Fondo suave")}</div>
        </fieldset>
        <fieldset class="ad-grupo">
          <legend>Ilustración por defecto</legend>
          <p class="ad-nota">Se usa como base para los productos nuevos de esta categoría.</p>
          <div class="ad-grid">
            ${campo("Forma", selector("envase", ENVASES, c.ilus?.envase))}
            ${campo("Rótulo", entrada("rotulo", c.ilus?.rotulo, 'maxlength="14"'))}
          </div>
          <div class="ad-fila">${colorCampo("ilusColor", c.ilus?.color, "Color principal")}${colorCampo("ilusAcento", c.ilus?.acento, "Acento")}</div>
        </fieldset>`,
      aplicar(form) {
        const v = (n) => (form.elements[n]?.value ?? "").trim();
        if (!v("nombre")) return errorCampo(form, "nombre", "La categoría necesita un nombre");
        let idNuevo = c.id;
        if (nueva) {
          idNuevo = slugify(v("nombre"));
          if (!idNuevo) return errorCampo(form, "nombre", "Usa letras o números en el nombre");
          if (CATEGORIAS.some((k) => k.id === idNuevo)) return errorCampo(form, "nombre", "Ya existe una categoría con ese nombre");
        }
        const k = {
          id: idNuevo, foto: v("foto"), nombre: v("nombre"), descripcion: v("descripcion"), color: v("color"), tinte: v("tinte"),
          ilus: { envase: v("envase"), color: v("ilusColor"), acento: v("ilusAcento"), rotulo: v("rotulo").toUpperCase() },
        };
        if (nueva) CATEGORIAS.push(k);
        else CATEGORIAS.splice(CATEGORIAS.indexOf(original), 1, k);
        cambio();
        aviso(nueva ? "Categoría agregada. Recuerda guardar los cambios." : "Categoría actualizada. Recuerda guardar los cambios.");
      },
      eliminar: nueva ? null : async () => {
        const n = PRODUCTOS.filter((p) => p.categoria === c.id).length;
        if (n) return dialogo({ titulo: "No se puede eliminar", cuerpo: `<p><b>${esc(c.nombre)}</b> tiene ${n} producto${n === 1 ? "" : "s"}. Muévelos a otra categoría o elimínalos primero.</p>`, ok: "Entendido" });
        if (CATEGORIAS.length === 1) return aviso("Debe quedar al menos una categoría", "error");
        if (!(await confirmar("¿Eliminar categoría?", `Se eliminará <b>${esc(c.nombre)}</b>.`))) return;
        CATEGORIAS.splice(CATEGORIAS.indexOf(original), 1);
        cerrarEditor();
        cambio();
      },
    });
  }

  /* =======================================================================
     SUCURSALES Y ZONAS
     ======================================================================= */
  function renderSucursales() {
    $("#listaSucursales").innerHTML = CONFIG.sucursales.map((s, i) => `
      <article class="ad-tarjeta" data-suc="${i}">
        <div class="ad-tarjeta-foto">${s.imagen ? `<img src="${esc(s.imagen)}" alt="">` : `<span class="ad-sin-foto">${icono("tienda")}</span>`}</div>
        <div class="ad-tarjeta-info">
          <h3>${esc(s.nombre)}</h3>
          <p>${esc(s.direccion)}${s.localidad ? ` · ${esc(s.localidad)}` : ""}</p>
          <small>${icono("reloj")} ${esc(s.horario || "Sin horario")}</small>
        </div>
        <div class="ad-tarjeta-acciones">
          <a class="ad-btn ad-btn-icono" href="${mapsVer(s.mapa || `${s.direccion}, ${s.localidad}`)}" target="_blank" rel="noopener" title="Ver en Google Maps">${icono("mapa")}</a>
          <button class="ad-btn" data-editar-suc>Editar</button>
        </div>
      </article>`).join("") || `<p class="ad-vacio">No hay sucursales cargadas.</p>`;

    $("#listaZonas").innerHTML = CONFIG.zonas.map((z, i) =>
      `<span class="ad-chip">${icono("camion")}${esc(z)}<button data-quitar-zona="${i}" aria-label="Quitar ${esc(z)}">${icono("cerrar")}</button></span>`).join("")
      || `<p class="ad-vacio">Sin zonas de envío.</p>`;
  }

  function editarSucursal(i) {
    const nueva = i == null;
    const s = nueva ? { nombre: "", direccion: "", localidad: "", horario: CONFIG.horario, imagen: "", mapa: "" } : CONFIG.sucursales[i];
    abrirEditor({
      titulo: nueva ? "Nueva sucursal" : "Editar sucursal",
      textoAplicar: nueva ? "Agregar sucursal" : "Aplicar cambios",
      html: `
        <fieldset class="ad-grupo">
          <legend>Datos</legend>
          ${campo("Nombre *", entrada("nombre", s.nombre, 'maxlength="80" required placeholder="Ej.: Sucursal Centro"'))}
          ${campo("Dirección *", entrada("direccion", s.direccion, 'maxlength="120" required placeholder="Ej.: Av. Juan B. Justo 1111"'))}
          ${campo("Localidad", entrada("localidad", s.localidad, 'maxlength="120" placeholder="Ej.: San Miguel de Tucumán"'))}
          ${campo("Horario", entrada("horario", s.horario, 'maxlength="120"'))}
          ${campo("Búsqueda en Google Maps", entrada("mapa", s.mapa, 'maxlength="200"'), "Lo que se busca al tocar “Cómo llegar”. Si lo dejas vacío, se usa la dirección.")}
          <a class="ad-btn ad-btn-texto" id="probarMapa" target="_blank" rel="noopener">${icono("mapa")} Probar en Google Maps</a>
        </fieldset>
        <fieldset class="ad-grupo">
          <legend>Foto del local</legend>
          ${fotoCampo("imagen", s.imagen, "Fachada o interior del local. Ideal: horizontal.")}
        </fieldset>`,
      alCambiar(form) {
        const v = (n) => form.elements[n].value.trim();
        $("#probarMapa").href = mapsVer(v("mapa") || `${v("direccion")}, ${v("localidad")}, Argentina`);
      },
      aplicar(form) {
        const v = (n) => (form.elements[n]?.value ?? "").trim();
        if (!v("nombre")) return errorCampo(form, "nombre", "Escribe el nombre de la sucursal");
        if (!v("direccion")) return errorCampo(form, "direccion", "Escribe la dirección");
        const suc = {
          id: s.id || slugify(v("nombre")), nombre: v("nombre"), direccion: v("direccion"), localidad: v("localidad"),
          horario: v("horario"), imagen: v("imagen"), mapa: v("mapa") || `${v("direccion")}, ${v("localidad")}, Argentina`,
        };
        if (nueva) CONFIG.sucursales.push(suc);
        else CONFIG.sucursales.splice(i, 1, suc);
        cambio();
      },
      eliminar: nueva ? null : async () => {
        if (!(await confirmar("¿Eliminar sucursal?", `Se quitará <b>${esc(s.nombre)}</b> del sitio y del formulario de pedidos.`))) return;
        CONFIG.sucursales.splice(i, 1);
        cerrarEditor();
        cambio();
      },
    });
  }

  /* =======================================================================
     EMPRESA
     ======================================================================= */
  function renderEmpresa() {
    const f = $("#formEmpresa");
    ["empresa", "eslogan", "whatsapp", "telefono", "email", "horario", "instagram", "facebook", "moneda", "pedidoMinimo"]
      .forEach((n) => { if (document.activeElement !== f.elements[n]) f.elements[n].value = CONFIG[n] ?? ""; });
  }

  /* =======================================================================
     SEGURIDAD Y RESPALDOS
     ======================================================================= */
  function fechaRespaldo(archivo) {
    const m = archivo.match(/catalogo-(\d{4})-(\d\d)-(\d\d)T(\d\d)-(\d\d)-(\d\d)/);
    if (!m) return archivo;
    const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5], +m[6]));
    return d.toLocaleString("es-AR", { dateStyle: "full", timeStyle: "short" });
  }
  async function renderRespaldos() {
    const ul = $("#listaRespaldos");
    try {
      const respaldos = await Almacen.respaldos();
      ul.innerHTML = respaldos.map((r) => `
        <li><span>${icono("reloj")}<b>${esc(r.fecha)}</b></span>
        <button class="ad-btn" data-restaurar="${esc(r.id)}" data-fecha="${esc(r.fecha)}">Restaurar esta versión</button></li>`).join("")
        || `<li class="ad-vacio">Todavía no hay respaldos. Se crean al guardar cambios.</li>`;
    } catch (e) { ul.innerHTML = `<li class="ad-vacio">${esc(e.message)}</li>`; }
  }

  /* =======================================================================
     GENERAL
     ======================================================================= */
  const TITULOS = { productos: "Productos", categorias: "Categorías", sucursales: "Sucursales y envíos", empresa: "Empresa y contacto", seguridad: "Seguridad y respaldos" };
  let seccion = "productos";
  function irA(tab) {
    seccion = TITULOS[tab] ? tab : "productos";
    $$("#menu [data-tab]").forEach((b) => b.classList.toggle("activo", b.dataset.tab === seccion));
    $$(".ad-seccion").forEach((s) => (s.hidden = s.dataset.seccion !== seccion));
    $("#tituloSeccion").textContent = TITULOS[seccion];
    $("#lateral").classList.remove("abierto");
    if (seccion === "seguridad") renderRespaldos();
    history.replaceState(null, "", `#${seccion}`);
  }

  function renderTodo() {
    renderProductos();
    renderCategorias();
    renderSucursales();
    renderEmpresa();
    fotosLocales();
    actualizarEstado();
  }
  function cambio() { renderTodo(); }

  function actualizarEstado() {
    const sucio = hayCambios();
    const el = $("#estado");
    el.className = `ad-estado ${guardando ? "guardando" : sucio ? "pendiente" : "ok"}`;
    el.textContent = guardando ? "Guardando…" : sucio ? "Cambios sin guardar" : "Todo guardado";
    $("#btnGuardar").disabled = !sucio || guardando;
    $("#btnDescartar").hidden = !sucio || guardando;
  }

  async function guardar() {
    if (!hayCambios() || guardando) return;
    guardando = true;
    actualizarEstado();
    try {
      establecer(await Almacen.guardar(copia(datos)));
      aviso(Almacen.avisoGuardado);
    } catch (e) {
      console.error(String(e && e.stack || e));
      aviso(`No se pudo guardar: ${e.message}`, "error");
    } finally {
      guardando = false;
      actualizarEstado();
    }
  }

  async function cargar() {
    const d = await Almacen.leer();
    establecer(d);
  }

  function mostrarLogin(mensaje = "") {
    $("#pantallaPanel").hidden = true;
    $("#pantallaLogin").hidden = false;
    $("#errorLogin").textContent = mensaje;
    cerrarEditor();
    setTimeout(() => $("#formLogin").elements.usuario.focus(), 50);
  }
  function mostrarPanel(usuario) {
    $("#pantallaLogin").hidden = true;
    $("#pantallaPanel").hidden = false;
    $("#usuarioActual").textContent = `Sesión: ${usuario}`;
  }

  /* ---------- Eventos ---------- */
  function eventos() {
    // Ingreso
    $("#formLogin").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, btn = $("button[type=submit]", f);
      btn.disabled = true;
      $("#errorLogin").textContent = "";
      try {
        const r = await Almacen.login(f.elements.usuario.value.trim(), f.elements.clave.value);
        f.elements.clave.value = "";
        mostrarPanel(r.usuario);
        if (!datos) { await cargar(); irA(location.hash.slice(1) || "productos"); }
        else actualizarEstado();
      } catch (err) {
        if (err.configurar) { mostrarConfigurar(); return; }
        $("#errorLogin").textContent = err.message;
        f.elements.clave.select();
      } finally { btn.disabled = false; }
    });

    $("#btnSalir").addEventListener("click", async () => {
      if (hayCambios() && !(await confirmar("¿Salir sin guardar?", "Tienes cambios sin guardar que se perderán.", "Salir"))) return;
      await Almacen.logout();
      datos = null;
      guardado = "";
      mostrarLogin();
    });

    $("#menu").addEventListener("click", (e) => { const b = e.target.closest("[data-tab]"); if (b) irA(b.dataset.tab); });
    $("#btnMenu").addEventListener("click", () => $("#lateral").classList.toggle("abierto"));
    $("#btnGuardar").addEventListener("click", guardar);
    $("#btnDescartar").addEventListener("click", async () => {
      if (!(await confirmar("¿Descartar cambios?", "Se volverá a la última versión guardada.", "Descartar"))) return;
      await cargar();
      aviso("Cambios descartados");
    });

    // Productos
    $("#buscarProd").addEventListener("input", (e) => { filtros.q = e.target.value; renderProductos(); });
    $("#filtroCat").addEventListener("change", (e) => { filtros.cat = e.target.value; renderProductos(); });
    $("#filtroEstado").addEventListener("change", (e) => { filtros.estado = e.target.value; renderProductos(); });
    $("#btnNuevo").addEventListener("click", nuevoProducto);
    $("#btnAjuste").addEventListener("click", ajustarPrecios);
    const tbody = $("#tablaProductos tbody");
    tbody.addEventListener("click", (e) => {
      const b = e.target.closest("[data-accion]");
      if (!b) return;
      const id = Number(b.closest("tr").dataset.id);
      ({ editar: editarProducto, duplicar: duplicarProducto, eliminar: eliminarProducto })[b.dataset.accion](id);
    });
    tbody.addEventListener("input", (e) => {
      if (!e.target.matches("[data-precio]")) return;
      const p = producto(Number(e.target.closest("tr").dataset.id));
      p.precio = numero(e.target.value);
      if (p.precioAnterior && !(p.precioAnterior > p.precio)) delete p.precioAnterior;
      actualizarEstado();
    });
    tbody.addEventListener("change", (e) => {
      const tr = e.target.closest("tr");
      const p = producto(Number(tr.dataset.id));
      if (e.target.matches("[data-activo]")) {
        p.activo = e.target.checked;
        tr.classList.toggle("oculto", !p.activo);
        aviso(p.activo ? `“${p.nombre}” ahora es visible` : `“${p.nombre}” quedó oculto`);
      }
      actualizarEstado();
    });
    tbody.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && e.target.matches("[data-precio]")) {
        const inputs = $$("[data-precio]", tbody);
        inputs[inputs.indexOf(e.target) + 1]?.focus();
        e.preventDefault();
      }
    });

    // Categorías
    $("#btnNuevaCat").addEventListener("click", () => editarCategoria(null));
    $("#listaCategorias").addEventListener("click", (e) => {
      const card = e.target.closest("[data-cat]");
      if (!card) return;
      const i = CATEGORIAS.findIndex((c) => c.id === card.dataset.cat);
      const mover = e.target.closest("[data-mover]");
      if (mover) {
        const j = i + Number(mover.dataset.mover);
        [CATEGORIAS[i], CATEGORIAS[j]] = [CATEGORIAS[j], CATEGORIAS[i]];
        cambio();
      } else if (e.target.closest("[data-editar-cat]")) editarCategoria(card.dataset.cat);
    });

    // Sucursales y zonas
    $("#btnNuevaSuc").addEventListener("click", () => editarSucursal(null));
    $("#listaSucursales").addEventListener("click", (e) => {
      if (e.target.closest("[data-editar-suc]")) editarSucursal(Number(e.target.closest("[data-suc]").dataset.suc));
    });
    $("#listaZonas").addEventListener("click", (e) => {
      const b = e.target.closest("[data-quitar-zona]");
      if (!b) return;
      CONFIG.zonas.splice(Number(b.dataset.quitarZona), 1);
      cambio();
    });
    $("#formZona").addEventListener("submit", (e) => {
      e.preventDefault();
      const z = $("#nuevaZona").value.trim();
      if (!z) return;
      if (CONFIG.zonas.some((x) => normalizar(x) === normalizar(z))) return aviso("Esa zona ya está en la lista", "error");
      CONFIG.zonas.push(z);
      $("#nuevaZona").value = "";
      cambio();
    });

    // Empresa
    $("#formEmpresa").addEventListener("input", (e) => {
      const { name, value } = e.target;
      if (!name) return;
      CONFIG[name] = name === "pedidoMinimo" ? numero(value) || 0 : name === "whatsapp" ? value.replace(/\D/g, "") : value;
      const urlMal = (name === "instagram" || name === "facebook") && value && !/^https?:\/\//i.test(value);
      e.target.classList.toggle("invalido", urlMal);
      actualizarEstado();
    });

    // Seguridad
    $("#formClave").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target;
      if (f.elements.nueva.value !== f.elements.repetir.value) return errorCampo(f, "repetir", "Las contraseñas nuevas no coinciden");
      try {
        await Almacen.clave(f.elements.actual.value, f.elements.nueva.value);
        f.reset();
        aviso("Contraseña actualizada");
      } catch (err) { aviso(err.message, "error"); }
    });
    $("#btnRecargarResp").addEventListener("click", renderRespaldos);
    $("#listaRespaldos").addEventListener("click", async (e) => {
      const b = e.target.closest("[data-restaurar]");
      if (!b) return;
      const extra = hayCambios() ? " Los cambios que no guardaste se perderán." : "";
      if (!(await confirmar("¿Restaurar esta versión?", `El sitio volverá a como estaba el <b>${esc(b.dataset.fecha)}</b>. La versión actual queda respaldada.${extra}`, "Restaurar"))) return;
      try {
        establecer(await Almacen.restaurar(b.dataset.restaurar));
        renderRespaldos();
        aviso("Versión restaurada y publicada");
      } catch (err) { aviso(err.message, "error"); }
    });
    $("#btnExportar").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(datos, null, 2)], { type: "application/json" });
      const a = Object.assign(document.createElement("a"), {
        href: URL.createObjectURL(blob), download: `catalogo-distrimax-${new Date().toISOString().slice(0, 10)}.json`,
      });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    $("#inputImportar").addEventListener("change", async (e) => {
      const archivo = e.target.files[0];
      e.target.value = "";
      if (!archivo) return;
      try {
        const d = JSON.parse(await archivo.text());
        if (!Array.isArray(d.productos) || !Array.isArray(d.categorias) || !d.config) throw new Error("El archivo no es un catálogo válido");
        if (!(await confirmar("¿Importar catálogo?", `Se cargarán <b>${d.productos.length} productos</b> y <b>${d.categorias.length} categorías</b>. Revisa y luego toca “Guardar cambios” para publicarlo.`, "Importar"))) return;
        cargarEnMemoria(d);
        renderTodo();
        irA("productos");
        aviso("Catálogo importado. Falta guardar para publicarlo.");
      } catch (err) { aviso(err.message.includes("JSON") ? "El archivo no es un JSON válido" : err.message, "error"); }
    });

    // Editor lateral
    const form = $("#formEditor");
    form.addEventListener("input", (e) => { e.target.classList?.remove("invalido"); editor?.alCambiar?.(form); });
    form.addEventListener("change", async (e) => {
      if (e.target.matches("[data-subir]")) {
        const archivo = e.target.files[0];
        const nombre = e.target.dataset.subir;
        const caja = $(`[data-foto="${nombre}"]`, form);
        e.target.value = "";
        if (!archivo) return;
        caja.classList.add("subiendo");
        try {
          const ruta = await subirImagen(archivo);
          form.elements[nombre].value = ruta;
          $(".ad-foto-prev", caja).innerHTML = `<img src="${esc(ruta)}" alt="">`;
          fotosLocales(caja);
          $("[data-quitar-foto]", caja).hidden = false;
          editor?.alCambiar?.(form);
          aviso("Foto subida");
        } catch (err) { aviso(err.message, "error"); }
        finally { caja.classList.remove("subiendo"); }
        return;
      }
      editor?.alCambiar?.(form);
    });
    form.addEventListener("click", (e) => {
      if (e.target.closest("[data-var-agregar]")) {
        const lista = $("#listaVariantes", form);
        lista.insertAdjacentHTML("beforeend", filaVariante());
        pintarIconos(lista);
        $("[data-var-fila]:last-child [data-var-nombre]", lista).focus();
        return editor?.alCambiar?.(form);
      }
      const q = e.target.closest("[data-var-quitar]");
      if (q) { q.closest("[data-var-fila]").remove(); return editor?.alCambiar?.(form); }
      const b = e.target.closest("[data-quitar-foto]");
      if (!b) return;
      const nombre = b.dataset.quitarFoto, caja = $(`[data-foto="${nombre}"]`, form);
      form.elements[nombre].value = "";
      $(".ad-foto-prev", caja).innerHTML = "<span>Sin foto</span>";
      b.hidden = true;
      editor?.alCambiar?.(form);
    });
    form.addEventListener("submit", (e) => { e.preventDefault(); $("#btnAplicar").click(); });
    $("#btnAplicar").addEventListener("click", () => {
      if (!editor) return;
      if (editor.aplicar(form) !== false) cerrarEditor();
    });
    $("#btnEliminarEditor").addEventListener("click", () => editor?.eliminar?.());
    $$("[data-cerrar]").forEach((b) => b.addEventListener("click", cerrarEditor));
    $("#fondo").addEventListener("click", cerrarEditor);

    // Teclado
    document.addEventListener("keydown", (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (editor) $("#btnAplicar").click();
        guardar();
      }
      if (e.key === "Escape" && editor && !$("#dialogo").open) cerrarEditor();
    });

    window.addEventListener("beforeunload", (e) => {
      if (hayCambios()) { e.preventDefault(); e.returnValue = ""; }
    });
  }

  /* ---------- Configuración inicial (modo GitHub) ---------- */
  function mostrarConfigurar() {
    $("#pantallaLogin").hidden = true;
    $("#pantallaConfigurar").hidden = false;
    const f = $("#formConfigurar");
    if (!f.elements.owner.value && location.hostname.endsWith(".github.io")) {
      f.elements.owner.value = location.hostname.split(".")[0];
      f.elements.repo.value = location.pathname.split("/").filter(Boolean)[0] || location.hostname;
    }
  }
  function eventosConfigurar() {
    $("#linkConfigurar").addEventListener("click", (e) => { e.preventDefault(); mostrarConfigurar(); });
    $("#volverLogin").addEventListener("click", (e) => { e.preventDefault(); $("#pantallaConfigurar").hidden = true; mostrarLogin(); });
    $("#formConfigurar").addEventListener("submit", async (e) => {
      e.preventDefault();
      const f = e.target, v = (n) => f.elements[n].value.trim(), btn = $("button[type=submit]", f);
      $("#errorConfigurar").textContent = "";
      if (f.elements.clave.value !== f.elements.repetir.value) { $("#errorConfigurar").textContent = "Las contraseñas no coinciden"; return; }
      btn.disabled = true; btn.textContent = "Verificando con GitHub…";
      try {
        await GitHub.configurar({ usuario: v("usuario"), clave: f.elements.clave.value, token: v("token"), owner: v("owner"), repo: v("repo"), rama: v("rama") || "main" });
        f.reset();
        $("#pantallaConfigurar").hidden = true;
        mostrarPanel(GitHub.repo.usuario);
        await cargar();
        irA("productos");
        aviso("Panel configurado. Ya puedes ingresar desde cualquier dispositivo.");
      } catch (err) {
        $("#errorConfigurar").textContent = err.message;
      } finally { btn.disabled = false; btn.textContent = "Guardar y entrar"; }
    });
  }

  /* ---------- Arranque ---------- */
  document.addEventListener("DOMContentLoaded", async () => {
    $$("[data-logo]").forEach((el) => (el.innerHTML = LOGO()));
    pintarIconos();
    if (!location.protocol.startsWith("http")) { $("#pantallaSinServidor").hidden = false; return; }
    eventos();
    eventosConfigurar();
    try {
      // En un hosting estático (GitHub Pages) no existe la API: el panel no puede funcionar
      const prueba = await fetch("/api/sesion", { credentials: "same-origin", cache: "no-store" }).catch(() => ({ status: 0 }));
      if (prueba.status !== 200 && prueba.status !== 401) {
        Almacen = GitHub; // sitio estático: se guarda en el repositorio de GitHub
        $("#linkConfigurar").hidden = false;
      }
      const s = await Almacen.sesion();
      mostrarPanel(s.usuario);
      await cargar();
      irA(location.hash.slice(1) || "productos");
    } catch {
      mostrarLogin();
    }
  });
})();
