/* =========================================================================
   DISTRIMAX · Página de inicio
   ========================================================================= */

/* ---------- Slider principal ---------- */
function iniciarSlider() {
  const hero = $(".hero");
  const slides = $$(".slide", hero);
  const tabs = $("#heroTabs");
  const DURACION = 7000;
  let actual = 0, timer;

  hero.style.setProperty("--duracion", DURACION + "ms");
  $("#slideTotal").textContent = String(slides.length).padStart(2, "0");
  tabs.innerHTML = slides.map((s, i) =>
    `<button class="hero-tab ${i === 0 ? "activo" : ""}" data-ir="${i}" aria-label="Ir a ${esc(s.dataset.titulo)}"><i></i><span>${esc(s.dataset.titulo)}</span></button>`).join("");

  const ir = (n) => {
    actual = (n + slides.length) % slides.length;
    slides.forEach((s, i) => {
      s.classList.toggle("activo", i === actual);
      s.setAttribute("aria-hidden", i !== actual);
      // Carga diferida de las imágenes siguientes
      const img = $("img", s);
      if (i === actual && img.loading === "lazy") img.loading = "eager";
    });
    $$(".hero-tab", tabs).forEach((t, i) => {
      t.classList.remove("activo");
      void t.offsetWidth; // reinicia la animación de progreso
      t.classList.toggle("activo", i === actual);
    });
    $("#slideActual").textContent = String(actual + 1).padStart(2, "0");
    programar();
  };
  const programar = () => {
    clearTimeout(timer);
    if (!reducirMovimiento && !hero.classList.contains("pausado")) timer = setTimeout(() => ir(actual + 1), DURACION);
  };

  tabs.addEventListener("click", (e) => { const b = e.target.closest("[data-ir]"); if (b) ir(+b.dataset.ir); });
  $$("[data-slide]", hero).forEach((b) => b.addEventListener("click", () => ir(actual + +b.dataset.slide)));
  hero.addEventListener("mouseenter", () => { hero.classList.add("pausado"); clearTimeout(timer); });
  hero.addEventListener("mouseleave", () => { hero.classList.remove("pausado"); ir(actual); });

  // Gestos táctiles
  let x0 = null;
  hero.addEventListener("touchstart", (e) => (x0 = e.touches[0].clientX), { passive: true });
  hero.addEventListener("touchend", (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 50) ir(actual + (dx < 0 ? 1 : -1));
    x0 = null;
  });

  // Pausa cuando la pestaña no está visible
  document.addEventListener("visibilitychange", () => (document.hidden ? clearTimeout(timer) : programar()));
  setTimeout(() => $$(".slide-img", hero).forEach((i) => (i.loading = "eager")), 2500);
  ir(0);
}

/* ---------- Categorías ---------- */
function renderCategorias() {
  // Tarjetas con la imagen de cada categoría (las mismas del catálogo de Pedix)
  $("#categoriasGrid").innerHTML = CATEGORIAS.map((c, i) => {
    const total = PRODUCTOS.filter((p) => p.categoria === c.id).length;
    if (!total) return "";
    return `
    <a href="catalogo.html?cat=${esc(c.id)}" class="categoria-card banner revelar" style="--d:${(i % 4) * 0.05}s">
      <span class="banner-img">${c.foto ? `<img src="${esc(c.foto)}" alt="${esc(c.nombre)}" loading="lazy">` : envaseSVG({ ...c.ilus, nombre: c.nombre })}</span>
      <span class="pie-card">
        <span><h3>${esc(c.nombre)}</h3><p>${total} producto${total === 1 ? "" : "s"}</p></span>
        <span class="ver">${icono("flecha")}</span>
      </span>
    </a>`;
  }).join("");
  // Cifras de "Nosotros" según el catálogo
  const cifra = $("[data-contar-productos]");
  if (cifra) cifra.dataset.contar = PRODUCTOS.length;
}

/* ---------- Zonas de envío ---------- */
function renderZonas() {
  $("#zonas").innerHTML = CONFIG.zonas.map((z) =>
    `<div class="zona">${icono("ubicacion")}<div><strong>${esc(z)}</strong><small>Envío disponible</small></div></div>`).join("");
  $("#altaLocalidad").innerHTML = [...CONFIG.zonas, "Otra"].map((z) => `<option>${esc(z)}</option>`).join("");
}

/* ---------- Sucursales ---------- */
function renderSucursales() {
  $("#listaSucursales").innerHTML = CONFIG.sucursales.map((s, i) => `
    <article class="sucursal revelar" style="--d:${i * 0.1}s">
      <div class="sucursal-foto">
        <img src="${esc(s.imagen)}" alt="${esc(s.nombre)}" loading="lazy">
        <span class="badge">Sucursal ${i + 1}</span>
      </div>
      <div class="sucursal-cuerpo">
        <div class="sucursal-info">
          <h3>${esc(s.nombre.replace("Sucursal ", ""))}</h3>
          <div class="sucursal-dato">${icono("ubicacion")}<div><strong>${esc(s.direccion)}</strong>${esc(s.localidad)}</div></div>
          <div class="sucursal-dato">${icono("reloj")}<div><strong>Horario</strong>${esc(s.horario)}</div></div>
          <div class="sucursal-acciones">
            <a class="btn btn-primario" href="${mapsDir(s.mapa)}" target="_blank" rel="noopener">${icono("navegar")} Cómo llegar</a>
            <a class="btn btn-contorno" href="${mapsVer(s.mapa)}" target="_blank" rel="noopener">${icono("mapa")} Abrir en Google Maps</a>
          </div>
        </div>
        <div class="sucursal-mapa">
          <iframe src="${mapsEmbed(s.mapa)}" title="Mapa de ${esc(s.nombre)}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
        </div>
      </div>
    </article>`).join("");
}

