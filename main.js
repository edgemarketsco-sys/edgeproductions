(function () {
  var C = window.SITE || {}, P = C.prices || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var K = function (n) { return "K" + Number(n).toLocaleString("en-US"); };
  var el = function (tag, attrs) { var e = document.createElement(tag); for (var k in attrs) e.setAttribute(k, attrs[k]); return e; };

  // prices: config.js is the single source
  $$("[data-price]").forEach(function (n) { var v = P[n.dataset.price]; if (v != null) n.textContent = K(v); });

  // menu
  var menu = $(".menu"), nav = $("nav");
  menu.addEventListener("click", function () { menu.setAttribute("aria-expanded", nav.classList.toggle("open")); });

  if (C.logo) { var b = $(".brand"); b.textContent = ""; b.appendChild(el("img", { src: C.logo, alt: "Edge Productions" })); }

  function toast(msg) {
    var old = $(".toast"); if (old) old.remove();
    var t = el("div", { "class": "toast", role: "status" }); t.textContent = msg; document.body.appendChild(t);
    setTimeout(function () { t.remove(); }, 6000);
  }
  var digits = String(C.whatsapp || "").replace(/\D/g, "");
  function waLink(text) { return "https://wa.me/" + digits + "?text=" + encodeURIComponent(text); }
  $$("[data-wa]").forEach(function (a) {
    if (digits) { a.href = waLink("Hello Edge Productions, I would like to ask about wedding coverage."); a.target = "_blank"; a.rel = "noopener"; }
    else a.addEventListener("click", function (e) { e.preventDefault(); toast("The WhatsApp number has not been added yet. Set it in config.js."); });
  });
  $$("[data-contact]").forEach(function (n) {
    var k = n.dataset.contact, v = k === "whatsapp" ? (digits && "+" + digits) : C[k];
    if (!v) return;
    n.textContent = "";
    var a = el("a", { href: k === "phone" ? "tel:" + v.replace(/\s/g, "") : k === "email" ? "mailto:" + v : waLink("Hello Edge Productions") });
    a.textContent = v; n.appendChild(a);
  });
  $$("[data-social]").forEach(function (a) {
    var v = C[a.dataset.social];
    if (v) { a.href = v; a.target = "_blank"; a.rel = "noopener"; }
    else a.addEventListener("click", function (e) { e.preventDefault(); toast("This social media link has not been added yet. Set it in config.js."); });
  });

  // single photos
  $$("[data-photo]").forEach(function (f) {
    var src = (C.photos || {})[f.dataset.photo];
    if (!src) return;
    f.textContent = ""; f.appendChild(el("img", { src: src, alt: f.getAttribute("aria-label") || "Edge Productions photograph", loading: "lazy" }));
  });
  var hero = $(".hero .media");
  if (hero && C.hero) {
    var saver = navigator.connection && navigator.connection.saveData;
    var still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (C.hero.video && !saver && !still) {
      var v = el("video", { src: C.hero.video, poster: C.hero.photo || "", muted: "", loop: "", autoplay: "", playsinline: "" }); v.muted = true; hero.appendChild(v);
    } else if (C.hero.photo) hero.appendChild(el("img", { src: C.hero.photo, alt: "" }));
    if (C.hero.photo || C.hero.video) { hero.parentNode.classList.add("has-media"); var note = $(".note"); if (note) note.remove(); }
  }

  // galleries and video tiles
  $$("[data-gallery]").forEach(function (g) {
    var list = (C.gallery || {})[g.dataset.gallery] || [];
    if (!list.length) return;
    var label = g.dataset.label; g.textContent = "";
    list.forEach(function (src, i) {
      var b = el("button", { type: "button", "class": "frame", "data-zoom": "", "aria-label": "Enlarge " + label + " photo " + (i + 1) });
      b.appendChild(el("img", { src: src, alt: label + " by Edge Productions", loading: "lazy" })); g.appendChild(b);
    });
  });
  $$("[data-videos]").forEach(function (g) {
    var list = (C.videos || {})[g.dataset.videos] || [];
    if (!list.length) return;
    g.textContent = "";
    list.forEach(function (item) {
      var b = el("button", { type: "button", "class": "frame wide video", "data-zoom": "", "data-video": item.src, "aria-label": "Play " + item.title });
      if (item.poster) b.appendChild(el("img", { src: item.poster, alt: "", loading: "lazy" }));
      else { var s = el("span", { "class": "ph" }); s.textContent = item.title; b.appendChild(s); }
      b.appendChild(el("span", { "class": "play" })); g.appendChild(b);
    });
  });

  // lightbox
  var box, stage, set = [], at = 0;
  function show(i) {
    at = (i + set.length) % set.length; stage.textContent = "";
    var t = set[at];
    if (t.dataset.video) stage.appendChild(el("video", { src: t.dataset.video, controls: "", autoplay: "", playsinline: "" }));
    else if ($("img", t)) { var im = $("img", t).cloneNode(); im.removeAttribute("loading"); stage.appendChild(im); }
    else { var c = t.cloneNode(true); c.disabled = true; stage.appendChild(c); }
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-zoom]"); if (!t || t.disabled) return;
    if (!box) {
      box = el("dialog", { "aria-label": "Gallery viewer" });
      box.innerHTML = '<div class="stage"></div><div class="ctl"><button class="btn ghost small" data-go="-1">Previous</button><button class="btn small" data-go="0">Close</button><button class="btn ghost small" data-go="1">Next</button></div>';
      document.body.appendChild(box); stage = $(".stage", box);
      box.addEventListener("click", function (ev) {
        var g = ev.target.dataset.go;
        if (g === "0" || ev.target === box) box.close(); else if (g) show(at + Number(g));
      });
      box.addEventListener("keydown", function (ev) { if (ev.key === "ArrowLeft") show(at - 1); if (ev.key === "ArrowRight") show(at + 1); });
      box.addEventListener("close", function () { stage.textContent = ""; });
    }
    set = $$("[data-zoom]", t.parentNode); box.showModal(); show(set.indexOf(t));
  });

  // quotation and enquiry
  var form = $("#enquiry"); if (!form) return;
  var pkg = form.elements["package"];
  function quote() {
    var lines = [], total = 0;
    function add(name, key) { var v = key ? P[key] : 0; total += v; lines.push([name, v]); }
    var o = pkg.options[pkg.selectedIndex];
    if (pkg.value) add(o.dataset.name, pkg.value);
    var d = form.querySelector("[name=delivery]:checked"); add(d.dataset.name, d.dataset.key);
    $$("[name=addon]:checked", form).forEach(function (c) { add(c.dataset.name, c.value); });
    return { lines: lines, total: total };
  }
  function render() {
    var q = quote(), box = $("#lines"); box.textContent = "";
    q.lines.forEach(function (l) {
      var r = el("div", { "class": "line" }), a = el("span", {}), b = el("span", {});
      a.textContent = l[0]; b.textContent = l[1] ? K(l[1]) : "Free"; r.appendChild(a); r.appendChild(b); box.appendChild(r);
    });
    $("#total").textContent = pkg.value ? K(q.total) : "Choose a package";
    $$("option[value]", pkg).forEach(function (o) { if (o.value) o.textContent = o.dataset.name + " (" + K(P[o.value]) + ")"; });
  }
  var wanted = new URLSearchParams(location.search).get("package") || location.hash.replace("#quote-", "");
  if (/^p[1-6]$/.test(wanted)) pkg.value = wanted;
  form.addEventListener("change", render);
  $$("[data-choose]").forEach(function (a) {
    a.addEventListener("click", function (e) { e.preventDefault(); pkg.value = a.dataset.choose; render(); form.scrollIntoView(); });
  });
  render();

  var date = form.elements.date, now = new Date();
  var today = new Date(now - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  date.min = today;

  function check() {
    var bad = null;
    [["name", function (v) { return v.length > 1; }, "Enter your full name."],
     ["phone", function (v) { return /^\+?[\d\s()-]{9,18}$/.test(v) && v.replace(/\D/g, "").length >= 9; }, "Enter a phone number with at least 9 digits."],
     ["email", function (v) { return !v || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }, "Check the email address, or leave it empty."],
     ["date", function (v) { return v && v >= today; }, "Choose your wedding date (today or later)."],
     ["venue", function (v) { return v.length > 1; }, "Enter the venue or location."],
     ["package", function (v) { return !!v; }, "Select a package."]
    ].forEach(function (rule) {
      var f = form.elements[rule[0]], ok = rule[1](f.value.trim()), msg = $("#e-" + rule[0]);
      f.setAttribute("aria-invalid", !ok); msg.textContent = ok ? "" : rule[2];
      if (!ok && !bad) bad = f;
    });
    if (bad) bad.focus();
    return !bad;
  }
  function summary() {
    var f = form.elements, q = quote();
    var out = ["Booking enquiry for Edge Productions", "Name: " + f.name.value.trim(), "Phone: " + f.phone.value.trim()];
    if (f.email.value.trim()) out.push("Email: " + f.email.value.trim());
    out.push("Wedding date: " + f.date.value, "Venue: " + f.venue.value.trim(), "");
    q.lines.forEach(function (l) { out.push(l[0] + ": " + (l[1] ? K(l[1]) : "Free")); });
    out.push("Estimated total: " + K(q.total) + " (subject to confirmation)");
    if (f.notes.value.trim()) out.push("", "Notes: " + f.notes.value.trim());
    return out.join("\n");
  }
  function finish(sent) {
    var done = $("#done"), text = summary();
    $("#done-title").textContent = sent ? "Thank you. Your enquiry has been sent." : "One more step: send your enquiry";
    $("#done-text").textContent = sent
      ? "Edge Productions will contact you to discuss your enquiry. Your date is not reserved until the 50% deposit has been received and verified."
      : (digits ? "Tap the button below and press send in WhatsApp. Edge Productions will then contact you to discuss your enquiry."
                : "Online sending is not set up yet, so this enquiry has NOT been sent. Copy the details below and send them to Edge Productions.")
        + " Your date is not reserved until the 50% deposit has been received and verified.";
    $("#summary").value = text;
    var wa = $("#done-wa"); wa.hidden = !digits;
    if (digits) { wa.href = waLink(text); wa.textContent = sent ? "Continue on WhatsApp" : "Send on WhatsApp"; }
    form.hidden = true; done.hidden = false; done.focus(); done.scrollIntoView();
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (form.elements.company.value || !check()) return;
    if (!C.formEndpoint) return finish(false);
    var btn = $("[type=submit]", form); btn.disabled = true;
    var data = new FormData(form); data.delete("company"); data.append("summary", summary());
    fetch(C.formEndpoint, { method: "POST", body: data, headers: { Accept: "application/json" } })
      .then(function (r) { if (!r.ok) throw 0; finish(true); })
      .catch(function () { finish(false); })
      .then(function () { btn.disabled = false; });
  });
  $("#edit").addEventListener("click", function () { $("#done").hidden = true; form.hidden = false; form.scrollIntoView(); });
  $("#copy").addEventListener("click", function () {
    var t = $("#summary");
    var fallback = function () { t.select(); toast("Text selected. Use your device's copy option."); };
    navigator.clipboard ? navigator.clipboard.writeText(t.value).then(function () { toast("Enquiry details copied."); }, fallback) : fallback();
  });
})();
