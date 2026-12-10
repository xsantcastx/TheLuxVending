/* TheLuxVending model for the house-style 3D stage (kit 1.1.0): the three machines on one base.
   Built in code from the product photos. Signs use the brand green instead of the makers' logos.

   Units: about 1 unit = 1 metre. Left to right: ATM (x = -1.35), claw machine (x = 0),
   vending machine (x = 1.35). All face +z.

   What this model does, by chapter:
     0  all three machines, closed                       (camera only)
     1  ATM: the cash-vault door swings open             (a part turns on a hinge)
     2  claw machine: the glass hood lifts away          (a shell lifts, fades)
     3  vending machine: the glass door swings open      (a part turns on a hinge)
     4  your corner: each footprint lights up in green   (mark)
   Everything is set from f alone, so scrolling back plays it in reverse. */
window.luxMachines = function(k){
  var T3 = k.T3, m = k.mat, box = k.box, cyl = k.cyl, ball = k.ball, ss = k.ss;
  k.base(2.35, m.stone);

  var black = k.S({color: k.C('#1c1f22'), roughness: 0.42, metalness: 0.25});
  var gloss = k.S({color: k.C('#111315'), roughness: 0.18, metalness: 0.35});
  var grey = k.S({color: k.C('#4a4f55'), roughness: 0.6, metalness: 0.25});
  var glow = function(hex){ return new T3.MeshBasicMaterial({color: k.C(hex), toneMapped: false}); };
  var brandGlow = glow('#34d399');

  /* a flat picture drawn on a canvas, for screens and signs. Planes keep 0..1 texture coordinates. */
  function sign(parent, w, h, px, py, draw, lit, x, y, z){
    var t = k.tex(px, py, draw, 1, 1);
    var mat = lit ? new T3.MeshBasicMaterial({map: t, toneMapped: false}) : k.S({map: t, roughness: 0.4});
    var p = k.put(parent, new T3.PlaneGeometry(w, h), mat, x, y, z);
    p.castShadow = false;
    return p;
  }
  var FONT = 'Urbanist, Figtree, Arial, sans-serif';

  /* ================= ATM ================= */
  var atm = k.group(k.root, -1.35, 0, 0);
  /* pedestal: a hollow safe. Back, sides and top stay; the front is the vault door. */
  var PW = 0.44, PH = 0.95, PD = 0.42, PZ = -0.04, T = 0.025;
  box(atm, PW, PH, T, grey, 0, PH / 2, PZ - PD / 2 + T / 2, 0.006);
  [-1, 1].forEach(function(s){ box(atm, T, PH, PD, grey, s * (PW / 2 - T / 2), PH / 2, PZ, 0.006); });
  box(atm, PW, T, PD, grey, 0, T / 2, PZ, 0.004);
  /* inside the vault: two cash cassettes */
  box(atm, 0.3, 0.13, 0.3, m.metal, 0, 0.18, PZ - 0.02, 0.01);
  box(atm, 0.3, 0.13, 0.3, m.metal, 0, 0.34, PZ - 0.02, 0.01);
  [0.18, 0.34].forEach(function(y){ box(atm, 0.12, 0.02, 0.02, m.chrome, 0, y, PZ + 0.14, 0.006); });
  box(atm, PW - 2 * T, 0.02, PD - 2 * T, gloss, 0, 0.5, PZ, 0.004);
  /* the door, hinged on its left edge */
  var vault = k.group(atm, -PW / 2, 0, PZ + PD / 2);
  box(vault, PW, PH - 0.02, 0.035, grey, PW / 2, PH / 2, -0.005, 0.01);
  cyl(vault, 0.035, 0.035, 0.03, m.chrome, PW - 0.09, 0.55, 0.025, 28).rotation.x = Math.PI / 2;
  box(vault, 0.012, 0.05, 0.012, m.dark, PW - 0.09, 0.55, 0.045, 0.003);

  /* head unit */
  var HW = 0.58, HH = 0.92, HD = 0.5, FZ = HD / 2;
  box(atm, HW, HH, HD, black, 0, PH + HH / 2, 0, 0.05);
  box(atm, HW - 0.06, 0.42, 0.02, gloss, 0, 1.62, FZ, 0.01);
  sign(atm, 0.3, 0.075, 512, 128, function(c, w, h){
    c.fillStyle = '#047857'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.font = '700 84px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('A  T  M', w / 2, h / 2 + 4);
  }, true, 0, 1.77, FZ + 0.011);
  sign(atm, 0.3, 0.21, 512, 360, function(c, w, h){
    var g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0b3d2e'); g.addColorStop(1, '#0f6b4f');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '600 44px ' + FONT; c.fillText('Welcome', w / 2, h * 0.36);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '400 28px ' + FONT; c.fillText('Please insert your card', w / 2, h * 0.52);
    c.fillStyle = '#34d399'; c.fillRect(w / 2 - 48, h * 0.64, 96, 60);
  }, true, 0, 1.57, FZ + 0.011);
  for (var i = 0; i < 4; i++) { [-1, 1].forEach(function(s){ box(atm, 0.035, 0.022, 0.015, m.chrome, s * 0.19, 1.645 - i * 0.045, FZ + 0.012, 0.004); }); }
  box(atm, HW - 0.1, 0.07, 0.05, gloss, 0, 1.36, FZ + 0.01, 0.01);
  box(atm, 0.08, 0.008, 0.01, brandGlow, 0.13, 1.36, FZ + 0.036, 0);
  var shelf = box(atm, HW - 0.08, 0.02, 0.16, gloss, 0, 1.24, FZ + 0.03, 0.006);
  shelf.rotation.x = 0.35;
  var keys = sign(shelf, 0.12, 0.085, 240, 170, function(c, w, h){
    c.fillStyle = '#2b2e33'; c.fillRect(0, 0, w, h);
    for (var r = 0; r < 4; r++) { for (var q = 0; q < 4; q++) { c.fillStyle = '#cfd3d8'; c.fillRect(14 + q * 56, 10 + r * 40, 44, 30); } }
  }, false, 0, 0.011, 0);
  keys.rotation.x = -Math.PI / 2;
  box(atm, 0.32, 0.06, 0.04, gloss, 0, 1.07, FZ + 0.01, 0.01);
  box(atm, 0.26, 0.012, 0.012, m.rubber, 0, 1.07, FZ + 0.031, 0);

  /* ================= Claw machine ================= */
  var claw = k.group(k.root, 0, 0, 0);
  var W = 0.62, D = 0.62, BH = 0.95, GH = 0.8, RH = 0.1, TOP = BH + GH + RH;
  box(claw, W, BH, D, black, 0, BH / 2, 0, 0.02);
  [-1, 1].forEach(function(s){ box(claw, 0.02, BH, 0.02, brandGlow, s * (W / 2 - 0.004), BH / 2, D / 2 - 0.004, 0); });
  box(claw, W, 0.05, 0.16, black, 0, BH - 0.06, D / 2 + 0.06, 0.01);                 /* control ledge */
  box(claw, W, 0.012, 0.012, brandGlow, 0, BH - 0.085, D / 2 + 0.14, 0);
  cyl(claw, 0.008, 0.008, 0.06, m.chrome, -0.12, BH - 0.005, D / 2 + 0.07, 10);
  ball(claw, 0.022, m.ceramic, -0.12, BH + 0.03, D / 2 + 0.07);
  ball(claw, 0.025, brandGlow, 0.12, BH - 0.03, D / 2 + 0.07).scale.y = 0.5;
  box(claw, 0.2, 0.2, 0.02, gloss, -0.14, 0.42, D / 2 + 0.002, 0.01);                /* prize door */
  box(claw, 0.16, 0.012, 0.01, brandGlow, -0.14, 0.53, D / 2 + 0.012, 0);
  box(claw, 0.05, 0.09, 0.012, m.chrome, 0.12, 0.6, D / 2 + 0.006, 0.004);           /* coin and card slot */
  /* inside: the floor, the prizes and the claw stay when the hood lifts */
  box(claw, W - 0.06, 0.01, D - 0.06, m.paint, 0, BH + 0.005, 0, 0);
  var plush = ['#f3b6c9', '#f5dc8a', '#a9d8ee', '#f4c09c', '#cdb8ea', '#b9e2c3'].map(function(h){ return k.S({color: k.C(h), roughness: 1}); });
  for (var p = 0; p < 18; p++) {
    var r = 0.045 + k.rnd() * 0.03;
    ball(claw, r, plush[p % plush.length], (k.rnd() - 0.5) * (W - 0.16), BH + 0.01 + r * 0.8 + (p > 11 ? r * 1.2 : 0), (k.rnd() - 0.5) * (D - 0.16));
  }
  [-1, 1].forEach(function(s){ cyl(claw, 0.008, 0.008, GH, m.chrome, s * (W / 2 - 0.05), BH + GH / 2, -D / 2 + 0.05, 10); });
  box(claw, W - 0.08, 0.02, 0.02, m.chrome, 0, BH + GH - 0.04, -D / 2 + 0.05, 0.004);
  box(claw, 0.02, 0.02, D - 0.1, m.chrome, 0.05, BH + GH - 0.04, 0, 0.004);
  cyl(claw, 0.004, 0.004, 0.24, m.chrome, 0.05, BH + GH - 0.17, 0.02, 8);
  cyl(claw, 0.03, 0.035, 0.05, m.chrome, 0.05, BH + GH - 0.31, 0.02, 24);
  for (var q = 0; q < 3; q++) {
    var arm = k.group(claw, 0.05, BH + GH - 0.34, 0.02);
    arm.rotation.y = q * Math.PI * 2 / 3;
    box(arm, 0.008, 0.09, 0.008, m.chrome, 0.03, -0.04, 0, 0).rotation.z = 0.35;
  }
  /* the hood: corner posts, glass, roof, lights and topper sign. It lifts away as one piece. */
  var hood = k.group(claw, 0, 0, 0);
  var GY = BH + GH / 2;
  [-1, 1].forEach(function(s){
    box(hood, 0.024, GH + RH, 0.024, brandGlow, s * (W / 2 - 0.004), BH + (GH + RH) / 2, D / 2 - 0.004, 0);
    box(hood, 0.03, GH, 0.03, black, s * (W / 2 - 0.015), GY, -D / 2 + 0.015, 0.004);
  });
  var pane = function(w, x, z, ry){ var g = k.put(hood, new T3.PlaneGeometry(w, GH), m.glass, x, GY, z); g.rotation.y = ry; g.castShadow = false; };
  pane(W - 0.05, 0, D / 2 - 0.01, 0);
  pane(D - 0.05, -(W / 2 - 0.01), 0, Math.PI / 2);
  pane(D - 0.05, W / 2 - 0.01, 0, Math.PI / 2);
  sign(hood, W - 0.04, GH, 256, 330, function(c, w, h){
    c.fillStyle = '#111315'; c.fillRect(0, 0, w, h);
    c.strokeStyle = '#34d399'; c.lineWidth = 5;
    for (var n = 0; n < 14; n++) {
      var a = n / 14 * Math.PI * 2;
      c.beginPath(); c.moveTo(w / 2 + Math.cos(a) * 40, h / 2 + Math.sin(a) * 40); c.lineTo(w / 2 + Math.cos(a) * 300, h / 2 + Math.sin(a) * 300); c.stroke();
    }
  }, false, 0, GY, -D / 2 + 0.02);
  box(hood, W + 0.01, RH, D + 0.01, black, 0, BH + GH + RH / 2, 0, 0.015);
  box(hood, 0.06, 0.06, 0.04, black, 0, TOP + 0.03, 0, 0.004);
  box(hood, 0.5, 0.22, 0.04, black, 0, TOP + 0.17, 0, 0.015);
  sign(hood, 0.48, 0.2, 480, 200, function(c, w, h){
    c.fillStyle = '#111315'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#34d399'; c.shadowColor = '#34d399'; c.shadowBlur = 18;
    c.font = '800 110px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText('CLAW', w / 2, h / 2 + 6);
  }, true, 0, TOP + 0.17, 0.021);
  var fadeHood = k.fader(hood);

  /* ================= Vending machine ================= */
  var vend = k.group(k.root, 1.35, 0, 0);
  var VW = 0.72, VD = 0.66, VH = 1.72, VT = 0.04;
  /* body: back, sides, top and the kick plate */
  box(vend, VW, VH, VT, black, 0, VH / 2, -VD / 2 + VT / 2, 0.01);
  [-1, 1].forEach(function(s){ box(vend, VT, VH, VD - 0.04, black, s * (VW / 2 - VT / 2), VH / 2, -0.02, 0.01); });
  box(vend, VW, 0.3, VD - 0.04, black, 0, 0.15, -0.02, 0.01);
  for (var v = 0; v < 4; v++) { box(vend, VW - 0.1, 0.018, 0.01, m.rubber, 0, 0.06 + v * 0.05, VD / 2 - 0.035, 0); }
  box(vend, VW, 0.1, VD - 0.04, black, 0, VH - 0.05, -0.02, 0.01);
  /* lit inside: back panel, shelves, stock */
  var IW = VW - 2 * VT, IH = VH - 0.4, IY = 0.3 + IH / 2;
  var back = k.put(vend, new T3.PlaneGeometry(IW, IH), new T3.MeshBasicMaterial({color: k.C('#eef2f7'), toneMapped: false}), 0, IY, -VD / 2 + VT + 0.002);
  back.castShadow = false;
  var stock = [
    ['#e9eef5', 'bottle'], ['#2a2d31', 'can'], ['#7fa7d9', 'can'], ['#6b9bd1', 'box'], ['#e8c25a', 'bag']
  ];
  var rowH = IH / 5;
  stock.forEach(function(s, row){
    var y = 0.3 + row * rowH;
    box(vend, IW, 0.012, VD - 0.16, m.paint, 0, y + 0.006, -0.06, 0.002);
    var mat = k.S({color: k.C(s[0]), roughness: s[1] === 'can' ? 0.3 : 0.6, metalness: s[1] === 'can' ? 0.5 : 0.05});
    var n = s[1] === 'box' || s[1] === 'bag' ? 5 : 7;
    for (var c = 0; c < n; c++) {
      var x = -IW / 2 + 0.04 + (c + 0.5) * (IW - 0.08) / n;
      if (s[1] === 'bottle') { cyl(vend, 0.03, 0.03, 0.2, mat, x, y + 0.112, 0.08, 20); }
      else if (s[1] === 'can') { cyl(vend, 0.032, 0.032, 0.15, mat, x, y + 0.087, 0.08, 20); }
      else if (s[1] === 'box') { box(vend, 0.1, 0.17, 0.04, mat, x, y + 0.097, 0.08, 0.006); }
      else { box(vend, 0.1, 0.18, 0.05, mat, x, y + 0.102, 0.08, 0.02); }
    }
  });
  /* header sign */
  box(vend, VW + 0.01, 0.22, VD + 0.01, black, 0, VH + 0.11, 0, 0.015);
  sign(vend, VW - 0.02, 0.2, 600, 166, function(c, w, h){
    c.fillStyle = '#047857'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.textBaseline = 'middle';
    c.font = '800 96px ' + FONT; c.textAlign = 'right'; c.fillText('24H', w * 0.44, h / 2 + 4);
    c.font = '700 40px ' + FONT; c.textAlign = 'left'; c.fillText('SNACKS', w * 0.48, h * 0.36); c.fillText('& DRINKS', w * 0.48, h * 0.66);
  }, true, 0, VH + 0.11, VD / 2 + 0.006);
  /* the glass door, hinged on its right edge; the pay screen and handle are on the left */
  var door = k.group(vend, VW / 2, 0, VD / 2);
  var DW = VW, DH = VH - 0.3;
  box(door, 0.05, DH, 0.04, black, -0.025, 0.3 + DH / 2, -0.02, 0.006);
  box(door, 0.05, DH, 0.04, black, -DW + 0.025, 0.3 + DH / 2, -0.02, 0.006);
  box(door, DW, 0.05, 0.04, black, -DW / 2, 0.325, -0.02, 0.006);
  box(door, DW, 0.05, 0.04, black, -DW / 2, VH - 0.025, -0.02, 0.006);
  var glass = k.put(door, new T3.PlaneGeometry(DW - 0.09, DH - 0.09), m.glass, -DW / 2, 0.3 + DH / 2, -0.02);
  glass.castShadow = false;
  box(door, 0.08, 0.12, 0.03, black, -DW + 0.05, 1.1, 0.01, 0.008);
  sign(door, 0.06, 0.09, 120, 180, function(c, w, h){
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#047857'; c.beginPath(); c.arc(w / 2, h * 0.78, 18, 0, Math.PI * 2); c.fill();
    c.fillStyle = '#c9ced4';
    for (var r = 0; r < 3; r++) { for (var q = 0; q < 3; q++) { c.fillRect(16 + q * 32, 16 + r * 30, 24, 22); } }
  }, true, -DW + 0.05, 1.1, 0.026);
  box(door, 0.022, 0.42, 0.03, m.chrome, -DW + 0.03, 0.75, 0.01, 0.008);

  /* ================= Your corner: the footprints ================= */
  var markMat = k.S({color: k.C('#047857'), roughness: 0.8, transparent: true, opacity: 0, depthWrite: false});
  var marks = [[-1.35, 0.82, 0.76, 0.03], [0, 0.86, 1.0, 0.06], [1.35, 0.96, 0.92, 0.02]].map(function(f){
    var mk = k.put(k.root, new T3.PlaneGeometry(f[1], f[2]), markMat, f[0], 0.004, f[3]);
    mk.rotation.x = -Math.PI / 2; mk.castShadow = false; mk.visible = false;
    return mk;
  });

  return {
    height: 2.15,
    update: function(f){
      /* chapter 1: the vault door swings open, and closes again on the way to chapter 2 */
      vault.rotation.y = -1.85 * ss(0.3, 0.95, f) * (1 - ss(1.4, 1.9, f));
      /* chapter 2: the hood lifts up and back, thinning as it goes; it returns on the way to chapter 3 */
      var up = ss(1.3, 1.95, f) * (1 - ss(2.4, 2.9, f));
      hood.position.set(0, up * 1.4, -up * 1.1);
      fadeHood(1 - ss(0.45, 0.9, up));
      /* chapter 3: the glass door swings open; it closes on the way to chapter 4 */
      door.rotation.y = 1.75 * ss(2.3, 2.95, f) * (1 - ss(3.4, 3.9, f));
      /* chapter 4: each footprint fills with green */
      var mk = ss(3.4, 3.95, f);
      markMat.opacity = 0.8 * mk;
      marks.forEach(function(x){ x.visible = mk > 0.01; });
    }
  };
};
