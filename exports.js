/* Hidden Sea Marine — export engine (filled checklist PDF + Finding Log Excel) */
(function (root) {
  "use strict";
  var A4W = 595.28, A4H = 841.89, ML = 54.7, MR = 90, TW = A4W - ML - MR;
  var TOP = 112, BOTTOM = A4H - 92;
  var NAVY = [31, 78, 120], PALE = [214, 228, 239], BODY = [26, 26, 26];
  var STAT_RGB = { Accept: [30, 122, 52], Condition: [176, 122, 0], Reject: [158, 19, 28], NA: [128, 128, 128] };
  var STAT_LBL = { Accept: "Accept", Condition: "Cond.", Reject: "Reject", NA: "N/A" };

  function key(letter, i) { return letter + "-" + (i + 1); }
  function boatOf(DATA, rec) { for (var i = 0; i < DATA.BOATS.length; i++) if (DATA.BOATS[i].id === rec.id) return DATA.BOATS[i]; return rec.boat; }

  function computeStats(DATA, rec) {
    var boat = boatOf(DATA, rec), secs = DATA.sectionsFor(boat);
    var c = { Accept: 0, Condition: 0, Reject: 0, NA: 0 }, total = 0, answered = 0;
    secs.forEach(function (s) {
      s.items.forEach(function (_, i) {
        total++;
        var a = rec.answers && rec.answers[key(s.letter, i)];
        if (a && a.s) { answered++; if (c[a.s] != null) c[a.s]++; }
      });
    });
    c.total = total; c.answered = answered; c.complete = answered === total && total > 0;
    c.disposition = (rec.header && rec.header.disposition) ||
      (c.Reject > 0 ? "Accept with condition" : (answered === 0 ? "Not started" : "Accept"));
    return c;
  }

  function drawChrome(doc, chrome) { if (chrome) { try { doc.addImage(chrome, "JPEG", 0, 0, A4W, A4H, "chrome", "FAST"); } catch (e) {} } }
  function ensureChrome(doc, chrome, drawn) {
    var p = doc.internal.getCurrentPageInfo().pageNumber;
    if (!drawn[p]) { drawChrome(doc, chrome); drawn[p] = true; }
  }
  function band(doc, y, text, chrome, drawn) {
    if (y + 22 > BOTTOM) { doc.addPage(); y = TOP; ensureChrome(doc, chrome, drawn); }
    doc.setFillColor(NAVY[0], NAVY[1], NAVY[2]); doc.rect(ML, y, TW, 17, "F");
    doc.setFont("helvetica", "bold").setFontSize(9.5).setTextColor(255, 255, 255);
    doc.text(text, ML + 6, y + 12);
    return y + 17;
  }

  // ---------------- filled PDF ----------------
  function filledPDF(records, chrome, libs) {
    var DATA = libs.DATA, JsPDF = libs.jsPDF, autoTable = libs.autoTable;
    var doc = new JsPDF({ unit: "pt", format: "a4", compress: true });
    var drawn = {}, first = true;
    var page = function () { ensureChrome(doc, chrome, drawn); };

    records.forEach(function (rec) {
      var boat = boatOf(DATA, rec), secs = DATA.sectionsFor(boat), h = rec.header || {}, st = computeStats(DATA, rec);
      if (!first) doc.addPage(); first = false;
      ensureChrome(doc, chrome, drawn);

      doc.setFont("helvetica", "bold").setFontSize(15).setTextColor(NAVY[0], NAVY[1], NAVY[2]);
      doc.text("VESSEL " + boat.id + "  \u2014  " + boat.loc + "  \u2014  " + boat.size, A4W / 2, 116, { align: "center" });
      doc.setFont("helvetica", "normal").setFontSize(9.5).setTextColor(BODY[0], BODY[1], BODY[2]);
      doc.text("Category " + boat.cat + "  \u00b7  " + boat.eng + "  \u00b7  Condition: " + boat.cond, A4W / 2, 131, { align: "center" });

      var idRows = [
        ["Boat Name", h.name || ""], ["Registration No.", h.regNo || ""], ["Vessel ID", boat.id],
        ["Category / Size", "Cat. " + boat.cat + " \u2014 " + boat.size], ["Engine", boat.eng], ["Condition", boat.cond],
        ["City", boat.loc], ["Jetty / Marina", h.jetty || ""], ["Latitude", h.lat || ""], ["Longitude", h.lng || ""],
        ["Inspection Date", h.date || ""], ["Inspector (HSM)", h.inspector || ""], ["MEMR / Owner Witness", h.witness || ""]
      ];
      autoTable(doc, {
        startY: 144, margin: { left: ML, right: MR, top: TOP }, body: idRows,
        styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.2, lineColor: [89, 89, 89], lineWidth: 0.5, textColor: BODY },
        columnStyles: { 0: { cellWidth: 150, fillColor: PALE, fontStyle: "bold", textColor: NAVY }, 1: { cellWidth: TW - 150 } },
        willDrawPage: page
      });
      var y = doc.lastAutoTable.finalY + 10;

      y = band(doc, y, "Inspection Summary", chrome, drawn);
      autoTable(doc, {
        startY: y, margin: { left: ML, right: MR, top: TOP },
        head: [["Accept", "Accept w/ cond.", "Reject", "N/A", "Items", "Overall disposition"]],
        body: [[String(st.Accept), String(st.Condition), String(st.Reject), String(st.NA), st.answered + " / " + st.total, st.disposition]],
        styles: { font: "helvetica", fontSize: 8.5, cellPadding: 2.5, lineColor: [89, 89, 89], lineWidth: 0.5, halign: "center", textColor: BODY },
        headStyles: { fillColor: PALE, textColor: BODY, fontStyle: "bold", lineColor: [89, 89, 89], lineWidth: 0.5 },
        columnStyles: { 0: { cellWidth: 60 }, 1: { cellWidth: 95 }, 2: { cellWidth: 60 }, 3: { cellWidth: 50 }, 4: { cellWidth: 70 }, 5: { cellWidth: TW - 335, halign: "left" } },
        willDrawPage: page
      });
      y = doc.lastAutoTable.finalY + 8;

      secs.forEach(function (s) {
        if (y + 46 > BOTTOM) { doc.addPage(); y = TOP; ensureChrome(doc, chrome, drawn); }
        y = band(doc, y, s.letter + ".  " + s.title, chrome, drawn);
        var statusKeys = [];
        var rows = s.items.map(function (text, i) {
          var a = rec.answers && rec.answers[key(s.letter, i)]; var sk = a && a.s ? a.s : "";
          statusKeys.push(sk);
          return [String(i + 1), text, sk ? STAT_LBL[sk] : "", (a && a.c) ? a.c : ""];
        });
        autoTable(doc, {
          startY: y, margin: { left: ML, right: MR, top: TOP },
          head: [["#", "Inspection Item", "Status", "Remarks / Notes"]], body: rows,
          styles: { font: "helvetica", fontSize: 8, cellPadding: 2.3, lineColor: [89, 89, 89], lineWidth: 0.5, textColor: BODY, valign: "middle" },
          headStyles: { fillColor: PALE, textColor: BODY, fontStyle: "bold", lineColor: [89, 89, 89], lineWidth: 0.5 },
          columnStyles: { 0: { cellWidth: 22, halign: "center" }, 1: { cellWidth: 240 }, 2: { cellWidth: 76, halign: "center", fontStyle: "bold" }, 3: { cellWidth: TW - 338 } },
          didParseCell: function (d) {
            if (d.section === "body" && d.column.index === 2) { var sk = statusKeys[d.row.index]; if (sk && STAT_RGB[sk]) d.cell.styles.textColor = STAT_RGB[sk]; }
          },
          willDrawPage: page
        });
        y = doc.lastAutoTable.finalY + 8;
      });

      if (y + 96 > BOTTOM) { doc.addPage(); y = TOP; ensureChrome(doc, chrome, drawn); }
      y = band(doc, y, "Disposition & Sign-Off", chrome, drawn);
      doc.setFont("helvetica", "normal").setFontSize(9).setTextColor(BODY[0], BODY[1], BODY[2]);
      doc.text("Disposition:   [ " + (st.disposition === "Accept" ? "X" : " ") + " ] Accept     [ " +
        (st.disposition === "Accept with condition" ? "X" : " ") + " ] Accept with condition     [ " +
        (st.disposition === "Reject" ? "X" : " ") + " ] Reject", ML + 2, y + 12);
      autoTable(doc, {
        startY: y + 20, margin: { left: ML, right: MR, top: TOP },
        head: [["Role", "Name", "Signature", "Date"]],
        body: [["HSM Surveyor", h.inspector || "", "", h.date || ""], ["HSM Project Manager", "", "", ""], ["MEMR / Owner Witness", h.witness || "", "", h.date || ""]],
        styles: { font: "helvetica", fontSize: 8.5, cellPadding: 3, lineColor: [89, 89, 89], lineWidth: 0.5, textColor: BODY },
        headStyles: { fillColor: PALE, textColor: BODY, fontStyle: "bold", lineColor: [89, 89, 89], lineWidth: 0.5 },
        columnStyles: { 0: { cellWidth: 150 }, 1: { cellWidth: 150 }, 2: { cellWidth: 90 }, 3: { cellWidth: TW - 390 } },
        willDrawPage: page
      });
    });
    return doc;
  }

  // ---------------- Finding Log workbook ----------------
  function recFor(records, id) { for (var i = 0; i < records.length; i++) if (records[i].id === id) return records[i]; return null; }
  function findingWorkbook(records, libs) {
    var DATA = libs.DATA, XLSX = libs.XLSX, wb = XLSX.utils.book_new();
    var logHead = ["Finding ID", "Boat ID", "Boat Name", "Location", "Category", "Item Ref", "Inspection Item", "Status", "Finding / Comment", "Action / Owner", "Target Date", "Tracking", "Date Logged", "Inspector"];
    var logRows = [logHead], n = 0;
    records.forEach(function (rec) {
      var boat = boatOf(DATA, rec), secs = DATA.sectionsFor(boat), h = rec.header || {};
      secs.forEach(function (s) {
        s.items.forEach(function (text, i) {
          var a = rec.answers && rec.answers[key(s.letter, i)];
          if (a && (a.s === "Reject" || a.s === "Condition")) {
            n++; logRows.push(["F-" + ("000" + n).slice(-3), boat.id, h.name || "", boat.loc, s.title, key(s.letter, i), text, a.s, a.c || "", "", "", "Open", h.date || "", h.inspector || ""]);
          }
        });
      });
    });
    var ws = XLSX.utils.aoa_to_sheet(logRows);
    ws["!cols"] = [{ wch: 10 }, { wch: 7 }, { wch: 20 }, { wch: 14 }, { wch: 24 }, { wch: 8 }, { wch: 36 }, { wch: 11 }, { wch: 34 }, { wch: 16 }, { wch: 12 }, { wch: 9 }, { wch: 12 }, { wch: 14 }];
    XLSX.utils.book_append_sheet(wb, ws, "Finding Log");
    var logLast = logRows.length;

    var fHead = ["Boat ID", "Boat Name", "Type", "Location", "Inspection Status", "Accept", "Condition", "Reject", "NA", "Items"];
    var fRows = [fHead];
    DATA.BOATS.forEach(function (boat) {
      var rec = recFor(records, boat.id);
      if (rec) {
        var st = computeStats(DATA, rec);
        var status = st.answered === 0 ? "Not started" : (st.complete ? "Complete" : "In progress");
        fRows.push([boat.id, (rec.header && rec.header.name) || "", boat.size, boat.loc, status, st.Accept, st.Condition, st.Reject, st.NA, st.answered]);
      } else fRows.push([boat.id, "", boat.size, boat.loc, "Not started", "", "", "", "", ""]);
    });
    var fws = XLSX.utils.aoa_to_sheet(fRows);
    var ftot = fRows.length + 1;
    XLSX.utils.sheet_add_aoa(fws, [["FLEET TOTAL", "", "", "", "",
      { t: "n", f: "SUM(F2:F" + fRows.length + ")" }, { t: "n", f: "SUM(G2:G" + fRows.length + ")" },
      { t: "n", f: "SUM(H2:H" + fRows.length + ")" }, { t: "n", f: "SUM(I2:I" + fRows.length + ")" },
      { t: "n", f: "SUM(J2:J" + fRows.length + ")" }]], { origin: "A" + ftot });
    fws["!cols"] = [{ wch: 8 }, { wch: 20 }, { wch: 7 }, { wch: 15 }, { wch: 14 }, { wch: 8 }, { wch: 9 }, { wch: 8 }, { wch: 6 }, { wch: 7 }];
    XLSX.utils.book_append_sheet(wb, fws, "Fleet Status");

    var L = "'Finding Log'!", F = "'Fleet Status'!", lastBoat = fRows.length, span = logLast + 500;
    var sm = [
      ["HIDDEN SEA MARINE CO. \u2014 Vessel Handover Inspection \u2014 Live Statistics", ""], ["", ""],
      ["FLEET COMPLETION", ""],
      ["Total vessels", { t: "n", f: "COUNTA(" + F + "A2:A" + lastBoat + ")" }],
      ["Completed", { t: "n", f: "COUNTIF(" + F + "E2:E" + lastBoat + ",\"Complete\")" }],
      ["In progress", { t: "n", f: "COUNTIF(" + F + "E2:E" + lastBoat + ",\"In progress\")" }],
      ["Not started / remaining", { t: "n", f: "COUNTIF(" + F + "E2:E" + lastBoat + ",\"Not started\")" }],
      ["% complete", { t: "n", f: "B5/B4" }], ["", ""],
      ["INSPECTION ITEM STATISTICS", ""],
      ["Accept", { t: "n", f: F + "F" + ftot }], ["Accept with condition", { t: "n", f: F + "G" + ftot }],
      ["Reject", { t: "n", f: F + "H" + ftot }], ["Not Applicable (NA)", { t: "n", f: F + "I" + ftot }],
      ["Total items inspected", { t: "n", f: F + "J" + ftot }], ["", ""],
      ["FINDING TRACKING", ""],
      ["Total findings logged", { t: "n", f: "COUNTA(" + L + "A2:A" + span + ")" }],
      ["Rejects", { t: "n", f: "COUNTIF(" + L + "H2:H" + span + ",\"Reject\")" }],
      ["Conditions", { t: "n", f: "COUNTIF(" + L + "H2:H" + span + ",\"Condition\")" }],
      ["Open", { t: "n", f: "COUNTIF(" + L + "L2:L" + span + ",\"Open\")" }]
    ];
    var sws = XLSX.utils.aoa_to_sheet(sm); sws["!cols"] = [{ wch: 30 }, { wch: 16 }];
    XLSX.utils.book_append_sheet(wb, sws, "Summary");
    wb.SheetNames = ["Summary", "Finding Log", "Fleet Status"];
    return wb;
  }

  var API = { computeStats: computeStats, filledPDF: filledPDF, findingWorkbook: findingWorkbook };
  if (typeof module !== "undefined" && module.exports) module.exports = API;
  if (root) root.HSM_EXPORT = API;
})(typeof window !== "undefined" ? window : null);
