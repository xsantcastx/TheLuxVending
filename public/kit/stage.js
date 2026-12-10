/* House style: the 3D stage. Version 1.2.0
   A model pinned to the screen while the copy scrolls past it, one chapter per screen of scroll.
   The stage owns the renderer, daylight, camera path, scroll smoothing, drag to turn, zoom,
   labels, hotspots that zoom to a part, the chapter rail, light and dark, and the fallbacks.
   The model is a separate function you write.

   Needs three.js r128 as a global (window.THREE). Uses Motion for springs if it is loaded.

   Markup:
     <section class="stage" id="stage">
       <div class="pin">
         <div class="tags">
           <span class="tag" data-at="x,y,z" data-d="dx,dy" data-w="from,to">Label</span>
           <button class="tag" type="button" data-id="fridge" data-at="x,y,z" data-d="dx,dy" data-w="from,to"
                   data-zoom="6" data-view="turn,tilt" data-note="One sentence about this part.">Fridge</button>
         </div>
       </div>
       <div class="flow">
         <div class="panel hero">  <div class="wrap"><div class="copy">...</div></div></div>
         <div class="panel" data-title="Short name">  <div class="wrap"><div class="copy">...</div></div></div>
       </div>
     </section>
   Each .panel is one chapter. Chapters are numbered from 0; "f" below is the chapter position
   as a decimal (1.5 is halfway between chapter 1 and chapter 2).
     data-title   puts the chapter on the rail
     data-at      where the label points, in model units
     data-d       where the label sits from that point, in pixels
     data-w       the chapter positions between which the label shows
   A label written as a <button> is a hotspot: pressing it (or the part it points at) moves the
   camera in to that part, shows a card with data-note, and tells the model so the part can react.
     data-id      the name the model sees
     data-zoom    how close the camera goes (default 7.5; smaller is closer)
     data-view    optional "turn,tilt" for the close-up

   Script:
     var stage = HouseStage.create({
       stage: '#stage',
       brand: '#1d3fa8',                 // the site's Light brand value, for k.mat.brand
       camera: [[turn, tilt, distance, lookX, lookY, lookZ], ...],   // one resting view per chapter
       model: function(k){ ...; return {height: 2.8, update: function(f, s){ ... s.on('fridge') ... }}; }
     });
   See STAGE.md for the model helpers and the rules. */
