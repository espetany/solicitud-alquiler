(function () {
'use strict';
var ENDPOINT = 'https://script.google.com/macros/s/AKfycbwWJp42S7iBmM6VyWB4KJscjQp4jX61rxkwom8K_GtKJh15E4k61g2oBeepFX01v9fj/exec';
var MAX_MB_ARCHIVO = 5, MAX_MB_TOTAL = 30;
var q = new URLSearchParams(location.search), C = q.get('c') || '', T = q.get('t') || '';
var app = document.getElementById('app');
var TXT = {
  es: {
    titulo: 'Sube tu documentación', sol: 'Solicitud', lead: 'Sube aquí los documentos de tu solicitud. Pueden ser PDF, JPG o PNG, de hasta 5 MB cada uno. Nos llegarán directamente.',
    otros: 'Otros documentos (opcional)', enviar: 'Enviar documentación', enviando: 'Enviando…', elige: 'Elige al menos un archivo.',
    grande: 'Hay un archivo de más de 5 MB. Redúcelo e inténtalo de nuevo.', tipo: 'Solo se admiten archivos PDF, JPG o PNG.', total: 'Los archivos pesan demasiado en total. Envíalos en dos veces.',
    ok: '¡Listo! Hemos recibido tu documentación. Nos pondremos en contacto contigo.', otraVez: 'Si falta algo, puedes volver a usar este mismo enlace.',
    errEnlace: 'Este enlace no es válido o ya no está disponible. Escribe a alquiler@espetany.com y te ayudamos.', errCad: 'Este enlace ha caducado. Escribe a alquiler@espetany.com y te enviamos uno nuevo.',
    errGen: 'No hemos podido enviar los archivos. Inténtalo de nuevo en unos minutos o escribe a alquiler@espetany.com.', ya: 'Ya recibimos documentación de esta solicitud. Si quieres añadir más, puedes hacerlo aquí.',
    priv: 'Usamos estos documentos solo para estudiar tu solicitud de alquiler.'
  },
  en: {
    titulo: 'Upload your documents', sol: 'Application', lead: 'Upload the documents for your application here. PDF, JPG or PNG, up to 5 MB each. They reach us directly.',
    otros: 'Other documents (optional)', enviar: 'Send documents', enviando: 'Sending…', elige: 'Choose at least one file.',
    grande: 'A file is larger than 5 MB. Please reduce it and try again.', tipo: 'Only PDF, JPG or PNG files are accepted.', total: 'The files are too large in total. Please send them in two batches.',
    ok: 'Done! We have received your documents. We will contact you.', otraVez: 'If something is missing, you can use this same link again.',
    errEnlace: 'This link is not valid or is no longer available. Write to alquiler@espetany.com and we will help you.', errCad: 'This link has expired. Write to alquiler@espetany.com and we will send you a new one.',
    errGen: 'We could not send the files. Try again in a few minutes or write to alquiler@espetany.com.', ya: 'We already received documents for this application. You can add more here.',
    priv: 'We only use these documents to assess your rental application.'
  }
};
function el(tag, attrs, kids) { var e = document.createElement(tag); Object.keys(attrs || {}).forEach(function (k) { if (k === 'text') e.textContent = attrs[k]; else e.setAttribute(k, attrs[k]); }); (kids || []).forEach(function (c) { e.appendChild(c); }); return e; }
function fallo(t) { app.innerHTML = ''; app.appendChild(el('p', { class: 'msg err', text: t })); }
function b64(f) { return new Promise(function (ok, ko) { var r = new FileReader(); r.onload = function () { ok(String(r.result).split(',')[1]); }; r.onerror = ko; r.readAsDataURL(f); }); }

if (!C || !T) { fallo(TXT.es.errEnlace); return; }
fetch(ENDPOINT, { method: 'POST', body: JSON.stringify({ tipo: 'info', codigo: C, token: T }) }).then(function (r) { return r.json(); }).then(function (j) {
  var L = TXT[j && j.idioma === 'en' ? 'en' : 'es'];
  if (!j || !j.ok) { fallo(j && j.error === 'caducado' ? L.errCad : L.errEnlace); return; }
  document.documentElement.lang = j.idioma === 'en' ? 'en' : 'es';
  app.innerHTML = '';
  app.appendChild(el('h1', { text: L.titulo }));
  app.appendChild(el('div', {}, [el('span', { class: 'cod', text: L.sol + ' ' + j.codigo }), el('span', { text: ' · ' + (j.vivienda || '') })]));
  app.appendChild(el('p', { class: 'lead', text: j.recibida ? L.ya : L.lead }));
  var inputs = [];
  var lista = (j.pendientes && j.pendientes.length ? j.pendientes : []).concat([L.otros]);
  lista.forEach(function (nombre, i) {
    var inp = el('input', { type: 'file', multiple: 'multiple', accept: '.pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png' });
    var ul = el('ul', {});
    inp.addEventListener('change', function () { ul.innerHTML = ''; Array.prototype.forEach.call(inp.files, function (f) { ul.appendChild(el('li', { text: f.name })); }); });
    app.appendChild(el('div', { class: 'doc' }, [el('b', { text: nombre }), inp, ul]));
    inputs.push({ nombre: i === lista.length - 1 ? (j.idioma === 'en' ? 'Other documents' : 'Otros documentos') : nombre, inp: inp });
  });
  var msg = el('p', { class: 'msg', id: 'msg', role: 'status' });
  var btn = el('button', { type: 'button', class: 'btn', text: L.enviar });
  app.appendChild(msg); app.appendChild(btn); app.appendChild(el('p', { class: 'note', text: L.priv }));
  btn.addEventListener('click', function () {
    msg.className = 'msg'; msg.textContent = '';
    var files = [];
    inputs.forEach(function (x) { Array.prototype.forEach.call(x.inp.files, function (f) { files.push([x.nombre, f]); }); });
    if (!files.length) { msg.className = 'msg err'; msg.textContent = L.elige; return; }
    var tot = 0;
    for (var k = 0; k < files.length; k++) {
      var f = files[k][1]; tot += f.size;
      if (f.size > MAX_MB_ARCHIVO * 1048576) { msg.className = 'msg err'; msg.textContent = L.grande; return; }
      if (!/\.(pdf|png|jpe?g)$/i.test(f.name)) { msg.className = 'msg err'; msg.textContent = L.tipo; return; }
    }
    if (tot > MAX_MB_TOTAL * 1048576 * 0.7) { msg.className = 'msg err'; msg.textContent = L.total; return; }
    btn.disabled = true; btn.textContent = L.enviando;
    Promise.all(files.map(function (p) { return b64(p[1]).then(function (d) { return { doc: p[0], nombre: p[1].name, tipo: p[1].type, base64: d }; }); })).then(function (archivos) {
      return fetch(ENDPOINT, { method: 'POST', body: JSON.stringify({ tipo: 'documentos', codigo: C, token: T, archivos: archivos }) }).then(function (r) { return r.json(); });
    }).then(function (res) {
      if (res && res.ok) {
        app.innerHTML = '';
        app.appendChild(el('h1', { text: L.titulo }));
        app.appendChild(el('p', { class: 'msg ok', text: L.ok }));
        app.appendChild(el('p', { class: 'note', text: L.otraVez }));
      } else {
        btn.disabled = false; btn.textContent = L.enviar;
        msg.className = 'msg err'; msg.textContent = res && res.error === 'caducado' ? L.errCad : (res && res.error === 'enlace' ? L.errEnlace : (res && res.error === 'demasiado_grande' ? L.total : L.errGen));
      }
    }).catch(function () { btn.disabled = false; btn.textContent = L.enviar; msg.className = 'msg err'; msg.textContent = L.errGen; });
  });
}).catch(function () { fallo(TXT.es.errGen); });
})();
