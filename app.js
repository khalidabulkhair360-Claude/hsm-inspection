/* Hidden Sea Marine — Vessel Handover Inspection app controller */
(function () {
  "use strict";
  var DATA = window.HSM_DATA, EXP = window.HSM_EXPORT;
  var KEY = "hsm_inspections_v1";
  var app = document.getElementById("app");
  var store = load();
  var chromeCache = null;

  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); }
    catch (e) { alert("Device storage is full or unavailable. Please export your data now to avoid losing it."); }
  }
  function rec(id) { if (!store[id]) store[id] = { id: id, header: {}, answers: {} }; return store[id]; }
  function boat(id) { return DATA.BOATS.filter(function (b) { return b.id === id; })[0]; }
  function esc(s) { return (s == null ? "" : String(s)).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

  function libs() {
    return { jsPDF: window.jspdf.jsPDF, autoTable: function (doc, o) { return doc.autoTable(o); }, XLSX: window.XLSX, DATA: DATA };
  }
  function getChrome(cb) {
    if (chromeCache) return cb(chromeCache);
    fetch("assets/chrome_bg.jpg").then(function (r) { return r.blob(); }).then(function (b) {
      var fr = new FileReader(); fr.onload = function () { chromeCache = fr.result; cb(chromeCache); }; fr.readAsDataURL(b);
    }).catch(function () { cb(null); });
  }
  function startedRecords() { return Object.keys(store).map(function (k) { return store[k]; }).filter(function (r) { return EXP.computeStats(DATA, r).answered > 0; }); }

  /* ----------------- DASHBOARD ----------------- */
  function dashboard() {
    var fleet = { complete: 0, prog: 0, none: 0, A: 0, C: 0, R: 0, NA: 0 };
    DATA.BOATS.forEach(function (b) {
      if (!store[b.id]) { fleet.none++; return; }
      var s = EXP.computeStats(DATA, store[b.id]);
      if (s.answered === 0) fleet.none++; else if (s.complete) fleet.complete++; else fleet.prog++;
      fleet.A += s.Accept; fleet.C += s.Condition; fleet.R += s.Reject; fleet.NA += s.NA;
    });
    var cards = DATA.BOATS.map(function (b) {
      var s = store[b.id] ? EXP.computeStats(DATA, store[b.id]) : null;
      var status = !s || s.answered === 0 ? "none" : (s.complete ? "complete" : "prog");
      var pct = s ? Math.round(100 * s.answered / s.total) : 0;
      var label = status === "complete" ? "Complete" : status === "prog" ? pct + "%" : "Not started";
      return '<button class="card ' + status + '" data-action="open" data-id="' + b.id + '">' +
        '<div class="card-top"><span class="vid">' + b.id + '</span><span class="badge ' + status + '">' + label + '</span></div>' +
        '<div class="cloc">' + esc(b.loc) + '</div>' +
        '<div class="cmeta">' + esc(b.size) + ' &middot; ' + esc(b.coast) + '</div>' +
        '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
        (s && s.answered ? '<div class="cmini"><b style="color:#1E7A34">' + s.Accept + '</b> &middot; <b style="color:#B07A00">' + s.Condition + '</b> &middot; <b style="color:#9E131C">' + s.Reject + '</b> &middot; <b style="color:#808080">' + s.NA + '</b></div>' : '<div class="cmini muted">Tap to inspect</div>') +
        '</button>';
    }).join("");

    app.innerHTML =
      '<header class="top"><div class="brand">HIDDEN SEA <span>MARINE</span></div><div class="sub">Vessel Handover &amp; Acceptance Inspection</div></header>' +
      '<section class="stats">' +
        statBox("Vessels complete", fleet.complete + " / 16", "#1F4E78") +
        statBox("In progress", fleet.prog, "#B07A00") +
        statBox("Remaining", fleet.none, "#808080") +
      '</section>' +
      '<section class="stats four">' +
        statBox("Accept", fleet.A, "#1E7A34") + statBox("Condition", fleet.C, "#B07A00") +
        statBox("Reject", fleet.R, "#9E131C") + statBox("N/A", fleet.NA, "#808080") +
      '</section>' +
      '<div class="exports"><button class="btn ghost" data-action="export-xlsx">\u2193 Finding Log (Excel)</button>' +
      '<button class="btn ghost" data-action="export-pdf-all">\u2193 All Checklists (PDF)</button></div>' +
      '<section class="grid">' + cards + '</section>' +
      '<footer class="foot">Data is saved on this device. Export regularly to keep a permanent copy.</footer>';
    window.scrollTo(0, 0);
  }
  function statBox(label, val, color) { return '<div class="sbox"><div class="sval" style="color:' + color + '">' + val + '</div><div class="slab">' + label + '</div></div>'; }

  /* ----------------- INSPECTION ----------------- */
  function inspection(id) {
    _curId = id;
    var b = boat(id), r = rec(id), h = r.header, secs = DATA.sectionsFor(b);
    var hf = function (name, label, ph) { return '<label class="fld"><span>' + label + '</span><input data-field="header" data-name="' + name + '" value="' + esc(h[name]) + '" placeholder="' + (ph || "") + '"></label>'; };
    var sectionsHtml = secs.map(function (s) {
      var items = s.items.map(function (text, i) {
        var k = s.letter + "-" + (i + 1), a = r.answers[k] || {};
        var btns = DATA.STATUSES.map(function (st) {
          var on = a.s === st.key ? " on" : "";
          return '<button class="sbtn ' + st.key + on + '" data-action="status" data-key="' + k + '" data-status="' + st.key + '">' + st.label + '</button>';
        }).join("");
        return '<div class="item" data-key="' + k + '"><div class="itxt"><span class="iref">' + k + '</span>' + esc(text) + '</div>' +
          '<div class="sbtns">' + btns + '</div>' +
          '<input class="cmt" data-field="comment" data-key="' + k + '" value="' + esc(a.c) + '" placeholder="Comment / note (optional)"></div>';
      }).join("");
      return '<details class="sec" open><summary><span>' + s.letter + ".  " + esc(s.title) + '</span></summary>' + items + '</details>';
    }).join("");

    app.innerHTML =
      '<header class="top insp"><button class="back" data-action="back">\u2039 Fleet</button>' +
      '<div class="ititle">VESSEL ' + b.id + ' &mdash; ' + esc(b.loc) + ' &mdash; ' + esc(b.size) + '</div>' +
      '<div class="isub">Cat. ' + b.cat + ' &middot; ' + esc(b.eng) + ' &middot; ' + esc(b.cond) + '</div></header>' +
      '<div class="countbar" id="countbar"></div>' +
      '<section class="hdr">' +
        hf("name", "Boat Name") + hf("regNo", "Registration No.") +
        '<label class="fld jetty"><span>Jetty / Marina</span><input data-field="header" data-name="jetty" value="' + esc(h.jetty) + '"></label>' +
        '<label class="fld"><span>Latitude</span><input data-field="header" data-name="lat" value="' + esc(h.lat) + '" placeholder="\u00b0 N"></label>' +
        '<label class="fld"><span>Longitude</span><input data-field="header" data-name="lng" value="' + esc(h.lng) + '" placeholder="\u00b0 E"></label>' +
        '<button class="btn gps" data-action="gps">\uD83D\uDCCD Use GPS</button>' +
        hf("date", "Inspection Date") + hf("inspector", "Inspector (HSM)") + hf("witness", "MEMR / Owner Witness") +
        '<label class="fld disp"><span>Overall Disposition</span><select data-field="header" data-name="disposition">' +
          ['', 'Accept', 'Accept with condition', 'Reject'].map(function (o) { return '<option' + (h.disposition === o ? ' selected' : '') + '>' + o + '</option>'; }).join("") +
        '</select></label>' +
      '</section>' +
      sectionsHtml +
      '<div class="exports"><button class="btn" data-action="export-pdf-one" data-id="' + b.id + '">\u2193 Export Filled Checklist (PDF)</button></div>';
    updateCounts(id);
    window.scrollTo(0, 0);
  }

  function updateCounts(id) {
    var cb = document.getElementById("countbar"); if (!cb) return;
    var s = EXP.computeStats(DATA, rec(id));
    cb.innerHTML =
      '<span style="color:#1E7A34">Accept ' + s.Accept + '</span>' +
      '<span style="color:#B07A00">Condition ' + s.Condition + '</span>' +
      '<span style="color:#9E131C">Reject ' + s.Reject + '</span>' +
      '<span style="color:#808080">N/A ' + s.NA + '</span>' +
      '<span class="prog">' + s.answered + ' / ' + s.total + (s.complete ? ' \u2713' : '') + '</span>';
  }

  /* ----------------- EVENTS ----------------- */
  app.addEventListener("click", function (e) {
    var t = e.target.closest("[data-action]"); if (!t) return;
    var act = t.getAttribute("data-action");
    if (act === "open") inspection(t.getAttribute("data-id"));
    else if (act === "back") { save(); dashboard(); }
    else if (act === "status") {
      var k = t.getAttribute("data-key"), v = t.getAttribute("data-status");
      var id = currentId(); var r = rec(id);
      if (!r.answers[k]) r.answers[k] = {};
      r.answers[k].s = (r.answers[k].s === v ? "" : v); // tap again to clear
      save();
      var item = t.closest(".item");
      item.querySelectorAll(".sbtn").forEach(function (btn) { btn.classList.toggle("on", btn.getAttribute("data-status") === r.answers[k].s); });
      updateCounts(id);
    }
    else if (act === "gps") doGPS();
    else if (act === "export-pdf-one") exportPDF([rec(t.getAttribute("data-id"))], "HSM_Checklist_" + t.getAttribute("data-id") + ".pdf");
    else if (act === "export-pdf-all") { var rs = startedRecords(); if (!rs.length) return alert("No inspections started yet."); exportPDF(rs, "HSM_Checklists_All.pdf"); }
    else if (act === "export-xlsx") { var w = startedRecords(); if (!w.length) return alert("No inspections started yet."); exportXLSX(w); }
  });
  app.addEventListener("input", function (e) {
    var t = e.target, f = t.getAttribute && t.getAttribute("data-field"); if (!f) return;
    var id = currentId(); var r = rec(id);
    if (f === "header") r.header[t.getAttribute("data-name")] = t.value;
    else if (f === "comment") { var k = t.getAttribute("data-key"); if (!r.answers[k]) r.answers[k] = {}; r.answers[k].c = t.value; }
    save();
  });
  app.addEventListener("change", function (e) {
    var t = e.target; if (t.getAttribute && t.getAttribute("data-name") === "disposition") { rec(currentId()).header.disposition = t.value; save(); }
  });

  var _curId = null;
  function currentId() { return _curId; }

  function doGPS() {
    if (!navigator.geolocation) return alert("Geolocation not available on this device.");
    var btn = document.querySelector('[data-action="gps"]'); if (btn) btn.textContent = "\u2026 locating";
    navigator.geolocation.getCurrentPosition(function (p) {
      var r = rec(currentId());
      r.header.lat = p.coords.latitude.toFixed(5) + "\u00b0 " + (p.coords.latitude >= 0 ? "N" : "S");
      r.header.lng = p.coords.longitude.toFixed(5) + "\u00b0 " + (p.coords.longitude >= 0 ? "E" : "W");
      save();
      var la = document.querySelector('[data-name="lat"]'), lo = document.querySelector('[data-name="lng"]');
      if (la) la.value = r.header.lat; if (lo) lo.value = r.header.lng;
      if (btn) btn.textContent = "\uD83D\uDCCD Use GPS";
    }, function () { if (btn) btn.textContent = "\uD83D\uDCCD Use GPS"; alert("Could not get location. Check permissions / signal."); }, { enableHighAccuracy: true, timeout: 10000 });
  }

  /* ----------------- EXPORTS ----------------- */
  function exportPDF(records, filename) {
    getChrome(function (chrome) {
      try { var doc = EXP.filledPDF(records, chrome, libs()); doc.save(filename); }
      catch (err) { alert("PDF export failed: " + err.message); }
    });
  }
  function exportXLSX(records) {
    try { var wb = EXP.findingWorkbook(records, libs()); window.XLSX.writeFile(wb, "HSM_Finding_Log.xlsx"); }
    catch (err) { alert("Excel export failed: " + err.message); }
  }

  /* ----------------- iOS install hint + SW ----------------- */
  function iosHint() {
    var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    var standalone = window.navigator.standalone === true || (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches);
    if (isIOS && !standalone && !localStorage.getItem("hsm_hint_dismissed")) {
      var d = document.createElement("div"); d.className = "iosbar";
      d.innerHTML = 'Install: tap <b>Share</b> &#x2191; then <b>Add to Home Screen</b>. <button id="hintx">\u00d7</button>';
      document.body.appendChild(d);
      document.getElementById("hintx").onclick = function () { localStorage.setItem("hsm_hint_dismissed", "1"); d.remove(); };
    }
  }
  if ("serviceWorker" in navigator) { window.addEventListener("load", function () { navigator.serviceWorker.register("sw.js").catch(function () {}); }); }

  dashboard();
  iosHint();
})();
