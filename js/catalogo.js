/* =========================================================================
   DISTRIMAX · Catálogo
   ========================================================================= */

const params = new URLSearchParams(location.search);
const estado = {
  cat: params.get("cat") || "todas",
  q: params.get("q") || "",
  flags: new Set(),
  marcas: new Set(),
  orden: "relevancia",
  vista: localStorage.getItem("distrimax_vista") || "grilla",
};

const FLAGS = {
  mayorista: { nombre: "Por mayor", fn: (p) => p.canal === "mayorista" },
  minorista: { nombre: "Por menor", fn: (p) => p.canal === "minorista" },
  fresco: { nombre: "Frescos", fn: (p) => p.conservacion === "Fresco" },
  congelado: { nombre: "Congelados", fn: (p) => p.conservacion === "Congelado" },
  oferta: { nombre: "En oferta", fn: (p) => !!p.precioAnterior },
};

const coincideTexto = (p, q) => {
  const t = normalizar(q.trim());
  if (!t) return true;
  const texto = normalizar(`${p.nombre} ${p.marca || ""} ${p.sku} ${categoria(p.categoria)?.nombre} ${p.presentacion} ${(p.variantes || []).map((v) => v.nombre).join(" ")}`);
  return t.split(/\s+/).every((x) => texto.includes(x));
};

function filtrar({ ignorarCat = false } = {}) {
  return PRODUCTOS.filter((p) =>
    (ignorarCat || estado.cat === "todas" || p.categoria === estado.cat) &&
    coincideTexto(p, estado.q) &&
    [...estado.flags].every((f) => FLAGS[f].fn(p)) &&
    (!estado.marcas.size || estado.marcas.has(p.marca))
  );
}

function ordenar(lista) {
  const precio = (p) => p.precio ?? Infinity;
  const ord = {
    relevancia: (a, b) => (+!!b.destacado - +!!a.destacado) || (descuento(b) - descuento(a)) || a.id - b.id,
    nombre: (a, b) => a.nombre.localeCompare(b.nombre, "es"),
    "precio-asc": (a, b) => precio(a) - precio(b),
    "precio-desc": (a, b) => (b.precio ?? -1) - (a.precio ?? -1),
    descuento: (a, b) => descuento(b) - descuento(a),
  };
  return [...lista].sort(ord[estado.orden]);
}