(function(){
'use strict';
var clamp = function(v, a, b){ return Math.min(b, Math.max(a, v)); };
var ss = function(a, b, v){ var t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
var sm = function(t){ return t * t * t * (t * (6 * t - 15) + 10); };
var list = function(sel, scope){ return Array.prototype.slice.call(scope.querySelectorAll(sel)); };
var NS = 'http://www.w3.org/2000/svg', D2R = Math.PI / 180;
function rgbOf(v, fallback){
  v = String(v || '').trim();
  var m = /^#([0-9a-f]{6})$/i.exec(v);
  if (m) { var n = parseInt(m[1], 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  m = /^rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/.exec(v);
  return m ? [+m[1], +m[2], +m[3]] : fallback;
}

function create(opts){
  var root = document.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var M = !reduce && window.Motion && window.Motion.animate ? window.Motion : null;
  var words = opts.words || {};
  var stage = typeof opts.stage === 'string' ? document.querySelector(opts.stage) : opts.stage;
  var pin = stage.querySelector('.pin'), flow = stage.querySelector('.flow');
  var panels = list('.panel', flow), N = panels.length, LAST = Math.max(1, N - 1);
  var make = function(tag, cls, before){ var el = document.createElement(tag); el.className = cls; el.setAttribute('aria-hidden', 'true'); pin.insertBefore(el, before || null); return el; };
  var icon = function(d){ return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; };

  /* the pieces inside the pin: made here unless the page already has them */
  var tagsBox = pin.querySelector('.tags') || make('div', 'tags');
  tagsBox.removeAttribute('aria-hidden');
  var canvas = pin.querySelector('canvas') || make('canvas', 'scene', pin.firstChild);
  if (!pin.querySelector('.scrim')) { make('div', 'scrim', tagsBox); }
  var leads = pin.querySelector('.leads');
  if (!leads) { leads = document.createElementNS(NS, 'svg'); leads.setAttribute('class', 'leads'); leads.setAttribute('aria-hidden', 'true'); pin.insertBefore(leads, tagsBox); }

  /* ---------- chapter rail ---------- */
  var titled = [];
  panels.forEach(function(p, i){ if (p.getAttribute('data-title')) { titled.push(i); } });
  var rail = pin.querySelector('.rail'), railBtns = [], railInd = null, railCh = -1, railOn = false;
  if (titled.length > 1) {
    if (!rail) { rail = document.createElement('div'); rail.className = 'rail'; pin.appendChild(rail); }
    rail.setAttribute('role', 'group'); rail.setAttribute('aria-label', words.chapters || 'Chapters');
    titled.forEach(function(i){
      var b = document.createElement('button'); b.type = 'button'; b.textContent = panels[i].getAttribute('data-title'); b.setAttribute('data-ch', i);
      b.addEventListener('click', function(){ panels[i].scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'start'}); });
      rail.appendChild(b); railBtns.push(b);
    });
    railInd = document.createElement('i'); railInd.className = 'rail-ind'; rail.appendChild(railInd);
  }
  function moveRail(ch){
    if (!railInd) { return; }
    var b = null, was = railInd.classList.contains('on');
    railBtns.forEach(function(x){ var cur = +x.getAttribute('data-ch') === ch; x.setAttribute('aria-current', String(cur)); if (cur) { b = x; } });
    if (b) {
      var clip = 'inset(0px ' + (rail.clientWidth - 6 - b.offsetLeft - b.offsetWidth) + 'px 0px ' + (b.offsetLeft - 6) + 'px round 999px)';
      if (M && was) { M.animate(railInd, {clipPath: clip}, {type: 'spring', bounce: 0.15, visualDuration: 0.3}); }
      else {
        if (!was) { railInd.style.transition = 'none'; }
        railInd.style.clipPath = clip;
        if (!was) { void railInd.offsetWidth; railInd.style.transition = ''; }
      }
    }
    railInd.classList.toggle('on', !!b);
  }

  /* ---------- the scene ---------- */
  var three = null;
  try { if (window.THREE) { three = build(); } } catch (err) { three = null; if (window.console) { console.error(err); } }
  if (!three) { stage.classList.add('no-gl'); }

  /* ---------- labels and hotspots ---------- */
  var tags = list('.tag', tagsBox).map(function(el){
    var num = function(v, d){ return (v || d).split(',').map(Number); };
    var line = document.createElementNS(NS, 'line'), dot = document.createElementNS(NS, 'circle'), hot = el.tagName === 'BUTTON' && !!three;
    dot.setAttribute('r', hot ? 5 : 3.5); if (hot) { dot.setAttribute('class', 'hot'); el.setAttribute('aria-pressed', 'false'); } else { el.setAttribute('aria-hidden', 'true'); }
    line.style.display = dot.style.display = 'none'; leads.appendChild(line); leads.appendChild(dot);
    return {el: el, at: num(el.getAttribute('data-at'), '0,0,0'), d: num(el.getAttribute('data-d'), '0,-60'), w: num(el.getAttribute('data-w'), '0,' + LAST), line: line, dot: dot, on: false, dotOn: false, wd: 0, sx: 0, sy: 0,
            hot: hot, id: el.getAttribute('data-id') || el.textContent.trim(), note: el.getAttribute('data-note') || '', zoom: +(el.getAttribute('data-zoom') || 7.5),
            view: el.getAttribute('data-view') ? num(el.getAttribute('data-view')) : null};
  });
  var hots = tags.filter(function(t){ return t.hot; });

  /* ---------- state ---------- */
  var pT = 0, pC = 0, mx = 0, my = 0, mxT = 0, myT = 0, yaw = 0, yawT = 0, pit = 0, pitT = 0, raf = 0, last = 0, drag = null;
  var ZMAX = opts.maxZoom || 2.4, zoom = 1, zoomT = 1, zoomAt = 0;
  var focus = null, refocus = null, fk = 0, fAt = 0, fp = [0, 0, 0], fd = 7.5, fv = [0, 0], amounts = {}, near = null;
  hots.forEach(function(t){ amounts[t.id] = 0; });
  var view = {fk: 0, fp: fp, fd: fd, fv: fv, zoom: 1, state: {focus: null, zoom: 1, on: function(id){ return amounts[id] || 0; }}};

  /* ---------- zoom buttons ---------- */
  var zin = null, zout = null;
  if (three && opts.zoom !== false) {
    var zbox = document.createElement('div'); zbox.className = 'zoom'; zbox.setAttribute('role', 'group'); zbox.setAttribute('aria-label', words.zoom || 'Zoom');
    zbox.innerHTML = '<button type="button">' + icon('M12 5v14M5 12h14') + '</button><button type="button">' + icon('M5 12h14') + '</button>';
    zin = zbox.children[0]; zout = zbox.children[1];
    zin.setAttribute('aria-label', words.zoomIn || 'Zoom in'); zout.setAttribute('aria-label', words.zoomOut || 'Zoom out');
    zin.addEventListener('click', function(){ setZoom(zoomT * 1.4); }); zout.addEventListener('click', function(){ setZoom(zoomT / 1.4); });
    pin.appendChild(zbox);
  }
  function setZoom(v){
    zoomT = clamp(v, 1, ZMAX); if (zoomT < 1.02) { zoomT = 1; }
    zoomAt = pC * LAST;
    stage.classList.toggle('zoomed', zoomT > 1.15);
    if (zin) { zin.disabled = zoomT >= ZMAX - 0.01; zout.disabled = zoomT <= 1; }
    kick();
  }
  if (zin) { setZoom(1); }

  /* ---------- the card that names the part in focus ---------- */
  var card = null, cardTitle, cardNote, cardAnim = null, cardT = 0;
  if (hots.length) {
    card = document.createElement('div'); card.className = 'focus-card'; card.hidden = true; card.tabIndex = -1; card.setAttribute('role', 'group'); card.setAttribute('aria-live', 'polite');
    card.innerHTML = '<header><b class="h-card"></b><button type="button">' + icon('M6 6l12 12M18 6L6 18') + '</button></header><p></p>';
    cardTitle = card.querySelector('b'); cardNote = card.querySelector('p');
    card.querySelector('button').setAttribute('aria-label', words.close || 'Close');
    card.querySelector('button').addEventListener('click', function(e){ setFocus(null, e.detail === 0); });
    stage.appendChild(card);
    hots.forEach(function(t){ t.el.addEventListener('click', function(e){ setFocus(focus === t ? null : t, e.detail === 0); }); });
    document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && focus) { setFocus(null, true); } });
  }
  function setFocus(t, keys){
    var prev = focus;
    focus = t || null; fAt = pC * LAST;
    hots.forEach(function(h){ h.el.setAttribute('aria-pressed', String(h === focus)); });
    view.state.focus = focus ? focus.id : null;
    stage.classList.toggle('focusing', !!focus);
    clearTimeout(cardT);
    if (focus) {
      if (fk < 0.02) { fp[0] = focus.at[0]; fp[1] = focus.at[1]; fp[2] = focus.at[2]; fd = focus.zoom; if (focus.view) { fv[0] = focus.view[0]; fv[1] = focus.view[1]; } else if (three) { fv[0] = three.base[0]; fv[1] = three.base[1]; } }
      if (zoomT !== 1) { setZoom(1); }
      yawT = 0; pitT = 0;
      cardTitle.textContent = focus.el.textContent.trim(); cardNote.textContent = focus.note; cardNote.hidden = !focus.note;
      card.setAttribute('aria-label', cardTitle.textContent);
      var was = card.classList.contains('on');
      card.hidden = false;
      if (M) {
        if (cardAnim) { cardAnim.stop(); }
        if (!was) { card.style.opacity = 0; }
        cardAnim = M.animate(card, {opacity: 1, y: was ? 0 : [18, 0], scale: was ? 1 : [0.94, 1], filter: was ? 'blur(0px)' : ['blur(8px)', 'blur(0px)']}, {type: 'spring', bounce: 0.15, visualDuration: 0.3});
      } else { void card.offsetWidth; }
      card.classList.add('on');
      if (keys) { card.focus(); }
    } else if (card) {
      card.classList.remove('on');
      if (M) {
        if (cardAnim) { cardAnim.stop(); }
        cardAnim = M.animate(card, {opacity: 0, y: 12, scale: 0.96, filter: 'blur(6px)'}, {duration: 0.15, ease: 'easeOut'});
        if (cardAnim.then) { cardAnim.then(function(){ if (!focus) { card.hidden = true; } }); }
      } else { cardT = setTimeout(function(){ if (!focus) { card.hidden = true; } }, reduce ? 0 : 260); }
      refocus = keys ? prev : null;
    }
    kick();
  }

  function drawTags(f){
    var k = window.innerWidth < 960 ? 0.6 : 1, cw = canvas.clientWidth, chh = canvas.clientHeight;
    for (var i = 0; i < tags.length; i++) {
      var t = tags[i];
      var o = ss(t.w[0], t.w[0] + 0.12, f) * (1 - ss(t.w[1] - 0.12, t.w[1], f));
      if (o <= 0.01 && !t.on && !t.dotOn) { continue; }
      var s = three.project(t.at[0], t.at[1], t.at[2]);
      t.sx = s[0]; t.sy = s[1];
      if (s[0] < -8 || s[0] > cw + 8 || s[1] < -8 || s[1] > chh + 8) { o = 0; }
      var lo = o * (1 - fk), vis = lo > 0.01, dotVis = (t === focus ? o : lo) > 0.01;
      if (vis !== t.on) { t.on = vis; t.el.style.visibility = vis ? 'visible' : 'hidden'; t.line.style.display = vis ? '' : 'none'; if (!vis && near === t) { setNear(null); } if (vis && refocus === t) { refocus = null; t.el.focus({preventScroll: true}); } }
      if (dotVis !== t.dotOn) { t.dotOn = dotVis; t.dot.style.display = dotVis ? '' : 'none'; }
      if (dotVis) { t.dot.setAttribute('cx', s[0].toFixed(1)); t.dot.setAttribute('cy', s[1].toFixed(1)); t.dot.style.opacity = t === focus ? o : lo; }
      if (!vis) { continue; }
      var lx = s[0] + t.d[0] * k, ly = s[1] + t.d[1] * k;
      if (!t.wd) { t.wd = t.el.offsetWidth; }
      lx = clamp(lx, t.wd / 2 + 12, cw - t.wd / 2 - 12); ly = clamp(ly, 104, chh - 56);
      t.el.style.opacity = lo;
      t.el.style.transform = 'translate(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px) translate(-50%,' + (ly < s[1] ? '-100%' : '0') + ') scale(' + (0.9 + 0.1 * lo).toFixed(3) + ')';
      t.line.setAttribute('x1', s[0].toFixed(1)); t.line.setAttribute('y1', s[1].toFixed(1)); t.line.setAttribute('x2', lx.toFixed(1)); t.line.setAttribute('y2', ly.toFixed(1));
      t.line.style.opacity = lo * 0.75;
    }
  }
  function setNear(t){
    if (near === t) { return; }
    if (near) { near.el.classList.remove('near'); near.dot.classList.remove('near'); }
    near = t;
    if (near) { near.el.classList.add('near'); near.dot.classList.add('near'); }
    canvas.style.cursor = near ? 'pointer' : '';
  }
  /* the hotspot whose point on the model is under the pointer */
  function hotAt(cx, cy){
    var r = canvas.getBoundingClientRect(), x = cx - r.left, y = cy - r.top, best = null, bd = 34 * 34;
    for (var i = 0; i < hots.length; i++) { var t = hots[i]; if (!t.on) { continue; } var d = (t.sx - x) * (t.sx - x) + (t.sy - y) * (t.sy - y); if (d < bd) { bd = d; best = t; } }
    return best;
  }

  /* ---------- scroll, smoothing, backdrop ---------- */
  function readScroll(){
    var r = stage.getBoundingClientRect(), total = stage.offsetHeight - window.innerHeight;
    pT = total > 0 ? clamp(-r.top / total, 0, 1) : 0;
  }
  var bgA = [243, 244, 246], bgB = [233, 236, 239], bgQ = -1;
  function readTheme(){
    var cs = getComputedStyle(root);
    bgA = rgbOf(cs.getPropertyValue('--surface'), bgA); bgB = rgbOf(cs.getPropertyValue('--tint'), bgB); bgQ = -1;
  }
  function mix(a, b, t){ return Math.round(a + (b - a) * t); }
  function chrome(f){
    /* the backdrop moves from the page colour to the tint while the chapters play */
    var k = N > 2 ? ss(0.4, 0.9, f) * (1 - ss(LAST - 0.6, LAST - 0.1, f)) : 0, kq = Math.round(k * 20);
    if (kq !== bgQ) { bgQ = kq; k = kq / 20; var bg = 'rgb(' + mix(bgA[0], bgB[0], k) + ',' + mix(bgA[1], bgB[1], k) + ',' + mix(bgA[2], bgB[2], k) + ')'; pin.style.backgroundColor = bg; pin.style.setProperty('--bg', bg); }
    if (!rail) { return; }
    var ch = Math.round(f), on = f > titled[0] - 0.55 && f < titled[titled.length - 1] + 0.4;
    if (on !== railOn) { railOn = on; rail.classList.toggle('on', on); }
    if (ch !== railCh) { railCh = ch; moveRail(ch); }
  }
  function frame(now){
    raf = 0;
    var dt = Math.min(0.2, (now - last) / 1000 || 0.016); last = now;
    var a = reduce ? 1 : 1 - Math.exp(-dt * 7), a2 = reduce ? 1 : 1 - Math.exp(-dt * 5), busy = false, j;
    pC += (pT - pC) * a; mx += (mxT - mx) * a; my += (myT - my) * a;
    if (Math.abs(pT - pC) < 0.0002) { pC = pT; }
    yaw += (yawT - yaw) * a; pit += (pitT - pit) * a;
    var f = pC * LAST;
    /* scrolling on to another chapter lets go of a close-up and of any zoom */
    if (focus && Math.abs(f - fAt) > 0.3) { setFocus(null); }
    if (zoomT !== 1 && Math.abs(f - zoomAt) > 0.5) { setZoom(1); }
    var tf = focus ? 1 : 0;
    fk += (tf - fk) * a2; if (Math.abs(tf - fk) < 0.001) { fk = tf; }
    if (focus) {
      var vt = focus.view || (three ? three.base : fv);
      for (j = 0; j < 3; j++) { fp[j] += (focus.at[j] - fp[j]) * a2; }
      fd += (focus.zoom - fd) * a2; fv[0] += (vt[0] - fv[0]) * a2; fv[1] += (vt[1] - fv[1]) * a2;
      if (Math.abs(focus.zoom - fd) > 0.01 || Math.abs(focus.at[0] - fp[0]) + Math.abs(focus.at[1] - fp[1]) + Math.abs(focus.at[2] - fp[2]) > 0.01) { busy = true; }
    }
    zoom += (zoomT - zoom) * a; if (Math.abs(zoomT - zoom) < 0.001) { zoom = zoomT; }
    for (j = 0; j < hots.length; j++) {
      var id = hots[j].id, want = focus === hots[j] ? 1 : 0;
      amounts[id] += (want - amounts[id]) * a2;
      if (Math.abs(want - amounts[id]) < 0.002) { amounts[id] = want; } else { busy = true; }
    }
    view.fk = fk; view.fd = fd; view.zoom = zoom; view.state.zoom = zoom;
    chrome(f);
    if (three) { three.render(f, mx, my, yaw, pit, view); drawTags(f); }
    if (opts.onFrame) { opts.onFrame(f, view.state); }
    if (busy || pC !== pT || fk !== tf || zoom !== zoomT || Math.abs(mxT - mx) > 0.002 || Math.abs(myT - my) > 0.002 || Math.abs(yawT - yaw) > 0.05 || Math.abs(pitT - pit) > 0.05) { kick(); }
  }
  function kick(){ if (!raf) { raf = requestAnimationFrame(frame); } }
  window.addEventListener('scroll', function(){ readScroll(); if (!drag) { yawT = 0; pitT = 0; } kick(); }, {passive: true});

  /* ---------- pointer: drag turns, pinch zooms, a tap on a hotspot's part opens it ---------- */
  if (three) {
    var pts = {}, pinch = null;
    var spread = function(){ var k = Object.keys(pts); return k.length < 2 ? 0 : Math.hypot(pts[k[0]][0] - pts[k[1]][0], pts[k[0]][1] - pts[k[1]][1]); };
    canvas.addEventListener('pointerdown', function(e){
      if (e.button) { return; }
      pts[e.pointerId] = [e.clientX, e.clientY];
      if (Object.keys(pts).length === 2) { drag = null; pin.classList.remove('dragging'); pinch = {d: spread() || 1, z: zoomT}; return; }
      drag = {id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, moved: false};
    });
    window.addEventListener('pointermove', function(e){
      if (pts[e.pointerId]) { pts[e.pointerId] = [e.clientX, e.clientY]; }
      if (pinch) { if (Object.keys(pts).length === 2) { setZoom(pinch.z * spread() / pinch.d); } return; }
      if (!drag || e.pointerId !== drag.id) { return; }
      var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
      if (!drag.moved && Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 6) { drag.moved = true; pin.classList.add('dragging'); setNear(null); }
      if (drag.moved) { yawT -= dx * 0.3; pitT = clamp(pitT + dy * 0.12, -20, 20); kick(); }
    }, {passive: true});
    var endDrag = function(e){
      delete pts[e.pointerId];
      if (pinch) { if (Object.keys(pts).length < 2) { pinch = null; } return; }
      if (!drag || e.pointerId !== drag.id) { return; }
      var d = drag; drag = null; pin.classList.remove('dragging');
      if (!d.moved && e.type === 'pointerup' && hots.length) { var t = hotAt(e.clientX, e.clientY); if (t) { setFocus(t); } else if (focus) { setFocus(null); } }
    };
    window.addEventListener('pointerup', endDrag); window.addEventListener('pointercancel', endDrag);
    canvas.addEventListener('pointermove', function(e){ if (!drag && e.pointerType !== 'touch') { setNear(hotAt(e.clientX, e.clientY)); } }, {passive: true});
    canvas.addEventListener('pointerleave', function(){ setNear(null); });
    canvas.addEventListener('dblclick', function(e){ if (!hotAt(e.clientX, e.clientY)) { setZoom(zoomT > 1.2 ? 1 : 1.8); } });
    /* a trackpad pinch arrives as a wheel event with ctrl held; a plain wheel still scrolls the page */
    canvas.addEventListener('wheel', function(e){ if (e.ctrlKey || e.metaKey) { e.preventDefault(); setZoom(zoomT * Math.exp(-e.deltaY * 0.01)); } }, {passive: false});
    var g0 = 1;
    canvas.addEventListener('gesturestart', function(e){ e.preventDefault(); g0 = zoomT; });
    canvas.addEventListener('gesturechange', function(e){ e.preventDefault(); setZoom(g0 * e.scale); });
  }
  if (M) {
    M.press(list('.rail button, .zoom button, .focus-card button', stage), function(el){
      M.animate(el, {scale: 0.94}, {type: 'spring', bounce: 0, visualDuration: 0.1});
      return function(){ M.animate(el, {scale: 1}, {type: 'spring', bounce: 0.25, visualDuration: 0.25}); };
    });
  }
  function refit(){ railCh = -1; tags.forEach(function(t){ t.wd = 0; }); if (three) { three.resize(); } readScroll(); kick(); }
  window.addEventListener('resize', refit);
  if (!reduce && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    window.addEventListener('pointermove', function(e){ mxT = e.clientX / window.innerWidth * 2 - 1; myT = e.clientY / window.innerHeight * 2 - 1; kick(); }, {passive: true});
  }
  document.addEventListener('themechange', function(){ readTheme(); kick(); });
  /* text drawn on the model is drawn again once the page's fonts have loaded */
  var again = function(){ if (three) { three.redraw(); } refit(); };
  var ready = document.fonts && document.fonts.load
    ? Promise.all([document.fonts.load('600 32px Urbanist'), document.fonts.load('600 32px Figtree'), document.fonts.ready]).then(again, again)
    : Promise.resolve();
  readTheme(); readScroll(); pC = pT; kick();

  function build(){
    var T3 = window.THREE;
    /* phones: fewer pixels and a smaller shadow map. On dense screens antialiasing costs a lot to set up and is barely visible. */
    var dpr0 = window.devicePixelRatio || 1, phone = Math.min(screen.width, screen.height) < 768 || (navigator.hardwareConcurrency || 8) <= 4;
    var dpr = Math.min(dpr0, phone ? 1.5 : 2);
    var renderer = new T3.WebGLRenderer({canvas: canvas, antialias: dpr0 < 1.5, alpha: true, powerPreference: 'high-performance'});
    renderer.setPixelRatio(dpr);
    renderer.outputEncoding = T3.sRGBEncoding;
    renderer.toneMapping = T3.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.72;
    renderer.shadowMap.enabled = true; renderer.shadowMap.type = T3.PCFSoftShadowMap;
    renderer.localClippingEnabled = true;
    var scene = new T3.Scene(), camera = new T3.PerspectiveCamera(30, 1, 0.5, 200);
    var C = function(h){ return new T3.Color(h).convertSRGBToLinear(); };
    var seed = opts.seed || 11;
    function rnd(){ seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }

    /* daylight: a clear sky lights and reflects in everything, and one warm sun comes from the front left */
    var env = new T3.Scene(), skyGeo = new T3.SphereGeometry(50, 32, 16), sp = skyGeo.attributes.position, skyCol = [], cc = new T3.Color();
    var cTop = new T3.Color(0.20, 0.36, 0.72), cHor = new T3.Color(0.72, 0.70, 0.64), cGnd = new T3.Color(0.34, 0.32, 0.27);
    for (var si = 0; si < sp.count; si++) {
      var yy = sp.getY(si) / 50;
      if (yy >= 0) { cc.copy(cHor).lerp(cTop, Math.pow(yy, 0.45)); } else { cc.copy(cHor).lerp(cGnd, Math.min(1, -yy * 5)); }
      skyCol.push(cc.r, cc.g, cc.b);
    }
    skyGeo.setAttribute('color', new T3.Float32BufferAttribute(skyCol, 3));
    env.add(new T3.Mesh(skyGeo, new T3.MeshBasicMaterial({vertexColors: true, side: T3.BackSide})));
    var sunBall = new T3.Mesh(new T3.SphereGeometry(3.2, 16, 12), new T3.MeshBasicMaterial({color: new T3.Color(34, 31, 26)}));
    sunBall.position.set(-8, 14, 9).normalize().multiplyScalar(44); env.add(sunBall);
    var pm = new T3.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.02).texture; pm.dispose();
    var key = new T3.DirectionalLight(0xfff1dc, 1.5);
    key.position.set(-8, 14, 9); key.castShadow = true; key.shadow.mapSize.setScalar(phone ? 1024 : 2048);
    var sc = key.shadow.camera; sc.left = -7.5; sc.right = 7.5; sc.top = 7.5; sc.bottom = -7.5; sc.near = 1; sc.far = 45;
    key.shadow.bias = -0.0004; key.shadow.normalBias = 0.025; key.shadow.radius = 5;
    scene.add(key);

    /* ---------- helpers handed to the model ---------- */
    var maxAni = renderer.capabilities.getMaxAnisotropy();
    function tex(w, h, draw, rx, ry, data){
      var c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
      var t = new T3.CanvasTexture(c); t.wrapS = t.wrapT = T3.RepeatWrapping; t.repeat.set(rx || 1, ry === undefined ? (rx || 1) : ry); t.anisotropy = maxAni;
      if (!data) { t.encoding = T3.sRGBEncoding; }
      return t;
    }
    function S(o){ return new T3.MeshStandardMaterial(o); }
    var painted = [];
    /* drawn(w, h, draw): a material painted with canvas calls, stretched once across a face w by h units:
       a sign, a striped awning, a chalk board, a screen. Use it on a thin box of that size. */
    function drawn(w, h, draw, o){
      var cw = w >= h ? 512 : Math.max(64, Math.round(512 * w / h)), chh = w >= h ? Math.max(64, Math.round(512 * h / w)) : 512;
      var t = tex(cw, chh, draw, 1 / w, 1 / h); t.offset.set(0.5, 0.5); t.wrapS = t.wrapT = T3.ClampToEdgeWrapping; painted.push([t, draw]);
      var m = {map: t, roughness: 0.6}; if (o) { for (var key2 in o) { m[key2] = o[key2]; } }
      return S(m);
    }
    var noiseB = tex(256, 256, function(g, w, h){
      g.fillStyle = '#808080'; g.fillRect(0, 0, w, h);
      var cols = ['#6a6a6a', '#989898', '#747474', '#8c8c8c'];
      for (var i = 0; i < 5200; i++) { g.globalAlpha = 0.7 * (0.4 + 0.6 * rnd()); g.fillStyle = cols[(rnd() * 4) | 0]; var r = 1 + rnd() * 2; g.fillRect(rnd() * w, rnd() * h, r, r); }
    }, 1.4, 1.4, true);
    /* a calm model palette: near-white surfaces, pale wood, soft planting. Colour is kept for meaning. */
    var mat = {
      white: S({color: C('#f5f5f2'), roughness: 0.95, bumpMap: noiseB, bumpScale: 0.002}),
      paint: S({color: C('#f3f3f0'), roughness: 0.38}),
      stone: S({color: C('#e2e1dc'), roughness: 0.85}),
      stoneDark: S({color: C('#cfccc4'), roughness: 0.9}),
      marble: S({color: C('#f7f5f0'), roughness: 0.25}),
      wood: S({color: C('#e2cba6'), roughness: 0.6}),
      woodDark: S({color: C('#c2a47a'), roughness: 0.6}),
      fabric: S({color: C('#ece7dc'), roughness: 1}),
      ceramic: S({color: C('#f6f4ef'), roughness: 0.2}),
      metal: S({color: C('#59625e'), metalness: 0.3, roughness: 0.5}),
      chrome: S({color: C('#e3ebe9'), metalness: 1, roughness: 0.12}),
      brass: S({color: C('#b8935a'), metalness: 1, roughness: 0.28}),
      dark: S({color: C('#4a524f'), roughness: 0.45}),
      rubber: S({color: C('#2d312f'), roughness: 0.9}),
      blackGlass: S({color: C('#2b3331'), metalness: 0.2, roughness: 0.15}),
      glass: S({color: C('#cfe0dd'), metalness: 0.7, roughness: 0.05, transparent: true, opacity: 0.3, depthWrite: false}),
      lawn: S({color: C('#a9c6a6'), roughness: 1}),
      leaf: S({color: C('#6f9f85'), roughness: 1}),
      pot: S({color: C('#8a938e'), roughness: 0.8}),
      water: S({color: C('#7fcbd1'), roughness: 0.08, metalness: 0.1}),
      brand: S({color: C(opts.brand || '#1d3fa8'), roughness: 0.45})
    };
    /* every box carries world-scale texture coordinates, so a texture keeps one scale across the model */
    function projUV(g, nrm){
      var p = g.attributes.position, uv = g.attributes.uv;
      for (var i = 0; i < p.count; i++) {
        if (Math.abs(nrm[i * 3]) > 0.5) { uv.setXY(i, p.getZ(i), p.getY(i)); }
        else if (Math.abs(nrm[i * 3 + 1]) > 0.5) { uv.setXY(i, p.getX(i), p.getZ(i)); }
        else { uv.setXY(i, p.getX(i), p.getY(i)); }
      }
      return g;
    }
    /* a box with eased edges: a segmented cube whose vertices are pushed out to eight corner spheres */
    function rbox(w, h, d, r){
      r = r === undefined ? 0.012 : r;
      if (r < 0.004) { var b = new T3.BoxGeometry(w, h, d); return projUV(b, b.attributes.normal.array); }
      r = Math.min(r, w / 2, h / 2, d / 2) - 0.0005;
      var s = 4, g = new T3.BoxGeometry(1, 1, 1, s, s, s), half = 0.5 / s;
      var p = g.attributes.position, n = g.attributes.normal, flat = Float32Array.from(n.array), v = new T3.Vector3(), q = new T3.Vector3();
      for (var i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        var sx = Math.sign(v.x), sy = Math.sign(v.y), sz = Math.sign(v.z);
        q.set(v.x - sx * half, v.y - sy * half, v.z - sz * half).normalize();
        p.setXYZ(i, sx * (w / 2 - r) + q.x * r, sy * (h / 2 - r) + q.y * r, sz * (d / 2 - r) + q.z * r);
        n.setXYZ(i, q.x, q.y, q.z);
      }
      return projUV(g, flat);
    }
    function put(parent, geo, material, x, y, z){
      var m = new T3.Mesh(geo, material); m.position.set(x || 0, y || 0, z || 0);
      m.castShadow = true; m.receiveShadow = true; parent.add(m); return m;
    }
    function box(p, w, h, d, m, x, y, z, r){ return put(p, rbox(w, h, d, r), m, x, y, z); }
    function cyl(p, rt, rb, h, m, x, y, z, seg){ return put(p, new T3.CylinderGeometry(rt, rb, h, seg || 32), m, x, y, z); }
    function ball(p, r, m, x, y, z){ return put(p, new T3.SphereGeometry(r, 28, 18), m, x, y, z); }
    function group(parent, x, y, z){ var g = new T3.Group(); g.position.set(x || 0, y || 0, z || 0); g.userData.y0 = y || 0; parent.add(g); return g; }

    var rootG = new T3.Group(); scene.add(rootG);
    var baseR = 5.05;
    /* presentation base: a drum the model stands on, top at y = 0, with a soft shadow under it */
    function base(radius, top){
      var R = radius || 4.7; baseR = R + 0.35;
      put(rootG, new T3.CylinderGeometry(R, R, 0.3, 96), [mat.stone, top || mat.stone, mat.stone], 0, -0.15, 0);
      cyl(rootG, R + 0.35, R + 0.35, 0.14, mat.stoneDark, 0, -0.37, 0, 96);
      var sh = document.createElement('canvas'); sh.width = sh.height = 256;
      var g = sh.getContext('2d'), grd = g.createRadialGradient(128, 128, 60, 128, 128, 128);
      grd.addColorStop(0, 'rgba(16,24,36,0.34)'); grd.addColorStop(1, 'rgba(16,24,36,0)');
      g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
      var span = (R + 0.35) * 2.87;
      var blob = new T3.Mesh(new T3.PlaneGeometry(span, span), new T3.MeshBasicMaterial({map: new T3.CanvasTexture(sh), transparent: true, depthWrite: false, toneMapped: false}));
      blob.rotation.x = -Math.PI / 2; blob.position.y = -0.46; rootG.add(blob);
    }
    /* fader(group) returns set(opacity 0..1): for a shell that lifts away and thins out */
    function fader(g){
      var mats = [], seen = {};
      g.traverse(function(o){
        if (!o.isMesh) { return; }
        var swap = function(m){ if (!seen[m.uuid]) { var c = m.clone(); c.userData = {o: m.transparent ? m.opacity : 1}; seen[m.uuid] = c; mats.push(c); } return seen[m.uuid]; };
        o.material = Array.isArray(o.material) ? o.material.map(swap) : swap(o.material);
      });
      return function(op){
        mats.forEach(function(m){ m.opacity = op * m.userData.o; m.transparent = op < 0.999 || m.userData.o < 1; });
        g.visible = op > 0.01;
        g.traverse(function(o){ if (o.isMesh) { o.castShadow = op > 0.6 && !o.userData.noShadow; } });
      };
    }
    /* arrive / leave: t runs 0..1. The group drops in and grows, or rises and shrinks away. */
    function arrive(g, t){ g.visible = t > 0.001; g.position.y = g.userData.y0 + (1 - t) * 1.8; g.scale.setScalar(Math.max(0.001, t)); }
    function leave(g, t){ g.visible = t < 0.999; g.position.y = g.userData.y0 + t * 1.7; g.scale.setScalar(Math.max(0.001, 1 - t)); }

    var kit = {T3: T3, root: rootG, scene: scene, mat: mat, C: C, S: S, tex: tex, drawn: drawn, rbox: rbox, put: put, box: box, cyl: cyl, ball: ball, group: group,
               base: base, fader: fader, arrive: arrive, leave: leave, ss: ss, sm: sm, clamp: clamp, rnd: rnd, chapters: N, brand: opts.brand || '#1d3fa8'};
    var model = opts.model ? (opts.model(kit) || {}) : {};
    var modelH = model.height || 2.6;
    var rest = {focus: null, zoom: 1, on: function(){ return 0; }};

    /* camera path: one resting view per chapter */
    var K = (opts.camera && opts.camera.length ? opts.camera : [[-32, 20, 20, 0, 1, 0]]).slice();
    while (K.length < N) { K.push(K[K.length - 1]); }
    var W = 1, H = 1, dScale = 1, side = true, baseView = [K[0][0], K[0][1]];
    function resize(){
      W = pin.clientWidth; H = pin.clientHeight; if (!W || !H) { return; }
      renderer.setSize(W, H, false);
      camera.aspect = W / H; side = W >= 960;
      dScale = side ? Math.max(1, 1.0016 / (0.54 * camera.aspect)) : 1;
      /* wide screens: the model sits to the right of the copy. Narrow: it sits in the top band, the copy below. */
      if (side) { camera.setViewOffset(W, H, -0.22 * W, 0.02 * H, W, H); } else { camera.setViewOffset(W, H, 0, 0.24 * H, W, H); }
      camera.updateProjectionMatrix();
    }
    resize();
    function render(f, mx, my, yaw, pit, v){
      /* the camera holds still near each chapter, so a view settles while its copy is read */
      var i = Math.min(Math.max(0, N - 2), Math.floor(f)), t = sm(clamp((f - i - 0.08) / 0.84, 0, 1)), a = K[i], b = K[Math.min(K.length - 1, i + 1)];
      var turn = a[0] + (b[0] - a[0]) * t, el = a[1] + (b[1] - a[1]) * t, d = (a[2] + (b[2] - a[2]) * t) * dScale;
      /* between two close views far apart, the camera rises and pulls back on the way, like a crane */
      var sx = b[3] - a[3], sz = b[5] - a[5], near = Math.min(a[2], b[2]) / Math.max(a[2], b[2]), arc = Math.sin(Math.PI * t) * near * near;
      d += 0.75 * Math.sqrt(sx * sx + sz * sz) * arc * dScale; el += 10 * arc;
      baseView[0] = turn; baseView[1] = el;
      if (!side) {
        /* fit the base into the top band of a narrow screen */
        var fit = model.fit ? model.fit(f) : null, fw = fit ? fit.w : baseR * 2 + 0.3, fh = fit ? fit.h : modelH + 0.8;
        d = Math.max(d, fw / (0.536 * camera.aspect), (fw * Math.sin(el * D2R) + fh * Math.cos(el * D2R)) / (0.536 * 0.34));
      }
      var tx = a[3] + (b[3] - a[3]) * t, ty = a[4] + (b[4] - a[4]) * t, tz = a[5] + (b[5] - a[5]) * t;
      if (v) {
        if (v.fk > 0.001) {
          /* a close-up: the camera aims at the part and moves in */
          var k = v.fk;
          turn += (v.fv[0] - turn) * k; el += (v.fv[1] - el) * k; d += ((side ? v.fd : v.fd * 1.7) - d) * k;
          tx += (v.fp[0] - tx) * k; ty += (v.fp[1] - ty) * k; tz += (v.fp[2] - tz) * k;
        }
        d /= v.zoom;
      }
      var th = (turn + mx * 3 + (yaw || 0)) * D2R, ph = clamp(el - my * 1.5 + (pit || 0), 8, 82) * D2R;
      camera.position.set(tx + d * Math.sin(th) * Math.cos(ph), ty + d * Math.sin(ph), tz + d * Math.cos(th) * Math.cos(ph));
      camera.lookAt(tx, ty, tz);
      if (model.update) { model.update(f, v ? v.state : rest); }
      renderer.render(scene, camera);
    }
    var pv = new T3.Vector3(), pOut = [0, 0];
    function project(x, y, z){ pv.set(x, y, z).project(camera); pOut[0] = (pv.x * 0.5 + 0.5) * W; pOut[1] = (-pv.y * 0.5 + 0.5) * H; if (pv.z > 1) { pOut[0] = -9999; } return pOut; }
    /* a picture of one chapter, for a card or a link preview */
    function still(f, clear, w, h){
      var keepSide = side, keepScale = dScale;
      renderer.setPixelRatio(1); renderer.setSize(w || 960, h || 720, false);
      camera.clearViewOffset(); camera.aspect = (w || 960) / (h || 720); camera.updateProjectionMatrix();
      side = true; dScale = 1; renderer.setClearColor(clear === undefined ? 0xe9ecef : clear, 1);
      render(f, 0, 0);
      var url = canvas.toDataURL('image/jpeg', 0.86);
      renderer.setClearColor(0x000000, 0); side = keepSide; dScale = keepScale;
      renderer.setPixelRatio(dpr); resize();
      return url;
    }
    function redraw(){ painted.forEach(function(p){ var c = p[0].image; p[1](c.getContext('2d'), c.width, c.height); p[0].needsUpdate = true; }); }
    return {render: render, resize: resize, still: still, project: project, model: model, base: baseView, redraw: redraw};
  }

  return {
    ok: !!three,
    ready: ready,
    kick: kick,
    chapter: function(){ return pC * LAST; },
    zoom: function(v){ if (v !== undefined && three) { setZoom(v); } return zoomT; },
    focus: function(id){
      if (id !== undefined && card) { var t = null; hots.forEach(function(h){ if (h.id === id) { t = h; } }); setFocus(t); }
      return focus ? focus.id : null;
    },
    still: function(f, clear, w, h){ if (!three) { return null; } var url = three.still(f, clear, w, h); kick(); return url; },
    model: three ? three.model : null
  };
}

window.HouseStage = {create: create};
})();