/* ---------- Carrusel de destacados ---------- */
function iniciarCarrusel() {
  const car = $("#carrusel");
  const barra = $("#carruselBarra");
  // Pestañas: destacados + las categorías con más productos (se arman según el catálogo)
  const filtros = { destacado: (p) => p.destacado };
  const cats = CATEGORIAS.filter((c) => PRODUCTOS.filter((p) => p.categoria === c.id).length >= 3).slice(0, 4);
  cats.forEach((c) => (filtros["cat:" + c.id] = (p) => p.categoria === c.id));
  if (PRODUCTOS.some((p) => p.precioAnterior)) filtros.oferta = (p) => p.precioAnterior;
  $("#tabsDestacados").innerHTML =
    `<button class="tab activo" data-filtro="destacado" role="tab">Destacados</button>` +
    cats.map((c) => `<button class="tab" data-filtro="cat:${esc(c.id)}" role="tab">${esc(c.nombre)}</button>`).join("") +
    (filtros.oferta ? `<button class="tab" data-filtro="oferta" role="tab">Ofertas</button>` : "");

  const render = (f) => {
    car.innerHTML = PRODUCTOS.filter(filtros[f]).map(tarjetaProducto).join("");
    car.scrollLeft = 0;
    actualizar();
  };
  const actualizar = () => {
    const max = car.scrollWidth - car.clientWidth;
    const visible = car.clientWidth / car.scrollWidth;
    barra.style.width = Math.min(100, visible * 100) + "%";
    barra.style.transform = `translateX(${max > 0 ? (car.scrollLeft / max) * ((1 / visible) - 1) * 100 : 0}%)`;
    $('[data-carrusel="-1"]').disabled = car.scrollLeft < 4;
    $('[data-carrusel="1"]').disabled = car.scrollLeft > max - 4;
  };

  $("#tabsDestacados").addEventListener("click", (e) => {
    const t = e.target.closest("[data-filtro]");
    if (!t) return;
    $$("#tabsDestacados .tab").forEach((x) => x.classList.toggle("activo", x === t));
    render(t.dataset.filtro);
  });
  $$("[data-carrusel]").forEach((b) => b.addEventListener("click", () => {
    const tarjeta = car.firstElementChild;
    const paso = tarjeta ? tarjeta.offsetWidth + 20 : car.clientWidth;
    car.scrollBy({ left: paso * +b.dataset.carrusel, behavior: "smooth" });
  }));
  car.addEventListener("scroll", actualizar, { passive: true });
  addEventListener("resize", actualizar);
  render("destacado");
}

/* ---------- Marquesina (se duplica para un bucle continuo) ---------- */
function iniciarMarquesina() {
  const m = $("#marquesina");
  m.innerHTML += m.innerHTML.replace(/<span>/g, '<span aria-hidden="true">');
}

/* ---------- Formulario de alta de cliente ---------- */
function iniciarFormAlta() {
  $("#formAlta").addEventListener("submit", (e) => {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(e.target));
    const msg =
      `*NUEVO CLIENTE MAYORISTA*\n\n` +
      `*Nombre:* ${d.nombre}\n*Comercio:* ${d.comercio}\n*Rubro:* ${d.rubro}\n` +
      `*Teléfono:* ${d.telefono}\n*Localidad:* ${d.localidad}\n\n` +
      `Quisiera recibir la lista de precios mayorista de ${CONFIG.empresa}.`;
    window.open(waLink(msg), "_blank", "noopener");
    toast(`${icono("check")} <span>¡Gracias, ${esc(d.nombre.split(" ")[0])}! Completa el envío en WhatsApp.</span>`);
    e.target.reset();
  });
}

/* ---------- Navegación activa según la sección visible ---------- */
function iniciarNavActiva() {
  const enlaces = $$('.nav > a[href^="#"]');
  const secciones = enlaces.map((a) => $(a.getAttribute("href"))).filter(Boolean);
  const io = new IntersectionObserver((entradas) => {
    entradas.forEach((e) => {
      if (!e.isIntersecting) return;
      enlaces.forEach((a) => a.classList.toggle("activo", a.getAttribute("href") === "#" + e.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  secciones.forEach((s) => io.observe(s));
}

document.addEventListener("datos-listos", () => {
  iniciarSlider();
  renderCategorias();
  renderZonas();
  renderSucursales();
  iniciarCarrusel();
  iniciarMarquesina();
  iniciarFormAlta();
  iniciarNavActiva();
});
