/* ByteBee Studio: thumbnail drawing. All in the browser; the picture is uploaded only as a small cover when saved. */
window.Thumb = (function () {
'use strict';
var SIZES = { video: [1280, 720], short: [1080, 1920], article: [1600, 900] };
var STYLES = { slabs: 'Slabs', bold: 'Bold', panel: 'Panel', sticker: 'Sticker', strip: 'Strip' };
var BEE = '#ffc21a', NIGHT = '#0c0c0d';

/* "A|B" keeps its own lines. Otherwise words are balanced over up to three (or four) lines. */
function lines(t, max) {
  t = t.trim(); if (!t) return [];
  if (t.indexOf('|') > -1) return t.split('|').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 4);
  var w = t.split(/\s+/), best = null, n = w.length;
  (function go(k, acc) {
    if (k === n) { var m = Math.max.apply(0, acc.map(function (x) { return x.length; })), c = m + acc.length * 2.2; if (!best || c < best[0]) best = [c, acc]; return; }
    if (acc.length === max) return;
    for (var e = k + 1; e <= n; e++) go(e, acc.concat(w.slice(k, e).join(' ')));
  })(0, n > 12 ? [w.slice(0, n - 11).join(' ')] : []);
  return best ? best[1] : [t];
}
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function hexagon(c, x, y, r) { c.beginPath(); for (var k = 0; k < 6; k++) c.lineTo(x + r * Math.cos(k * Math.PI / 3), y + r * Math.sin(k * Math.PI / 3)); c.closePath(); }

/* o: {format, words, style, right, zoom, x, y, color, img} */
function draw(cv, o) {
  var S = SIZES[o.format], W = S[0], H = S[1], tall = H > W, c = cv.getContext('2d'), u = Math.min(W, H) / 720;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  c.fillStyle = o.color || NIGHT; c.fillRect(0, 0, W, H);
  if (o.img) {
    var z = Math.max(W / o.img.width, H / o.img.height) * (o.zoom || 1), iw = o.img.width * z, ih = o.img.height * z;
    c.drawImage(o.img, (W - iw) / 2 + (o.x || 0) * (iw - W) / 2, (H - ih) / 2 + (o.y || 0) * (ih - H) / 2, iw, ih);
  } else {
    c.fillStyle = 'rgba(0,0,0,.2)'; hexagon(c, o.right ? W * .2 : W * .82, H * (tall ? .78 : .52), 330 * u); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.16)'; c.lineWidth = 10 * u; hexagon(c, o.right ? W * .2 : W * .82, H * (tall ? .78 : .52), 420 * u); c.stroke();
  }
  var L = lines((o.words || '').toUpperCase(), tall ? 4 : 3); if (!L.length) return;
  var st = o.style, pad = 54 * u, maxW = tall ? W - pad * 2 : W * (st === 'strip' ? .92 : .56) - pad, maxH = H * (tall ? .4 : st === 'strip' ? .36 : .78);
  var size = 260 * u, font = function (s) { c.font = '700 ' + s + 'px "Space Grotesk"'; };
  if (st === 'strip' && !tall) L = [L.join(' ')];
  var wide = function () { return Math.max.apply(0, L.map(function (x) { return c.measureText(x).width; })); };
  font(size); while ((wide() > maxW - 60 * u || size * 1.14 * L.length > maxH) && size > 24) { size -= 4; font(size); }
  var lh = size * 1.14, w = wide(), h = lh * L.length, x = o.right && !tall ? W - pad - w : pad + (st === 'slabs' ? 24 * u : 0), y = tall ? H * .16 : (H - h) / 2;
  c.textBaseline = 'middle'; c.textAlign = 'left'; c.lineJoin = 'round';
  var put = function (t, k, fill, line) { var yy = y + lh * k + lh * .53; if (line) { c.strokeStyle = line; c.lineWidth = size * .17; c.strokeText(t, x, yy); } c.fillStyle = fill; c.fillText(t, x, yy); };
  if (st === 'slabs') {
    x = o.right && !tall ? W - pad - w - 24 * u : x;
    L.forEach(function (t, k) { var last = k === L.length - 1 && L.length > 1, tw = c.measureText(t).width; c.fillStyle = last ? NIGHT : BEE; rr(c, x - 24 * u, y + lh * k + 2 * u, tw + 48 * u, lh - 6 * u, 10 * u); c.fill(); put(t, k, last ? BEE : NIGHT); });
  } else if (st === 'panel') {
    c.fillStyle = NIGHT;
    if (tall) c.fillRect(0, y - 60 * u, W, h + 120 * u);
    else { var pw = w + pad * 2.1, a = 70 * u; c.beginPath(); if (o.right) { c.moveTo(W, 0); c.lineTo(W - pw + a, 0); c.lineTo(W - pw - a * .4, H); c.lineTo(W, H); } else { c.moveTo(0, 0); c.lineTo(pw + a * .4, 0); c.lineTo(pw - a, H); c.lineTo(0, H); } c.fill(); }
    L.forEach(function (t, k) { put(t, k, k === L.length - 1 && L.length > 1 ? BEE : '#fff'); });
  } else if (st === 'sticker') {
    c.save(); var cx = x + w / 2, cy = y + h / 2; c.translate(cx, cy); c.rotate((o.right ? 1 : -1) * .06); c.translate(-cx, -cy);
    c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 30 * u; c.shadowOffsetY = 10 * u; c.fillStyle = BEE; rr(c, x - 34 * u, y - 22 * u, w + 68 * u, h + 44 * u, 26 * u); c.fill(); c.shadowColor = 'transparent';
    L.forEach(function (t, k) { put(t, k, NIGHT); }); c.restore();
  } else if (st === 'strip') {
    if (!tall) y = H - h - 34 * u;
    c.fillStyle = BEE; c.fillRect(0, y - 22 * u, W, h + 44 * u); x = (W - w) / 2;
    L.forEach(function (t, k) { x = (W - c.measureText(t).width) / 2; put(t, k, NIGHT); });
  } else L.forEach(function (t, k) { put(t, k, k === L.length - 1 && L.length > 1 ? BEE : '#fff', NIGHT); });
}

