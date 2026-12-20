/*
 * PDF aus der App am Handy anzeigen.
 * In der eingebetteten App gibt es am Handy kein Druckfenster. Sie schickt das fertige PDF deshalb an diese Seite,
 * hier geht das normale Teilen-Fenster des Handys (Drucken, In Dateien sichern, Verschicken).
 * Das PDF bleibt auf dem Gerät, es wird nirgends hochgeladen.
 */
(function () {
  var ERLAUBT = /^https:\/\/[\w.-]+\.googleusercontent\.com$/; // nur die eingebettete Google-App
  window.addEventListener('message', function (e) {
    if (!ERLAUBT.test(e.origin) || !e.data || typeof e.data.g930pdf !== 'string' || !(e.data.daten instanceof ArrayBuffer)) return;
    var name = e.data.g930pdf.replace(/[\\/:*?"<>|]/g, '-').slice(0, 80) + '.pdf';
    e.source.postMessage('g930-pdf-da', e.origin); // angekommen, die App braucht keinen Ersatzweg
    zeigen(new File([e.data.daten], name, { type: 'application/pdf' }));
  });

  function zeigen(datei) {
    var alt = document.getElementById('pdfFenster');
    if (alt) alt.remove();
    var teilbar = false;
    try { teilbar = !!navigator.canShare && navigator.canShare({ files: [datei] }); } catch (e) { /* dann eben speichern */ }
    var apfel = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    var url = URL.createObjectURL(datei);
    var el = function (art, stil, text) { var x = document.createElement(art); x.style.cssText = stil; if (text) x.textContent = text; return x; };
    var knopf = 'display:block;box-sizing:border-box;width:100%;margin:10px 0 0;padding:14px 12px;border:0;border-radius:12px;font:700 17px system-ui,sans-serif;text-align:center;text-decoration:none;cursor:pointer;';
    var d = el('div', 'position:fixed;inset:0;z-index:10;background:rgba(10,10,12,.75);display:flex;align-items:center;justify-content:center;padding:20px');
    d.id = 'pdfFenster';
    var k = el('div', 'background:#1f2125;color:#f2efe6;border:1px solid #45484e;border-radius:16px;padding:20px 16px 16px;max-width:400px;width:100%;font:16px/1.45 system-ui,sans-serif');
    k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); k.setAttribute('aria-label', 'PDF');
    k.appendChild(el('div', 'font-weight:700;font-size:19px', 'Dein PDF ist fertig ✓'));
    k.appendChild(el('div', 'color:#b9b6ad;margin:2px 0 8px;overflow-wrap:anywhere', datei.name));
    var tipp = el('div', 'font-size:14px;color:#b9b6ad', teilbar && apfel ? 'Im nächsten Fenster „Drucken“ oder „In Dateien sichern“ wählen.'
      : teilbar ? '„Speichern“ legt es in deine Downloads. Von dort kannst du es öffnen und drucken.' : 'Nach dem Speichern liegt es in deinen Downloads. Von dort kannst du es öffnen und drucken.');
    k.appendChild(tipp);
    var speichern = el('a', knopf + (teilbar ? 'background:#34373d;color:#f2efe6' : 'background:#f2c300;color:#2b2d32'), 'Speichern');
    speichern.id = 'pdfSpeichern'; speichern.href = url; speichern.download = datei.name;
    if (teilbar) {
      var t = el('button', knopf + 'background:#f2c300;color:#2b2d32', 'Drucken oder teilen');
      t.id = 'pdfTeilen'; t.type = 'button';
      t.onclick = function () {
        navigator.share({ files: [datei] }).catch(function (err) {
          if (err && err.name === 'AbortError') return; // selbst abgebrochen
          tipp.textContent = 'Teilen hat nicht geklappt. Bitte „Speichern“ nehmen.';
          speichern.style.display = 'block';
        });
      };
      k.appendChild(t);
      if (apfel) speichern.style.display = 'none'; // am iPhone führt Speichern im App-Fenster in eine Sackgasse, dort geht Teilen
    }
    k.appendChild(speichern);
    var zu = el('button', knopf + 'background:transparent;color:#b9b6ad;font-weight:500', 'Schließen');
    zu.id = 'pdfZu'; zu.type = 'button';
    zu.onclick = function () { d.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 60000); };
    k.appendChild(zu);
    d.appendChild(k);
    document.body.appendChild(d);
  }
})();
