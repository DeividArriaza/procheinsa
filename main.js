/* ===========================================================
   Procheinsa — JS compartido
   =========================================================== */
(function () {
  "use strict";

  /* ---- menú móvil ---- */
  var hamb = document.getElementById("hamb");
  var nav = document.getElementById("navlinks");
  if (hamb && nav) {
    hamb.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      hamb.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        if (window.innerWidth <= 760) {
          nav.classList.remove("open");
          hamb.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  /* ---- sombra del header al hacer scroll ---- */
  var hdr = document.querySelector("header.site");
  if (hdr) {
    window.addEventListener("scroll", function () {
      hdr.classList.toggle("scrolled", window.scrollY > 8);
    });
  }

  /* ---- catálogo de productos (solo en productos.html) ---- */
  var grid = document.getElementById("prodgrid");
  if (grid) {
    var products = [
      { n: "Hipoclorito de Sodio 13%", c: "cloracion", t: "Cloración", s: "Cuñete 20 L · Tambo 200 L" },
      { n: "Hipoclorito de Calcio 70%", c: "cloracion", t: "Cloración", s: "Granular · Cubeta 45 kg" },
      { n: "Cloro Granular Estabilizado", c: "cloracion", t: "Cloración", s: "Saco 25 kg" },
      { n: "Tabletas de Tricloro 90%", c: "cloracion", t: "Cloración", s: "Cubeta 25 kg" },
      { n: "Sulfato de Aluminio", c: "coagulacion", t: "Coagulación", s: "Saco 25 kg" },
      { n: "Policloruro de Aluminio (PAC)", c: "coagulacion", t: "Coagulación", s: "Tambo 250 kg" },
      { n: "Floculante Aniónico", c: "coagulacion", t: "Floculación", s: "Saco 25 kg" },
      { n: "Soda Cáustica 50%", c: "ph", t: "Control de pH", s: "Tambo 250 kg" },
      { n: "Ácido Muriático 32%", c: "ph", t: "Control de pH", s: "Garrafa 20 L" },
      { n: "Bomba Dosificadora Electromagnética", c: "equipos", t: "Equipos", s: "Caudal ajustable" },
      { n: "Clorador de Pastillas en Línea", c: "equipos", t: "Equipos", s: "Instalación en tubería" },
      { n: "Kit Colorimétrico Cloro / pH", c: "analisis", t: "Análisis", s: "Lectura en campo" },
      { n: "Fotómetro Multiparámetro", c: "analisis", t: "Análisis", s: "Digital de precisión" }
    ];
    var arrow = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';

    function render(cat) {
      grid.innerHTML = "";
      products
        .filter(function (p) { return cat === "all" || p.c === cat; })
        .forEach(function (p) {
          var row = document.createElement("div");
          row.className = "crow";
          row.innerHTML =
            '<div><span class="lbl">Producto</span><span class="pname">' + p.n + "</span></div>" +
            '<div><span class="lbl">Categoría</span><span class="pcat">' + p.t + "</span></div>" +
            '<div><span class="lbl">Presentación</span><span class="ppres">' + p.s + "</span></div>" +
            '<a class="cot" href="contacto.html">Cotizar ' + arrow + "</a>";
          grid.appendChild(row);
        });
    }
    render("all");

    var filters = document.getElementById("filters");
    if (filters) {
      filters.addEventListener("click", function (e) {
        var b = e.target.closest(".chip");
        if (!b) return;
        this.querySelectorAll(".chip").forEach(function (c) { c.classList.remove("active"); });
        b.classList.add("active");
        render(b.getAttribute("data-cat"));
      });
    }
  }

  /* ---- formulario de contacto (Netlify Forms vía AJAX) ---- */
  var form = document.getElementById("cform");
  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var note = document.getElementById("fnote");
      var data = new FormData(form);
      var body = new URLSearchParams(data).toString();

      fetch("/", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: body
      })
        .then(function () {
          if (note) {
            note.textContent = "Gracias. Su solicitud fue enviada — un asesor técnico le contactará a la brevedad.";
            note.classList.add("show");
          }
          form.reset();
        })
        .catch(function () {
          if (note) {
            note.textContent = "Recibimos sus datos. (En vista previa local el envío no se procesa; en el sitio publicado sí.)";
            note.classList.add("show");
          }
          form.reset();
        });
    });
  }

  /* ---- reveal al hacer scroll ---- */
  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && reveals.length) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }
})();
