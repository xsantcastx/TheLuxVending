/* TheLuxVending model for the house-style 3D stage (kit 1.2.0): four little shops side by side,
   each showing one of the items where it would earn: an ATM in a corner store, a claw machine in a
   diner, a vending machine in a gym, a pool table in a bar. Built in code; shop names are generic.

   Units: about 1 unit = 1 metre. The shops run along x on one long plinth, open toward +z:
   corner store (x -6.1 to -3.2), diner (-3.2 to -0.3), gym (-0.3 to 2.6), bar (2.6 to 6.1).
   ATM at x = -5.35, claw machine at x = -2.25, vending machine at x = 0.45 (all z = -0.75),
   pool table at x = 4.35, z = 0.1.

   What this model does, by chapter:
     0  all three machines, closed                       (camera only)
     1  ATM: the cash-vault door swings open             (a part turns on a hinge)
     2  claw machine: the glass hood lifts away          (a shell lifts, fades)
     3  vending machine: the glass door swings open      (a part turns on a hinge)
     4  pool table: the balls and cue arrive             (things arrive one after another)
     5  your corner: a green outline marks the floor each item needs   (mark)
   Hotspots (s.on(id) runs 0 to 1 while that part is in close-up):
     atm-screen   the screen changes to "Take your cash" and a note slides out of the dispenser
     claw         the claw drops into the prizes and closes
     drinks       a can rolls off the bottom shelf into the pickup tray
     coin-slot    a coin drops into the slot and the slide pushes home
   Everything is set from f and s alone, so scrolling back plays it in reverse. */
