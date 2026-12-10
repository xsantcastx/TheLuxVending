/* House style: interactions. Version 1.2.0
   Works on its own with CSS fallbacks. When Motion's global build (window.Motion) is loaded first,
   presses, hovers, reveals and the picker use real springs. Reduced motion turns all of it off.

   Markup it looks for:
     <button class="theme" data-theme-toggle>      light / dark switch (sun and moon svgs inside)
     <div class="opts"> label > input[type=radio] + span     segmented picker
     .nav nav a                                    hover pill behind nav links
     [data-enter]                                  children fade up on load (hero copy)
     [data-reveal]                                 fades up when scrolled into view
     [data-reveal-group]                           children fade up one after another
     .btn, a.card, [data-press]                    press feedback
   <html data-theme-key="mysite-theme"> sets the storage key for the saved theme. */
(function(){
'use strict';
var root = document.documentElement;
var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
var M = !reduce && window.Motion && window.Motion.animate ? window.Motion : null;
var list = function(sel, scope){ return Array.prototype.slice.call((scope || document).querySelectorAll(sel)); };
root.classList.add('kit');
if (M) { root.classList.add('has-motion'); }

/* ---------- light and dark ---------- */
var key = root.getAttribute('data-theme-key') || 'theme';
var meta = document.querySelector('meta[name="theme-color"]');
var saved = function(){ var t = null; try { t = localStorage.getItem(key); } catch (err) {} return t === 'light' || t === 'dark' ? t : null; };
function themeNow(){ return root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
function themeLabel(){
  var d = themeNow() === 'dark';
  list('[data-theme-toggle]').forEach(function(b){
    b.setAttribute('aria-pressed', String(d));
    b.setAttribute('aria-label', d ? (b.getAttribute('data-label-light') || 'Switch to light theme') : (b.getAttribute('data-label-dark') || 'Switch to dark theme'));
  });
}
var themingN = 0;
function applyTheme(t){
  var n = ++themingN;
  root.classList.add('theming');
  requestAnimationFrame(function(){ requestAnimationFrame(function(){ if (n === themingN) { root.classList.remove('theming'); } }); });
  root.setAttribute('data-theme', t);
  if (meta) { meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--surface').trim()); }
  themeLabel();
  document.dispatchEvent(new CustomEvent('themechange', {detail: {theme: t}}));
}
/* the new theme opens as a circle from the button that was pressed */
function switchTheme(t, from){
  if (reduce || !from || !document.startViewTransition) { applyTheme(t); return; }
  var r = from.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
  var far = Math.ceil(Math.sqrt(Math.pow(Math.max(x, window.innerWidth - x), 2) + Math.pow(Math.max(y, window.innerHeight - y), 2)));
  var at = ' at ' + x.toFixed(1) + 'px ' + y.toFixed(1) + 'px)';
  var clip = ['circle(0px' + at, 'circle(' + far + 'px' + at];
  if (M && M.animateView) {
    M.animateView(function(){ applyTheme(t); }, {duration: 0.6, ease: [0.22, 1, 0.36, 1]}).new({clipPath: clip});
  } else {
    document.startViewTransition(function(){ applyTheme(t); }).ready.then(function(){
      root.animate({clipPath: clip}, {duration: 600, easing: 'cubic-bezier(.22,1,.36,1)', pseudoElement: '::view-transition-new(root)'});
    }).catch(function(){});
  }
}
function setTheme(t, from){
  if (t !== 'light' && t !== 'dark') { return; }
  try { localStorage.setItem(key, t); } catch (err) {}
  if (t !== themeNow()) { switchTheme(t, from); }
}
if (!root.getAttribute('data-theme')) { root.setAttribute('data-theme', saved() || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light')); }
list('[data-theme-toggle]').forEach(function(b){
  b.addEventListener('click', function(){ setTheme(themeNow() === 'dark' ? 'light' : 'dark', b); });
});
if (window.matchMedia) {
  var mq = window.matchMedia('(prefers-color-scheme: dark)');
  if (mq.addEventListener) { mq.addEventListener('change', function(e){ if (!saved()) { applyTheme(e.matches ? 'dark' : 'light'); } }); }
}
themeLabel();
if (meta) { meta.setAttribute('content', getComputedStyle(root).getPropertyValue('--surface').trim()); }

/* ---------- segmented picker ---------- */
var picks = list('.opts').map(function(el){
  var ind = document.createElement('div');
  ind.className = 'opts-ind'; ind.setAttribute('aria-hidden', 'true');
  el.appendChild(ind);
  return {el: el, ind: ind};
});
function fillPick(g){
  g.ind.textContent = '';
  list('label > span', g.el).forEach(function(s){ var c = document.createElement('span'); c.textContent = s.textContent; g.ind.appendChild(c); });
}
function movePick(g, jump){
  var inp = g.el.querySelector('input:checked'), ind = g.ind, was = ind.classList.contains('on');
  if (g.anim) { g.anim.stop(); g.anim = null; }
  if (!inp) { ind.classList.remove('on'); ind.style.opacity = ''; return; }
  var o = g.el.getBoundingClientRect(), c = inp.parentNode.getBoundingClientRect(), fx = function(v){ return Math.max(0, Math.round(v * 100) / 100); };
  var x = fx(c.left - o.left), y = fx(c.top - o.top), r = fx(o.right - c.right), b = fx(o.bottom - c.bottom);
  var clip = 'inset(' + y + 'px ' + r + 'px ' + b + 'px ' + x + 'px round 999px)';
  if (M && !jump) {
    if (was) { g.anim = M.animate(ind, {clipPath: clip}, {type: 'spring', bounce: 0.15, visualDuration: 0.3}); }
    else {
      var from = 'inset(' + (y + 8) + 'px ' + (r + 14) + 'px ' + (b + 8) + 'px ' + (x + 14) + 'px round 999px)';
      g.anim = M.animate(ind, {clipPath: [from, clip], opacity: [0, 1]}, {type: 'spring', bounce: 0.25, visualDuration: 0.25});
    }
  } else {
    /* no animation: place it in one step */
    if (!was || jump) { ind.style.transition = 'none'; }
    ind.style.clipPath = clip; ind.style.opacity = '';
    if (!was || jump) { void ind.offsetWidth; ind.style.transition = ''; }
  }
  ind.classList.add('on');
}
picks.forEach(function(g){
  fillPick(g); movePick(g, true);
  g.el.addEventListener('change', function(){ movePick(g); });
  var form = g.el.closest('form');
  if (form) { form.addEventListener('reset', function(){ setTimeout(function(){ movePick(g, true); }, 0); }); }
});
function refresh(){ picks.forEach(function(g){ fillPick(g); movePick(g, true); }); themeLabel(); }
window.addEventListener('resize', function(){ picks.forEach(function(g){ movePick(g, true); }); });
if (document.fonts && document.fonts.ready) { document.fonts.ready.then(function(){ picks.forEach(function(g){ movePick(g, true); }); }); }

/* ---------- springs: presses, hovers, entrance, reveals, nav pill ---------- */
if (M) {
  var pressIn = {type: 'spring', bounce: 0, visualDuration: 0.1}, pressOut = {type: 'spring', bounce: 0.25, visualDuration: 0.25};
  var lift = {type: 'spring', bounce: 0.2, visualDuration: 0.25}, rise = {type: 'spring', bounce: 0, visualDuration: 0.45};
  M.press('.btn, .theme, a.card, .opts label, [data-press]', function(el){
    M.animate(el, {scale: 0.97}, pressIn);
    return function(){ M.animate(el, {scale: 1}, pressOut); };
  });
  M.hover('a.card, [data-lift]', function(el){
    M.animate(el, {y: -4}, lift);
    return function(){ M.animate(el, {y: 0}, lift); };
  });

  var hide = function(els){ for (var i = 0; i < els.length; i++) { els[i].style.opacity = 0; } return els; };
  var below = function(el){ return el.getBoundingClientRect().top >= window.innerHeight; };
  var navEl = document.querySelector('.nav');
  var enter = [];
  list('[data-enter]').forEach(function(box){ enter = enter.concat(hide(Array.prototype.slice.call(box.children))); });
  if (navEl) { navEl.style.opacity = 0; }
  root.classList.remove('pre');
  if (navEl) { M.animate(navEl, {opacity: [0, 1], y: [-12, 0]}, rise); }
  if (enter.length) { M.animate(enter, {opacity: [0, 1], y: [16, 0], filter: ['blur(6px)', 'blur(0px)']}, {type: 'spring', bounce: 0, visualDuration: 0.45, delay: M.stagger(0.05, {startDelay: 0.05})}); }
  list('[data-reveal]').forEach(function(el){
    if (!below(el)) { return; }
    el.style.opacity = 0;
    M.inView(el, function(){ M.animate(el, {opacity: [0, 1], y: [24, 0]}, rise); }, {amount: 0.12});
  });
  list('[data-reveal-group]').forEach(function(group){
    if (!below(group)) { return; }
    var kids = hide(Array.prototype.slice.call(group.children));
    M.inView(group, function(){ M.animate(kids, {opacity: [0, 1], y: [16, 0]}, {type: 'spring', bounce: 0, visualDuration: 0.4, delay: M.stagger(0.05)}); }, {amount: 0.2});
  });

  var navBox = document.querySelector('.nav nav');
  var navLinks = navBox ? list('a:not(.btn)', navBox) : [];
  if (navLinks.length) {
    var navInd = document.createElement('i'), navHover = null, navT = 0, navOn = false;
    navInd.className = 'nav-ind'; navBox.insertBefore(navInd, navBox.firstChild);
    var navMove = function(jump){
      var a = navHover || navBox.querySelector('a[aria-current]:not(.btn)');
      if (!a || !a.offsetWidth) { if (navOn) { navOn = false; M.animate(navInd, {opacity: 0}, {duration: 0.15}); } return; }
      var o = navBox.getBoundingClientRect(), c = a.getBoundingClientRect();
      var clip = 'inset(' + (c.top - o.top).toFixed(2) + 'px ' + (o.right - c.right).toFixed(2) + 'px ' + (o.bottom - c.bottom).toFixed(2) + 'px ' + (c.left - o.left).toFixed(2) + 'px round 999px)';
      if (navOn && !jump) { M.animate(navInd, {clipPath: clip}, {type: 'spring', bounce: 0.15, visualDuration: 0.3}); }
      else { M.animate(navInd, {clipPath: clip}, {duration: 0}); if (!navOn) { M.animate(navInd, {opacity: 1}, {duration: 0.15}); } }
      navOn = true;
    };
    M.hover(navLinks, function(el){
      clearTimeout(navT); navHover = el; navMove();
      return function(){ if (navHover === el) { navHover = null; navT = setTimeout(navMove, 90); } };
    });
    window.addEventListener('resize', function(){ navMove(true); });
    navMove(true);
  }
} else {
  root.classList.remove('pre');
}

window.HouseStyle = {theme: themeNow, setTheme: setTheme, refresh: refresh, motion: !!M};
})();
