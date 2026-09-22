/* ===========================================================
   Procheinsa — panel de administración del blog
   =========================================================== */
(function () {
  "use strict";

  var loginBox = document.getElementById("loginBox");
  var panelBox = document.getElementById("panelBox");
  var btnLogout = document.getElementById("btnLogout");
  var loginForm = document.getElementById("loginForm");
  var loginNote = document.getElementById("loginNote");
  var postForm = document.getElementById("postForm");
  var postNote = document.getElementById("postNote");
  var adminList = document.getElementById("adminList");
  var adminEmpty = document.getElementById("adminEmpty");

  function note(el, msg) {
    el.textContent = msg;
    el.classList.add("show");
    // re-dispara la animación aunque el mensaje sea el mismo
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  }

  function api(path, opts) {
    opts = opts || {};
    opts.headers = { "Content-Type": "application/json" };
    opts.credentials = "same-origin";
    return fetch(path, opts).then(function (r) {
      return r.json().then(function (data) {
        if (!r.ok) throw new Error(data.error || "Error de servidor");
        return data;
      });
    });
  }

  function fmtFecha(iso) {
    return new Date(iso).toLocaleDateString("es-GT", {
      day: "numeric", month: "short", year: "numeric"
    });
  }

  function show(authenticated) {
    loginBox.hidden = authenticated;
    panelBox.hidden = !authenticated;
    btnLogout.hidden = !authenticated;
    if (authenticated) { renderList(); renderWaStats(); }
  }

  function renderWaStats() {
    var box = document.getElementById("waStats");
    if (!box) return;
    api("/api/whatsapp/stats").then(function (filas) {
      box.innerHTML = "";
      filas.forEach(function (f) {
        var cell = document.createElement("div");
        cell.className = "cell";
        var n = document.createElement("div");
        n.className = "n";
        n.textContent = f.clics;
        var l = document.createElement("div");
        l.className = "l";
        l.textContent = f.nombre + " · " + f.asignaciones + " visitantes asignados";
        cell.appendChild(n);
        cell.appendChild(l);
        box.appendChild(cell);
      });
    }).catch(function () { /* tabla aún sin datos: se crea con el primer clic */ });
  }

  function renderList() {
    api("/api/posts").then(function (posts) {
      adminList.innerHTML = "";
      adminEmpty.hidden = posts.length > 0;
      posts.forEach(function (p) {
        var row = document.createElement("article");
        row.className = "post";

        var meta = document.createElement("div");
        meta.className = "meta";
        var date = document.createElement("div");
        date.className = "date";
        date.textContent = fmtFecha(p.fecha);
        var cat = document.createElement("div");
        cat.className = "cat";
        cat.textContent = p.categoria || "Sin categoría";
        meta.appendChild(date);
        meta.appendChild(cat);

        var body = document.createElement("div");
        var h = document.createElement("h3");
        h.textContent = p.titulo;
        var sum = document.createElement("p");
        sum.textContent = p.resumen;
        body.appendChild(h);
        body.appendChild(sum);

        var del = document.createElement("button");
        del.className = "btn btn-outline btn-del";
        del.type = "button";
        del.textContent = "Eliminar";
        del.addEventListener("click", function () {
          if (!window.confirm('¿Eliminar la entrada "' + p.titulo + '"? Esta acción no se puede deshacer.')) return;
          api("/api/posts/" + encodeURIComponent(p.id), { method: "DELETE" })
            .then(renderList)
            .catch(function (e) { window.alert(e.message); });
        });

        row.appendChild(meta);
        row.appendChild(body);
        row.appendChild(del);
        adminList.appendChild(row);
      });
    });
  }

  /* mostrar / ocultar contraseña */
  var togglePwd = document.getElementById("togglePwd");
  var pwdInput = document.getElementById("lp");
  if (togglePwd && pwdInput) {
    togglePwd.addEventListener("click", function () {
      var visible = pwdInput.type === "text";
      pwdInput.type = visible ? "password" : "text";
      togglePwd.classList.toggle("closed", !visible);
      togglePwd.setAttribute("aria-pressed", visible ? "false" : "true");
      togglePwd.setAttribute("aria-label", visible ? "Mostrar contraseña" : "Ocultar contraseña");
      pwdInput.focus();
    });
  }

  var loginAttempts = 0;
  loginForm.addEventListener("submit", function (e) {
    e.preventDefault();
    note(loginNote, "Verificando credenciales…");
    var data = new FormData(loginForm);
    api("/api/login", {
      method: "POST",
      body: JSON.stringify({ usuario: data.get("usuario"), password: data.get("password") })
    })
      .then(function () { loginAttempts = 0; loginForm.reset(); show(true); })
      .catch(function (err) {
        loginAttempts++;
        note(loginNote, err.message + (loginAttempts > 1 ? " (intento " + loginAttempts + ")" : ""));
      });
  });

  postForm.addEventListener("submit", function (e) {
    e.preventDefault();
    var data = new FormData(postForm);
    api("/api/posts", {
      method: "POST",
      body: JSON.stringify({
        titulo: data.get("titulo"),
        categoria: data.get("categoria"),
        resumen: data.get("resumen"),
        contenido: data.get("contenido")
      })
    })
      .then(function () {
        postForm.reset();
        note(postNote, "Entrada publicada correctamente.");
        renderList();
      })
      .catch(function (err) { note(postNote, err.message); });
  });

  btnLogout.addEventListener("click", function () {
    api("/api/logout", { method: "POST" }).then(function () { show(false); });
  });

  api("/api/session")
    .then(function (s) { show(!!s.admin); })
    .catch(function () { show(false); });
})();
