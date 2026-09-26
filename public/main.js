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

  /* ---- blog dinámico (lee /api/posts) ---- */
  var ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';

  function fmtFecha(iso) {
    return new Date(iso).toLocaleDateString("es-GT", {
      day: "numeric", month: "short", year: "numeric"
    });
  }

  function buildPost(p) {
    var row = document.createElement("article");
    row.className = "post";

    var meta = document.createElement("div");
    meta.className = "meta";
    var date = document.createElement("div");
    date.className = "date";
    date.textContent = fmtFecha(p.fecha);
    meta.appendChild(date);
    if (p.categoria) {
      var cat = document.createElement("div");
      cat.className = "cat";
      cat.textContent = p.categoria;
      meta.appendChild(cat);
    }

    var body = document.createElement("div");
    var h = document.createElement("h3");
    h.textContent = p.titulo;
    body.appendChild(h);
    if (p.resumen) {
      var sum = document.createElement("p");
      sum.textContent = p.resumen;
      body.appendChild(sum);
    }

    var more = document.createElement("a");
    more.className = "more";
    more.href = "post?id=" + encodeURIComponent(p.id);
    more.innerHTML = "Leer más " + ARROW;

    row.appendChild(meta);
    row.appendChild(body);
    row.appendChild(more);
    return row;
  }

  function fillPosts(containerId, emptyId, limit) {
    var box = document.getElementById(containerId);
    if (!box) return;
    var empty = document.getElementById(emptyId);
    fetch("/api/posts")
      .then(function (r) { return r.json(); })
      .then(function (posts) {
        if (limit) posts = posts.slice(0, limit);
        if (!posts.length && empty) empty.hidden = false;
        posts.forEach(function (p) { box.appendChild(buildPost(p)); });
      })
      .catch(function () {
        if (empty) {
          empty.textContent = "No se pudieron cargar las publicaciones.";
          empty.hidden = false;
        }
      });
  }
  fillPosts("bloglist", "blogEmpty");     // blog.html
  fillPosts("homeposts", "homeEmpty", 2); // index.html

  /* ---- entrada individual (post.html?id=…) ---- */
  var postTitle = document.getElementById("postTitle");
  if (postTitle) {
    var pid = new URLSearchParams(window.location.search).get("id") || "";
    fetch("/api/posts/" + encodeURIComponent(pid))
      .then(function (r) {
        if (!r.ok) throw new Error();
        return r.json();
      })
      .then(function (p) {
        document.title = p.titulo + " | Procheinsa";
        postTitle.textContent = p.titulo;
        var meta = document.getElementById("postMeta");
        meta.textContent = fmtFecha(p.fecha) + (p.categoria ? " · " + p.categoria : "");
        var content = document.getElementById("postContent");
        (p.contenido || p.resumen || "").split(/\n\s*\n/).forEach(function (par) {
          if (!par.trim()) return;
          var el = document.createElement("p");
          el.textContent = par.trim();
          content.appendChild(el);
        });
      })
      .catch(function () {
        postTitle.textContent = "Entrada no encontrada";
        document.getElementById("postMeta").textContent =
          "La publicación no existe o fue eliminada.";
      });
  }

  /* ---- carrusel de equipos de trabajo (vive en nosotros.html) ---- */
  var track = document.getElementById("carTrack");
  if (track) {
    var prev = document.getElementById("carPrev");
    var next = document.getElementById("carNext");
    var dots = document.getElementById("carDots");
    var slides = track.querySelectorAll(".team");

    function perView() {
      var w = window.innerWidth;
      return w <= 640 ? 1 : w <= 980 ? 2 : 3;
    }
    function pages() {
      return Math.max(1, Math.ceil(slides.length / perView()));
    }
    function currentPage() {
      var max = track.scrollWidth - track.clientWidth;
      if (max <= 0) return 0;
      return Math.round((track.scrollLeft / max) * (pages() - 1));
    }
    function goTo(page) {
      var max = track.scrollWidth - track.clientWidth;
      track.scrollTo({ left: (max / (pages() - 1 || 1)) * page, behavior: "smooth" });
    }
    function sync() {
      var p = currentPage();
      if (dots) {
        dots.querySelectorAll("button").forEach(function (d, i) {
          d.classList.toggle("active", i === p);
        });
      }
      if (prev) prev.disabled = p === 0;
      if (next) next.disabled = p === pages() - 1;
    }
    function buildDots() {
      if (!dots) return;
      dots.innerHTML = "";
      for (var i = 0; i < pages(); i++) {
        (function (page) {
          var b = document.createElement("button");
          b.setAttribute("aria-label", "Ir a la página " + (page + 1));
          b.addEventListener("click", function () { goTo(page); });
          dots.appendChild(b);
        })(i);
      }
      sync();
    }

    if (prev) prev.addEventListener("click", function () { goTo(Math.max(0, currentPage() - 1)); });
    if (next) next.addEventListener("click", function () { goTo(Math.min(pages() - 1, currentPage() + 1)); });
    track.addEventListener("scroll", function () {
      window.clearTimeout(track._t);
      track._t = window.setTimeout(sync, 80);
    });
    window.addEventListener("resize", buildDots);
    buildDots();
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