/* The verdict card. o: {format, r (review notes), title, calls, rupee} */
function card(cv, o) {
  var S = SIZES[o.format], W = S[0], H = S[1], tall = H > W, c = cv.getContext('2d'), u = Math.min(W, H) / 720, P = 60 * u, r = o.r, got = r.items.filter(function (p) { return p.name; }), many = got.length > 1, y;
  cv.width = W; cv.height = H; c.fillStyle = NIGHT; c.fillRect(0, 0, W, H); c.textBaseline = 'alphabetic'; c.textAlign = 'left';
  var tone = { yes: '#43d07f', ok: BEE, no: '#ff7b6e' };
  /* Writes t from (x, y) inside w, at most n lines. Returns the next y. */
  var write = function (t, x, yy, w, s, col, n, bold) {
    c.font = (bold ? '700 ' : '500 ') + s + 'px "Space Grotesk"'; c.fillStyle = col; var l = '', k = 0, ws = t.split(/\s+/);
    for (var q = 0; q < ws.length; q++) { var nx = l ? l + ' ' + ws[q] : ws[q]; if (c.measureText(nx).width > w && l) { if (k === n - 1) { while (l && c.measureText(l + '…').width > w) l = l.slice(0, -1); l += '…'; break; } c.fillText(l, x, yy); yy += s * 1.22; k++; l = ws[q]; } else l = nx; }
    while (l.length > 1 && c.measureText(l).width > w) l = l.slice(0, -2) + '…'; c.fillText(l, x, yy); return yy + s * 1.22;
  };
  var chip = function (k, right, mid, s) { if (!k) return 0; c.font = '700 ' + s + 'px "Space Grotesk"'; var t = o.calls[k], w = c.measureText(t).width + s * 1.1; c.fillStyle = tone[k]; rr(c, right - w, mid - s * .82, w, s * 1.64, s * .3); c.fill(); c.fillStyle = NIGHT; c.textBaseline = 'middle'; c.fillText(t, right - w + s * .55, mid + s * .06); c.textBaseline = 'alphabetic'; return w; };
  y = tall ? H * .16 : P + 44 * u;
  y = write(many ? o.title : (got[0] && got[0].name) || o.title || 'Product name', P, y, W - P * 2, (tall ? 62 : 50) * u, '#fff', 2, 1);
  if (many) {
    var bottom = H - (tall ? H * .2 : P) - (r.line ? 110 * u : 0), L = got.slice(0, tall ? 9 : 6), rh = Math.min(128 * u, (bottom - y - 10 * u) / L.length); y += 8 * u;
    L.forEach(function (p, k) { var mid = y + rh * (k + .5), s = Math.min(44 * u, rh * .42), used = chip(p.call, W - P, mid, s * .82); c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(P, y + rh * (k + 1) - u, W - P * 2, u * 1.5); write(p.name + (p.price ? '  ' + o.rupee(p.price) : ''), P, mid + s * .34, W - P * 2 - used - 24 * u, s, '#fff', 1); });
    if (r.line) write(r.line, P, bottom + 72 * u, W - P * 2, 34 * u, BEE, 2);
  } else {
    var price = got[0] && o.rupee(got[0].price); c.font = '700 ' + 40 * u + 'px "Space Grotesk"'; if (price) { c.fillStyle = BEE; c.fillText(price, P, y + 20 * u); var pw = c.measureText(price).width + 28 * u; } else pw = 0;
    if (r.call) { c.font = '700 ' + 34 * u + 'px "Space Grotesk"'; chip(r.call, P + pw + c.measureText(o.calls[r.call]).width + 34 * u * 1.1, y + 6 * u, 34 * u); } if (price || r.call) y += 80 * u;
    var half = tall ? W - P * 2 : (W - P * 3) / 2, top = y, end = y, list = function (t) { return t.split('\n').map(function (x) { return x.trim(); }).filter(Boolean).slice(0, 4); };
    [['Good', list(r.pros), tone.yes], ['Not good', list(r.cons), tone.no]].forEach(function (g, k) { if (!g[1].length) return; var x = tall || !k ? P : P * 2 + half, yy = tall ? end : top; yy = write(g[0], x, yy + 24 * u, half, (tall ? 42 : 30) * u, g[2], 1, 1); g[1].forEach(function (t) { yy = write(t, x, yy + (tall ? 12 : 6) * u, half, (tall ? 38 : 28) * u, '#fff', 2) ; }); end = Math.max(end, yy + (tall ? 24 * u : 0)); });
    if (r.line) write(r.line, P, tall ? end + 40 * u : Math.min(Math.max(end + 40 * u, H - P - 44 * u), H - P - 20 * u), W - P * 2, (tall ? 44 : 32) * u, BEE, tall ? 3 : 2);
  }
}

/* The chosen picture is remembered on this device only. */
function db(mode, fn) {
  return new Promise(function (ok) {
    try {
      var r = indexedDB.open('bb-studio', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('pics'); };
      r.onerror = function () { ok(null); };
      r.onsuccess = function () { var t = r.result.transaction('pics', mode), q = fn(t.objectStore('pics')); t.oncomplete = function () { ok(q && q.result || null); r.result.close(); }; t.onerror = function () { ok(null); }; };
    } catch (e) { ok(null); }
  });
}
function load(blob) {
  return new Promise(function (ok, no) { var i = new Image(), u = URL.createObjectURL(blob); i.onload = function () { ok(i); }; i.onerror = function () { URL.revokeObjectURL(u); no(new Error('This file is not a picture your browser can open.')); }; i.src = u; });
}
return {
  SIZES: SIZES, STYLES: STYLES, draw: draw, card: card, load: load,
  ready: function () { return document.fonts.load('700 40px "Space Grotesk"'); },
  keep: function (id, blob) { return db('readwrite', function (s) { return s.put(blob, id); }); },
  kept: function (id) { return db('readonly', function (s) { return s.get(id); }); }
};
})();