/* ---------- Render ---------- */
function renderCategorias() {
  const base = filtrar({ ignorarCat: true });
  const items = [{ id: "todas", nombre: "Todos los productos", color: "var(--acento)" }, ...CATEGORIAS];
  $("#listaCats").innerHTML = items.map((c) => {
    const n = c.id === "todas" ? base.length : base.filter((p) => p.categoria === c.id).length;
    return `<button class="${estado.cat === c.id ? "activo" : ""}" data-cat="${c.id}" style="--color:${c.color}">
      <span class="punto"></span>${esc(c.nombre)}<span class="cant">${n}</span></button>`;
  }).join("");

  const enCat = PRODUCTOS.filter((p) => estado.cat === "todas" || p.categoria === estado.cat);
  Object.entries(FLAGS).forEach(([k, f]) => {
    $(`[data-cant="${k}"]`).textContent = enCat.filter(f.fn).length;
    // Un filtro que no aplica a ningún producto del catálogo no se muestra
    $(`[data-flag="${k}"]`).closest("label").hidden = !PRODUCTOS.some(f.fn) && !estado.flags.has(k);
    $(`[data-flag="${k}"]`).checked = estado.flags.has(k);
  });

  const marcas = [...new Set(enCat.map((p) => p.marca).filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
  $("#bloqueMarcas").hidden = !marcas.length;
  $("#listaMarcas").innerHTML = marcas.map((m) =>
    `<label class="check"><input type="checkbox" data-marca="${esc(m)}" ${estado.marcas.has(m) ? "checked" : ""}> ${esc(m)} <span class="cant">${enCat.filter((p) => p.marca === m).length}</span></label>`).join("");
}

function renderCabecera() {
  const c = categoria(estado.cat);
  $("#tituloCatalogo").textContent = c ? c.nombre : "Catálogo online";
  $("#bajadaCatalogo").textContent = c
    ? `${c.descripcion}. Arma tu pedido y envíalo por WhatsApp.`
    : "Pollo entero, filet, patamuslo, rebozados, papas, pescados y pan rallado de las mejores marcas. Con envío a domicilio o retiro en sucursal.";
  $("#migaCat").textContent = c ? c.nombre : "";
  $("#migaSep").hidden = !c;
  document.title = `${c ? c.nombre + " · " : ""}Catálogo online · ${CONFIG.empresa}`;
}

function renderActivos() {
  const chips = [];
  const c = categoria(estado.cat);
  if (c) chips.push(`<button class="chip" data-quitar="cat">${esc(c.nombre)} ${icono("cerrar")}</button>`);
  if (estado.q.trim()) chips.push(`<button class="chip" data-quitar="q">“${esc(estado.q.trim())}” ${icono("cerrar")}</button>`);
  estado.marcas.forEach((m) => chips.push(`<button class="chip" data-quitar="marca" data-marca-quitar="${esc(m)}">${esc(m)} ${icono("cerrar")}</button>`));
  estado.flags.forEach((f) => chips.push(`<button class="chip" data-quitar="flag" data-flag-quitar="${f}">${FLAGS[f].nombre} ${icono("cerrar")}</button>`));
  if (chips.length > 1) chips.push(`<button class="limpiar" data-quitar="todo">Limpiar todo</button>`);
  $("#activos").innerHTML = chips.join("");
}

function renderGrilla() {
  const lista = ordenar(filtrar());
  const grilla = $("#grilla");
  $("#resultadoTexto").innerHTML = `Mostrando <strong>${lista.length}</strong> producto${lista.length === 1 ? "" : "s"}`;

  grilla.classList.toggle("lista", estado.vista === "lista");
  grilla.classList.remove("animar");
  void grilla.offsetWidth;
  grilla.classList.add("animar");

  if (!lista.length) {
    const q = estado.q.trim();
    grilla.innerHTML = `
      <div class="vacio-catalogo">
        ${icono("buscar")}
        <h3>No encontramos productos</h3>
        <p>${q ? `No hay resultados para “${esc(q)}” con los filtros elegidos.` : "Prueba quitando algún filtro."}</p>
        <div>
          <button class="btn btn-contorno" data-quitar="todo">Limpiar filtros</button>
          <a class="btn btn-whatsapp" target="_blank" rel="noopener" href="${waLink(`¡Hola ${CONFIG.empresa}! ¿Tienen ${q || "un producto que no encuentro"}?`)}">${WHATSAPP_SVG} Consultar</a>
        </div>
      </div>`;
    return;
  }
  grilla.innerHTML = lista.map((p, i) => tarjetaProducto(p).replace('class="producto"', `class="producto" style="--i:${Math.min(i, 12)}"`)).join("");
}

function render() {
  renderCategorias();
  renderCabecera();
  renderActivos();
  renderGrilla();
  sincronizarURL();
}

function sincronizarURL() {
  const url = new URL(location);
  estado.cat === "todas" ? url.searchParams.delete("cat") : url.searchParams.set("cat", estado.cat);
  estado.q.trim() ? url.searchParams.set("q", estado.q.trim()) : url.searchParams.delete("q");
  history.replaceState(null, "", url);
}

/* ---------- Filtros móviles ---------- */
function abrirFiltros() {
  $("#filtros").classList.add("abierto");
  $("#velo").classList.add("visible");
  document.documentElement.classList.add("bloqueado");
}
const esMovil = () => matchMedia("(max-width: 1024px)").matches;

/* ---------- Eventos ---------- */
document.addEventListener("datos-listos", () => {
  if (!categoria(estado.cat)) estado.cat = "todas";
  $("#buscar").value = estado.q;
  $("#buscadorInput").value = estado.q;
  $$("[data-vista-modo]").forEach((b) => b.classList.toggle("activo", b.dataset.vistaModo === estado.vista));
  render();

  let t;
  $("#buscar").addEventListener("input", (e) => {
    clearTimeout(t);
    t = setTimeout(() => { estado.q = e.target.value; render(); }, 140);
  });
  $("#orden").addEventListener("change", (e) => { estado.orden = e.target.value; renderGrilla(); });

  $("#filtros").addEventListener("change", (e) => {
    const f = e.target.dataset.flag, m = e.target.dataset.marca;
    if (m) { e.target.checked ? estado.marcas.add(m) : estado.marcas.delete(m); render(); return; }
    if (!f) return;
    e.target.checked ? estado.flags.add(f) : estado.flags.delete(f);
    render();
  });

  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;

    if (b.dataset.cat) {
      estado.cat = b.dataset.cat;
      render();
      if (esMovil()) cerrarTodo();
      else window.scrollTo({ top: $(".catalogo").offsetTop - 100, behavior: "smooth" });
    }
    if (b.dataset.vistaModo) {
      estado.vista = b.dataset.vistaModo;
      localStorage.setItem("distrimax_vista", estado.vista);
      $$("[data-vista-modo]").forEach((x) => x.classList.toggle("activo", x === b));
      renderGrilla();
    }
    if (b.matches("[data-abrir-filtros]")) abrirFiltros();
    if (b.matches("[data-cerrar-filtros]")) cerrarTodo();

    const q = b.dataset.quitar;
    if (q) {
      if (q === "cat" || q === "todo") estado.cat = "todas";
      if (q === "q" || q === "todo") { estado.q = ""; $("#buscar").value = ""; }
      if (q === "flag") estado.flags.delete(b.dataset.flagQuitar);
      if (q === "marca") estado.marcas.delete(b.dataset.marcaQuitar);
      if (q === "todo") { estado.flags.clear(); estado.marcas.clear(); }
      render();
    }
  });
});