window.luxMachines = function(k){
  var T3 = k.T3, m = k.mat, box = k.box, cyl = k.cyl, ball = k.ball, ss = k.ss;
  var ROW = -0.75, AX = -5.35, CX = -2.25, VX = 0.45, PX = 4.35, PZ0 = 0.1;
  /* one long plinth for the four shops */
  box(k.root, 12.5, 0.3, 3.0, m.stone, 0, -0.15, 0, 0.05).userData.keep = true;
  box(k.root, 12.8, 0.14, 3.3, m.stoneDark, 0, -0.37, 0, 0.05).userData.keep = true;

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
  var atm = k.group(k.root, AX, 0, ROW);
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
  var cashScreen = sign(atm, 0.3, 0.21, 512, 360, function(c, w, h){
    var g = c.createLinearGradient(0, 0, w, h); g.addColorStop(0, '#0b3d2e'); g.addColorStop(1, '#0f6b4f');
    c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.textAlign = 'center'; c.fillStyle = '#fff'; c.font = '600 44px ' + FONT; c.fillText('Take your cash', w / 2, h * 0.42);
    c.fillStyle = 'rgba(255,255,255,.75)'; c.font = '400 28px ' + FONT; c.fillText('Thank you', w / 2, h * 0.58);
    c.fillStyle = '#34d399'; c.fillRect(w / 2 - 70, h * 0.7, 140, 10);
  }, true, 0, 1.57, FZ + 0.012);
  cashScreen.material.transparent = true; cashScreen.material.opacity = 0; cashScreen.visible = false;
  var bill = k.group(atm, 0, 1.075, FZ - 0.02);
  box(bill, 0.15, 0.004, 0.11, k.S({color: k.C('#9fc7a8'), roughness: 0.9}), 0, 0, 0.055, 0);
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
  var claw = k.group(k.root, CX, 0, ROW);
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
  var grab = k.group(claw, 0.05, BH + GH - 0.05, 0.02), fingers = [];
  var cable = cyl(grab, 0.004, 0.004, 1, m.chrome, 0, 0, 0, 8);
  var head = k.group(grab, 0, -0.26, 0);
  cyl(head, 0.04, 0.045, 0.06, m.chrome, 0, 0, 0, 24);
  for (var q = 0; q < 3; q++) {
    var arm = k.group(head, 0, -0.03, 0);
    arm.rotation.y = q * Math.PI * 2 / 3;
    var finger = box(arm, 0.012, 0.12, 0.012, m.chrome, 0.04, -0.05, 0, 0);
    finger.rotation.z = 0.35; fingers.push(finger);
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
  var vend = k.group(k.root, VX, 0, ROW);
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
  /* the can that drops when the drinks are in close-up: it stands at the front of the second shelf */
  var dropCan = k.group(vend, -IW / 2 + 0.04 + 3.5 * (IW - 0.08) / 7, 0.3 + rowH + 0.087, 0.15);
  cyl(dropCan, 0.032, 0.032, 0.15, k.S({color: k.C('#c8473f'), roughness: 0.3, metalness: 0.5}), 0, 0, 0, 20);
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

  /* ================= Pool table: 7 ft coin-op, 84 x 47 x 32 in, dark wood, green cloth ================= */
  var L = 2.13, WD = 1.19, TH = 0.81;
  var pool = k.group(k.root, PX, 0, PZ0);
  var wood = k.S({color: k.C('#4a3426'), roughness: 0.55});
  var woodDark = k.S({color: k.C('#36261c'), roughness: 0.5});
  var cloth = k.S({color: k.C('#2f6b45'), roughness: 1});
  box(pool, L - 0.1, 0.3, WD - 0.1, wood, 0, 0.58, 0, 0.02);                          /* cabinet */
  box(pool, L - 0.24, 0.02, WD - 0.24, cloth, 0, TH - 0.045, 0, 0);                   /* playing surface */
  [-1, 1].forEach(function(s){
    box(pool, L, 0.08, 0.12, woodDark, 0, TH - 0.04, s * (WD / 2 - 0.06), 0.02);      /* long rails */
    box(pool, 0.12, 0.08, WD - 0.24, woodDark, s * (L / 2 - 0.06), TH - 0.04, 0, 0.02); /* short rails */
    box(pool, L - 0.4, 0.035, 0.03, cloth, 0, TH - 0.02, s * (WD / 2 - 0.135), 0.008); /* cushions */
    box(pool, 0.03, 0.035, WD - 0.4, cloth, s * (L / 2 - 0.135), TH - 0.02, 0, 0.008);
  });
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(function(c){
    cyl(pool, 0.075, 0.075, 0.085, m.chrome, c[0] * (L / 2 - 0.06), TH - 0.04, c[1] * (WD / 2 - 0.06), 28);   /* chrome corners */
    cyl(pool, 0.05, 0.05, 0.01, m.rubber, c[0] * (L / 2 - 0.13), TH - 0.03, c[1] * (WD / 2 - 0.13), 24);       /* pockets */
    box(pool, 0.17, 0.42, 0.17, wood, c[0] * (L / 2 - 0.24), 0.24, c[1] * (WD / 2 - 0.2), 0.02);               /* legs */
    cyl(pool, 0.055, 0.06, 0.03, m.chrome, c[0] * (L / 2 - 0.24), 0.015, c[1] * (WD / 2 - 0.2), 24);           /* chrome feet */
  });
  [-1, 1].forEach(function(s){ cyl(pool, 0.05, 0.05, 0.01, m.rubber, 0, TH - 0.03, s * (WD / 2 - 0.11), 24); });
  box(pool, 0.24, 0.09, 0.04, m.chrome, L / 2 - 0.45, 0.62, WD / 2 - 0.03, 0.01);        /* coin mechanism */
  box(pool, 0.04, 0.012, 0.012, m.rubber, L / 2 - 0.5, 0.64, WD / 2 - 0.008, 0);
  var slide = k.group(pool, L / 2 - 0.4, 0.6, WD / 2 + 0.02);
  box(slide, 0.13, 0.035, 0.14, m.chrome, 0, 0, 0.05, 0.008);
  box(slide, 0.1, 0.06, 0.025, black, 0, 0, 0.125, 0.008);
  var coin = cyl(pool, 0.02, 0.02, 0.004, k.S({color: k.C('#c9b26a'), roughness: 0.3, metalness: 0.9}), L / 2 - 0.5, 0.72, WD / 2 + 0.05, 20);
  coin.rotation.x = Math.PI / 2;
  box(pool, 0.02, 0.12, 0.3, gloss, -L / 2 + 0.04, 0.55, 0, 0.01);                       /* ball return */
  cyl(pool, 0.015, 0.015, 0.01, m.chrome, L / 2 - 0.2, 0.5, WD / 2 - 0.045, 16).rotation.x = Math.PI / 2;  /* cash box lock */
  /* the rack: 15 balls in a triangle, the cue ball and a cue. They arrive in chapter 4. */
  var BR = 0.0286, top = TH - 0.035 + BR;
  var cols = ['#e8c34a', '#3d5fb0', '#c8473f', '#6b4c9a', '#e0823c', '#3f8a5c', '#7a2e2e', '#1a1a1a'];
  var rack = [], n = 0;
  for (var row = 0; row < 5; row++) {
    for (var j = 0; j <= row; j++) {
      var bg = k.group(pool, 0.45 + row * BR * 1.75, top, (j - row / 2) * BR * 2.02);
      var c = n === 4 ? '#1a1a1a' : cols[n % 7];
      ball(bg, BR, k.S({color: k.C(c), roughness: 0.2}), 0, 0, 0);
      rack.push(bg); n++;
    }
  }
  var cueBall = k.group(pool, -0.5, top, 0);
  ball(cueBall, BR, m.ceramic, 0, 0, 0);
  rack.push(cueBall);
  var cue = k.group(pool, -0.15, TH + 0.02, 0.32);
  var stick = cyl(cue, 0.006, 0.014, 1.45, wood, 0, 0, 0, 16);
  stick.rotation.z = Math.PI / 2; cue.rotation.y = 0.12;
  rack.push(cue);

  /* ================= The shops ================= */
  function shop(x0, x1, floorDraw, wallHex, title, signBg, signInk, signX){
    var w = x1 - x0, cx = (x0 + x1) / 2;
    var fl = box(k.root, w - 0.04, 0.02, 2.7, k.S({map: k.tex(256, 256, floorDraw, w / 0.9, 3), roughness: 0.8}), cx, -0.005, 0, 0);
    fl.castShadow = false;
    var wall = box(k.root, w, 2.3, 0.08, k.S({color: k.C(wallHex), roughness: 0.9}), cx, 1.15, -1.34, 0.01);
    wall.castShadow = false;
    sign(k.root, 1.3, 0.28, 520, 112, function(c, cw, ch){
      c.fillStyle = signBg; c.fillRect(0, 0, cw, ch);
      c.fillStyle = signInk; c.font = '700 60px ' + FONT; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText(title, cw / 2, ch / 2 + 3);
    }, false, signX, 2.0, -1.295);
  }
  function tiles(a, b, n){ return function(c, w, h){ var q = w / n; for (var i = 0; i < n; i++) { for (var j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? a : b; c.fillRect(i * q, j * q, q, q); } } }; }
  shop(-6.1, -3.2, function(c, w, h){ c.fillStyle = '#e6e6e1'; c.fillRect(0, 0, w, h); c.strokeStyle = '#cfcfc8'; c.lineWidth = 4; c.strokeRect(0, 0, w, h); },
       '#dfe6e8', 'CORNER STORE', '#047857', '#ffffff', -4.2);
  shop(-3.2, -0.3, tiles('#2b2f2e', '#f2efe8', 4), '#efe5d2', 'DINER', '#b23a32', '#fff6e8', -1.1);
  shop(-0.3, 2.6, function(c, w, h){ c.fillStyle = '#3a3f3d'; c.fillRect(0, 0, w, h); for (var i = 0; i < 900; i++) { c.fillStyle = k.rnd() > 0.5 ? '#454b48' : '#323634'; c.fillRect(k.rnd() * w, k.rnd() * h, 3, 3); } },
       '#c9cecb', 'GYM', '#1c1f22', '#34d399', 1.75);
  shop(2.6, 6.1, function(c, w, h){ for (var i = 0; i < 4; i++) { c.fillStyle = ['#7a5238', '#6c4831', '#83593d', '#714b33'][i]; c.fillRect(0, i * h / 4, w, h / 4); } c.fillStyle = 'rgba(0,0,0,.25)'; for (var j = 1; j < 4; j++) { c.fillRect(0, j * h / 4 - 1, w, 2); } },
       '#5a302b', 'BAR & BILLIARDS', '#1c1f22', '#f2c46d', 3.35);
  /* low dividers between the shops, and at both ends */
  var divMat = k.S({color: k.C('#f3f3f0'), roughness: 0.6});
  [-6.1, -3.2, -0.3, 2.6, 6.1].forEach(function(x){ var d = box(k.root, 0.08, 2.3, 1.3, divMat, x, 1.15, -0.69, 0.01); d.castShadow = false; d.userData.keep = true; });

  /* corner store: a shelf of goods and a counter with a till */
  var store = k.group(k.root, -4.2, 0, -1.05);
  box(store, 1.0, 1.55, 0.06, divMat, 0, 0.78, -0.17, 0.01);
  var goods = ['#e0823c', '#3d5fb0', '#c8473f', '#e8c34a', '#3f8a5c', '#f3f3f0'];
  [0.12, 0.5, 0.88, 1.26].forEach(function(y, r){
    box(store, 1.0, 0.03, 0.36, divMat, 0, y, 0, 0.005);
    for (var q = 0; q < 6; q++) { box(store, 0.13, 0.2 + ((q + r) % 3) * 0.04, 0.22, k.S({color: k.C(goods[(q + r * 2) % 6]), roughness: 0.6}), -0.41 + q * 0.165, y + 0.13, 0.02, 0.01); }
  });
  var counter = k.group(k.root, -4.05, 0, 0.55);
  box(counter, 1.0, 0.92, 0.5, k.S({color: k.C('#2f6b56'), roughness: 0.6}), 0, 0.46, 0, 0.02);
  box(counter, 1.06, 0.04, 0.56, m.marble, 0, 0.94, 0, 0.01);
  box(counter, 0.3, 0.16, 0.26, black, 0.25, 1.04, 0, 0.02);

  /* diner: a booth with a table */
  var vinyl = k.S({color: k.C('#b23a32'), roughness: 0.5});
  var booth = k.group(k.root, -1.15, 0, -0.35);
  box(booth, 0.8, 0.04, 0.62, m.marble, 0, 0.74, 0, 0.01);
  cyl(booth, 0.03, 0.03, 0.72, m.chrome, 0, 0.36, 0, 16);
  cyl(booth, 0.2, 0.2, 0.02, m.chrome, 0, 0.01, 0, 24);
  [-1, 1].forEach(function(s){
    box(booth, 0.8, 0.12, 0.42, vinyl, 0, 0.42, s * 0.55, 0.04);
    box(booth, 0.8, 0.36, 0.38, m.dark, 0, 0.18, s * 0.55, 0.02);
    box(booth, 0.8, 0.55, 0.1, vinyl, 0, 0.75, s * 0.78, 0.04);
  });
  ball(booth, 0.06, m.ceramic, 0.15, 0.8, 0.1);
  cyl(booth, 0.035, 0.03, 0.14, k.S({color: k.C('#c8473f'), roughness: 0.4}), -0.2, 0.83, -0.05, 16);

  /* gym: a mirror, a dumbbell rack and a bench */
  var gym = k.group(k.root, 1.75, 0, -1.0);
  box(gym, 1.1, 1.2, 0.02, m.chrome, 0, 1.25, -0.29, 0.005).castShadow = false;
  box(gym, 1.0, 0.06, 0.32, black, 0, 0.5, 0, 0.01);
  box(gym, 1.0, 0.06, 0.32, black, 0, 0.22, 0, 0.01);
  [-0.47, 0.47].forEach(function(x){ box(gym, 0.05, 0.56, 0.3, black, x, 0.28, 0, 0.01); });
  [0.56, 0.28].forEach(function(y, r){
    for (var q = 0; q < 4; q++) {
      var db = k.group(gym, -0.33 + q * 0.22, y, 0);
      var bar = cyl(db, 0.012, 0.012, 0.22, m.chrome, 0, 0, 0, 12); bar.rotation.x = Math.PI / 2;
      [-1, 1].forEach(function(s){ var hd = cyl(db, 0.05 - r * 0.005 + q * 0.004, 0.05 - r * 0.005 + q * 0.004, 0.06, m.rubber, 0, 0, s * 0.09, 6); hd.rotation.x = Math.PI / 2; });
    }
  });
  var bench = k.group(k.root, 1.65, 0, 0.35);
  box(bench, 0.3, 0.08, 1.0, m.rubber, 0, 0.45, 0, 0.03);
  [-0.38, 0.38].forEach(function(z){ box(bench, 0.26, 0.41, 0.06, m.metal, 0, 0.2, z, 0.01); });

  /* bar: a back bar with bottles, and a lamp over the table */
  var bar = k.group(k.root, 4.35, 0, -1.1);
  box(bar, 2.2, 0.95, 0.4, wood, 0, 0.475, 0, 0.02);
  box(bar, 2.26, 0.04, 0.44, m.marble, 0, 0.97, 0, 0.01);
  var bottleCols = ['#3f7a4e', '#8a5a2b', '#c9d6d2', '#6b2f2b', '#d9b35a'];
  [1.4, 1.75].forEach(function(y, r){
    box(bar, 2.0, 0.03, 0.2, woodDark, 0, y, -0.1, 0.005);
    for (var q = 0; q < 12; q++) {
      var bm = k.S({color: k.C(bottleCols[(q + r) % 5]), roughness: 0.15, metalness: 0.1});
      cyl(bar, 0.035, 0.035, 0.18, bm, -0.9 + q * 0.165, y + 0.105, -0.1, 12);
      cyl(bar, 0.012, 0.02, 0.06, bm, -0.9 + q * 0.165, y + 0.22, -0.1, 10);
    }
  });
  var lamp = k.group(k.root, PX, 0, PZ0);
  [-0.35, 0.35].forEach(function(x){ cyl(lamp, 0.004, 0.004, 0.45, m.dark, x, 2.08, 0, 6); });
  box(lamp, 1.1, 0.1, 0.26, k.S({color: k.C('#2f6b45'), roughness: 0.5}), 0, 1.82, 0, 0.03);
  box(lamp, 1.0, 0.01, 0.2, glow('#fff2d6'), 0, 1.765, 0, 0).castShadow = false;

  /* ================= Your corner: the footprints ================= */
  var markMat = k.S({color: k.C('#047857'), roughness: 0.8, transparent: true, opacity: 0, depthWrite: false});
  var marks = [[AX, 0.82, 0.76, ROW + 0.03], [CX, 0.86, 1.0, ROW + 0.06], [VX, 0.96, 0.92, ROW + 0.02], [PX, L + 0.16, WD + 0.16, PZ0]].map(function(f){
    /* an outline of the floor the item needs, not a filled patch */
    var mk = k.group(k.root, f[0], 0.012, f[3]), t = 0.035, w = f[1] + 0.12, d = f[2] + 0.12;
    [[w, t, 0, d / 2], [w, t, 0, -d / 2], [t, d, w / 2, 0], [t, d, -w / 2, 0]].forEach(function(e){
      var edge = k.put(mk, new T3.PlaneGeometry(e[0], e[1]), markMat, e[2], 0, e[3]);
      edge.rotation.x = -Math.PI / 2; edge.castShadow = false;
    });
    mk.visible = false;
    return mk;
  });

  /* ================= One shop at a time ================= */
  /* Everything on the plinth belongs to the shop it stands in, except the plinth, the dividers and the
     outlines. In chapters 1 to 4 the other shops fade away, so each item is seen in its own shop. */
  var SHOPX = [-3.2, -0.3, 2.6];
  var shopParts = [[], [], [], []], shopMats = [[], [], [], []], shopMeshes = [[], [], [], []];
  var ops = [1, 1, 1, 1];
  var calm = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var lin = function(a, b, v){ return k.clamp((v - a) / (b - a), 0, 1); };
  /* a door swings a little past open and settles back */
  function settle(t){ if (calm || t <= 0 || t >= 1) { return k.ss(0, 1, t); } var u = t - 1; return 1 + 2.2 * u * u * u + 1.2 * u * u; }
  /* a ball falls, lands and hops once */
  function bounce(t){ if (calm) { return k.ss(0, 1, t); } if (t < 0.72) { var q = t / 0.72; return q * q; } return 1 - 0.07 * Math.sin(Math.PI * (t - 0.72) / 0.28); }
  function underHood(o){ for (var a = o; a; a = a.parent) { if (a === hood) { return true; } } return false; }
  k.root.children.forEach(function(ch){
    if (ch.userData.keep || marks.indexOf(ch) >= 0) { return; }
    var x = ch.position.x, i = x < SHOPX[0] ? 0 : x < SHOPX[1] ? 1 : x < SHOPX[2] ? 2 : 3;
    shopParts[i].push(ch);
    ch.userData.py = ch.position.y;
    var seen = {};
    ch.traverse(function(o){
      if (!o.isMesh || underHood(o)) { return; }
      o.userData.cast = o.castShadow;
      shopMeshes[i].push(o);
      o.material = [].concat(o.material).map(function(mt){
        if (!seen[mt.uuid]) { var c = mt.clone(); c.userData = {o: mt.transparent ? mt.opacity : 1, t: mt.transparent}; seen[mt.uuid] = c; shopMats[i].push(c); }
        return seen[mt.uuid];
      });
      if (o.material.length === 1) { o.material = o.material[0]; }
    });
  });
  /* a shop that is leaving sinks into the plinth as it fades; the next one rises out of it */
  function shopOpacity(i, op){
    var j, mats = shopMats[i], parts = shopParts[i], meshes = shopMeshes[i], drop = calm ? 0 : (1 - op) * (1 - op) * 0.9, cast = op > 0.6;
    for (j = 0; j < mats.length; j++) { mats[j].opacity = op * mats[j].userData.o; mats[j].transparent = op < 0.999 || mats[j].userData.t; }
    for (j = 0; j < parts.length; j++) { parts[j].visible = op > 0.01; parts[j].position.y = parts[j].userData.py - drop; }
    for (j = 0; j < meshes.length; j++) { meshes[j].castShadow = cast && meshes[j].userData.cast; }
  }

  return {
    height: 2.4,
    /* narrow screens: frame all four shops in the overview, one shop in its chapter */
    fit: function(f){ var close = ss(0.2, 0.8, f) * (1 - ss(4.2, 4.8, f)); return {w: 12.8 - 9.2 * close, h: 2.6}; },
    update: function(f, s){
      var hs = s || {on: function(){ return 0; }};
      /* chapter 1: the vault door swings open, and closes again on the way to chapter 2 */
      vault.rotation.y = -1.85 * settle(lin(0.3, 0.95, f)) * (1 - ss(1.4, 1.9, f));
      /* chapter 2: the hood lifts up and back, thinning as it goes; it returns on the way to chapter 3 */
      var up = settle(lin(1.3, 1.95, f)) * (1 - ss(2.4, 2.9, f));
      hood.position.set(0, up * 1.4, -up * 1.1);
      /* the other shops fade away while a shop has its chapter */
      var iso = ss(0.3, 0.8, f) * (1 - ss(4.2, 4.7, f));
      for (var si = 0; si < 4; si++) { ops[si] = 1 - iso * ss(0.55, 0.95, Math.abs(f - (si + 1))); shopOpacity(si, ops[si]); }
      fadeHood((1 - ss(0.45, 0.9, Math.min(1, up))) * ops[1]);
      /* chapter 3: the glass door swings open; it closes on the way to chapter 4 */
      door.rotation.y = 1.75 * settle(lin(2.3, 2.95, f)) * (1 - ss(3.4, 3.9, f));
      /* chapter 4: the balls drop onto the table one after another, then the cue */
      rack.forEach(function(g, i){
        var t = lin(3.2 + i * 0.018, 3.55 + i * 0.018, f);
        g.visible = t > 0.001; g.position.y = g.userData.y0 + 0.9 * (1 - bounce(t)); g.scale.setScalar(Math.max(0.001, Math.min(1, t * 4)));
      });
      /* chapter 5: an outline marks the floor each item needs */
      var mk = ss(4.4, 4.95, f);
      markMat.opacity = 0.95 * mk;
      marks.forEach(function(x){ x.visible = mk > 0.01; });

      /* hotspots */
      var a = hs.on('atm-screen');
      cashScreen.visible = a > 0.01; cashScreen.material.opacity = ss(0, 0.5, a);
      bill.position.z = FZ - 0.02 + 0.1 * ss(0.3, 1, a);
      var c = hs.on('claw'), drop = ss(0, 0.6, c), shut = ss(0.6, 1, c);
      head.position.y = -0.26 - 0.24 * drop;
      cable.scale.y = 0.26 + 0.24 * drop; cable.position.y = -cable.scale.y / 2;
      for (var fi = 0; fi < 3; fi++) { fingers[fi].rotation.z = 0.35 - 0.3 * shut; }
      var d = hs.on('drinks'), roll = ss(0, 0.35, d), fall = ss(0.35, 1, d);
      dropCan.position.set(-IW / 2 + 0.04 + 3.5 * (IW - 0.08) / 7, 0.3 + rowH + 0.087 - (rowH + 0.05) * fall * fall, 0.15 + 0.08 * roll + 0.03 * fall);
      dropCan.rotation.x = 1.3 * fall;
      var p = hs.on('coin-slot'), coinIn = ss(0, 0.45, p), push = ss(0.4, 0.8, p);
      coin.position.y = 0.72 - 0.08 * coinIn; coin.visible = p > 0.01 && coinIn < 0.98;
      slide.position.z = WD / 2 + 0.02 - 0.11 * push;
    }
  };
};
