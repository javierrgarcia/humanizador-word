/* global Office, Word, HumanRules */
(function () {
  var inWord = false;
  var lastScope = "body";
  var COLORS = { 3: "#FFB3B3", 2: "#FFE08A", 1: "#E3E3E3" };

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  };
  function status(t) { $("status").textContent = t || ""; }

  function init() {
    if (inWord) {
      $("btnDoc").onclick = function () { run("body"); };
      $("btnSel").onclick = function () { run("selection"); };
      $("btnClear").onclick = clearHighlight;
    } else {
      $("wordControls").style.display = "none";
      document.querySelector("footer").style.display = "none";
      $("pasteControls").style.display = "block";
      $("btnPaste").onclick = function () {
        var res = filter(HumanRules.analyzeAll($("pasteBox").value.split(/\r?\n/)), $("optWeakPaste").checked);
        render(res);
      };
    }
  }

  if (window.Office && Office.onReady) {
    Office.onReady(function (info) {
      inWord = !!(info && info.host === Office.HostType.Word);
      init();
    });
  } else {
    init();
  }

  function filter(res, includeWeak) {
    if (!includeWeak) {
      res.findings = res.findings.filter(function (f) { return f.sev > 1; });
    }
    return res;
  }

  async function getParas(ctx, scope) {
    var paras = scope === "selection"
      ? ctx.document.getSelection().paragraphs
      : ctx.document.body.paragraphs;
    paras.load("items/text");
    await ctx.sync();
    return paras;
  }

  async function run(scope) {
    lastScope = scope;
    status("Analizando…");
    setBusy(true);
    try {
      await Word.run(async function (ctx) {
        var paras = await getParas(ctx, scope);
        var texts = paras.items.map(function (p) { return p.text; });
        var res = filter(HumanRules.analyzeAll(texts), $("optWeak").checked);

        if ($("optHighlight").checked || $("optComments").checked) {
          var hits = res.findings.map(function (f) {
            var r = paras.items[f.para].search(f.text, { matchCase: true });
            r.load("items");
            return r;
          });
          await ctx.sync();
          res.findings.forEach(function (f, i) {
            var range = hits[i].items[f.occ] || hits[i].items[0];
            if (!range) return;
            if ($("optHighlight").checked) range.font.highlightColor = COLORS[f.sev];
            if ($("optComments").checked) range.insertComment(f.name + ": " + f.fix);
          });
          await ctx.sync();
        }
        render(res);
      });
    } catch (e) {
      status("Error: " + (e && e.message ? e.message : e));
    } finally {
      setBusy(false);
    }
  }

  function setBusy(b) {
    ["btnDoc", "btnSel", "btnClear"].forEach(function (id) { if ($(id)) $(id).disabled = b; });
  }

  async function clearHighlight() {
    setBusy(true);
    try {
      await Word.run(async function (ctx) {
        ctx.document.body.font.highlightColor = null;
        await ctx.sync();
      });
      status("Resaltado quitado.");
    } catch (e) {
      status("Error: " + (e && e.message ? e.message : e));
    } finally {
      setBusy(false);
    }
  }

  async function goTo(f) {
    if (!inWord) return;
    try {
      await Word.run(async function (ctx) {
        var paras = await getParas(ctx, lastScope);
        var p = paras.items[f.para];
        if (!p) return;
        var r = p.search(f.text, { matchCase: true });
        r.load("items");
        await ctx.sync();
        var range = r.items[f.occ] || r.items[0];
        if (range) { range.select(); await ctx.sync(); }
        else status("No encontré ese pasaje; vuelve a revisar el documento.");
      });
    } catch (e) {
      status("Error: " + (e && e.message ? e.message : e));
    }
  }

  function render(res) {
    var c = res.counts;
    var hasWeak = res.findings.some(function (f) { return f.sev === 1; });
    $("summary").style.display = "block";
    $("summary").innerHTML =
      '<div class="lvl">' + esc(res.level) + "</div>" +
      '<div class="small">' + res.words + " palabras · " + res.density + " por cada 100 (referencia aproximada)</div>" +
      '<div class="chips"><span class="chip s3">' + c[3] + " fuertes</span>" +
      '<span class="chip s2">' + c[2] + " probables</span>" +
      (hasWeak ? '<span class="chip s1">' + c[1] + " débiles</span>" : "") + "</div>";

    var list = $("list");
    list.innerHTML = "";
    if (!res.findings.length) {
      status("Sin hallazgos con las reglas actuales.");
      return;
    }
    status(res.findings.length + " hallazgos. Pulsa uno para ir a ese pasaje.");
    res.findings.forEach(function (f) {
      var li = document.createElement("li");
      li.className = "f s" + f.sev;
      li.innerHTML =
        '<div class="name">' + esc(f.name) + "</div>" +
        '<div class="snip">' + esc(f.text) + "</div>" +
        '<div class="fix">' + esc(f.msg) + " " + esc(f.fix) + "</div>";
      li.onclick = function () { goTo(f); };
      list.appendChild(li);
    });
  }
})();
