/*
  exploded-assembly - a product that comes apart along its axis as the page scrolls and goes back together, with
  HTML labels pinned to its parts. For a device, a tool, a speaker, anything whose inside is the argument (how it is
  made, what is in it, why it lasts). Pin it in a track ([data-three-track], about 250svh): assembled, apart, held,
  back together.

  The object: a round room speaker, 10 cm across and 12 tall, made from its real parts (lathe profiles, sizes in cm):
  a rubber foot, a knit fabric shell (a heathered yarn drawn on a small canvas, colour and a faint bump), the battery
  pack (two dark cells in a round tray), the
  circuit board with its chips (one instanced draw), the driver (basket, surround, cone, dust cap, magnet), a
  frosted diffuser ring in the accent, the aluminium top with a touch ring cut into it. Assembled it is the product;
  apart it shows the order they go in.
  Light: the shared studio (key box upper left, rim strip, floor bounce) and one key light; a contact shadow that
  stays on the floor under the foot.

  Labels: elements inside the host with data-three-part="top | ring | driver | board | battery | shell | foot" are
  pinned beside that part (on the side the label is told with data-three-side="left|right", default right) and show
  once the parts are apart.

  Options (data-three-opts): color (the shell fabric; default a dark mix of the page's ground and ink), metal (the
  top; default a pale aluminium), spread (how far apart, 0.5-1.6), turn (degrees the object turns over the
  progress), hold ([from, to] progress it stays apart), shift (-0.4..0.4 of the width), tilt (degrees the camera
  looks down).

  Laptop frame budget, measured (renderer.info, host 760x820 at DPR 1.5): 27 draw calls (the diffuser's transmission draws the opaque parts once more), 71k triangles, 4 textures
  (environment cube, the knit 256 px as colour and bump, the shadow 256 px), under 4 MB.
*/

const PARTS = ['top', 'ring', 'driver', 'board', 'battery', 'shell', 'foot'];

export default {
  id: 'exploded-assembly',
  posterAt: 0,
  params: {
    color: { default: '' },
    metal: { default: '' },
    spread: { default: 1, min: 0.5, max: 1.6 },
    turn: { default: 50, min: 0, max: 360 },
    hold: { default: [0.42, 0.72] },
    shift: { default: 0, min: -0.4, max: 0.4 },
    tilt: { default: 24, min: 0, max: 50 },
  },

  async mount(ctx) {
    const { THREE, scene, opts, palette, kit } = ctx;
    const cm = 0.1;
    const dark = kit.isDark(palette.bg);
    scene.environment = kit.studioEnv(ctx, { warmth: 0.1 });
    const disposables = [scene.environment];
    const keep = (...xs) => { disposables.push(...xs); return xs[0]; };

    const V = (pts) => pts.map(([r, y]) => new THREE.Vector2(r * cm, y * cm));
    const lathe = (pts, seg = 96) => keep(new THREE.LatheGeometry(V(pts), seg));
    // a profile with soft corners: each point [r, y, round] rounds that corner by `round` cm
    const soft = (pts, steps = 5) => {
      const out = [];
      for (let i = 0; i < pts.length; i++) {
        const [r, y, k] = pts[i];
        if (!k || i === 0 || i === pts.length - 1) { out.push([r, y]); continue; }
        const [pr, py] = pts[i - 1], [nr, ny] = pts[i + 1];
        const a = [r + (pr - r) * Math.min(0.5, k / Math.hypot(pr - r, py - y)), y + (py - y) * Math.min(0.5, k / Math.hypot(pr - r, py - y))];
        const b = [r + (nr - r) * Math.min(0.5, k / Math.hypot(nr - r, ny - y)), y + (ny - y) * Math.min(0.5, k / Math.hypot(nr - r, ny - y))];
        for (let s = 0; s <= steps; s++) { const t = s / steps, u = 1 - t; out.push([u * u * a[0] + 2 * u * t * r + t * t * b[0], u * u * a[1] + 2 * u * t * y + t * t * b[1]]); }
      }
      return out;
    };

    // materials
    const fabricCol = new THREE.Color(opts.color || kit.mixHex(palette.bg, palette.ink, dark ? 0.25 : 0.68));   // a light knit reads as plastic; a darker one as cloth
    // the knit: a heathered yarn (short strokes of lighter and darker fibre at random, no rows), as a colour map and a
    // faint bump. A regular row pattern read as rings turned on a lathe; at this scale a knit shows as heather.
    const knit = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 256;
      const g = c.getContext('2d');
      g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, 256, 256);
      const R = kit.rng(3);
      for (let i = 0; i < 5200; i++) {
        const v = Math.round(196 + R() * 59);
        g.fillStyle = `rgb(${v},${v},${v})`;
        const x = R() * 256, y = R() * 256, w = 2 + R() * 4, h = 1 + R() * 1.5;
        g.fillRect(x, y, w, h); if (x + w > 256) g.fillRect(x - 256, y, w, h);
      }
      const t = new THREE.CanvasTexture(c);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 52); t.anisotropy = 8;   // about 2.6 cm a tile both ways on the wall (the lathe gives the wall 1/14 of v)
      return keep(t);
    })();
    const M = {
      fabric: keep(new THREE.MeshPhysicalMaterial({ color: fabricCol, map: knit, roughness: 0.94, sheen: 1, sheenRoughness: 0.5, sheenColor: new THREE.Color(fabricCol).lerp(new THREE.Color('#ffffff'), 0.45), bumpMap: knit, bumpScale: 0.25, envMapIntensity: 0.6, side: THREE.DoubleSide })),
      alu: keep(new THREE.MeshPhysicalMaterial({ color: opts.metal || '#d4d6d8', metalness: 1, roughness: 0.34, envMapIntensity: 1.1, side: THREE.DoubleSide })),
      aluDark: keep(new THREE.MeshPhysicalMaterial({ color: '#9a9ea3', metalness: 1, roughness: 0.42, side: THREE.DoubleSide })),
      rubber: keep(new THREE.MeshPhysicalMaterial({ color: kit.mixHex(palette.ink, '#222222', 0.6), roughness: 0.85, side: THREE.DoubleSide })),
      cone: keep(new THREE.MeshPhysicalMaterial({ color: '#2b2c2e', roughness: 0.7, sheen: 0.4, sheenColor: new THREE.Color('#888888'), side: THREE.DoubleSide })),
      board: keep(new THREE.MeshPhysicalMaterial({ color: '#1f2a24', roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 })),
      chip: keep(new THREE.MeshPhysicalMaterial({ color: '#17181a', roughness: 0.5 })),
      // the cells: a dark shrink wrap, matte with a soft sheen; their ends bare steel; the tray a dark moulded plastic
      cell: keep(new THREE.MeshPhysicalMaterial({ color: kit.mixHex(palette.ink, '#2d3239', 0.6), roughness: 0.55, clearcoat: 0.25, clearcoatRoughness: 0.5, envMapIntensity: 0.7 })),
      steel: keep(new THREE.MeshPhysicalMaterial({ color: '#c4c7cb', metalness: 1, roughness: 0.3, envMapIntensity: 1 })),
      tray: keep(new THREE.MeshPhysicalMaterial({ color: kit.mixHex(palette.ink, '#4a4d52', 0.75), roughness: 0.75, envMapIntensity: 0.6, side: THREE.DoubleSide })),
      diffuser: keep(new THREE.MeshPhysicalMaterial({ color: new THREE.Color(palette.accent), roughness: 0.35, transmission: 0.35, thickness: 0.3, envMapIntensity: 0.9, side: THREE.DoubleSide })),
    };

    const root = new THREE.Group();
    scene.add(root);
    const parts = {};
    const part = (name, y0) => { const g = new THREE.Group(); g.position.y = y0 * cm; g.userData.y0 = y0 * cm; root.add(g); parts[name] = g; return g; };
    const mesh = (g, geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y * cm; g.add(m); return m; };

    // foot: a rubber ring under the shell
    mesh(part('foot', 0), lathe(soft([[0, 0], [3.9, 0, 0.15], [4.1, 0.35, 0.1], [0, 0.35]])), M.rubber);
    // shell: a knit tube, open at the top, soft lower edge
    mesh(part('shell', 0.35), lathe(soft([[4.75, 9.6], [4.75, 0.6, 0], [4.85, 0.1, 0.3], [5.0, 0, 0.3], [5.0, 9.6]]), 128), M.fabric);
    // battery: two cells lying in a round moulded tray (the pack is as round as the product), steel ends and the
    // positive nub showing
    const bat = part('battery', 1.4);
    mesh(bat, lathe(soft([[0, 0], [3.55, 0, 0.25], [3.75, 0.2, 0.15], [3.75, 1.45, 0.08], [3.55, 1.45, 0.08], [3.55, 0.24], [0, 0.24]]), 96), M.tray);
    // the cells and their steel ends (the cap with the nub), one instanced draw each, so the pack costs three calls
    const cells = new THREE.InstancedMesh(keep(new THREE.CylinderGeometry(0.9 * cm, 0.9 * cm, 5.4 * cm, 48)), M.cell, 2);
    const ends = new THREE.InstancedMesh(lathe([[0, -0.04], [0.78, -0.04], [0.78, 0.04], [0.37, 0.04], [0.34, 0.16], [0, 0.16]], 40), M.steel, 4);
    {
      const m4 = new THREE.Matrix4(), qq = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1), at = new THREE.Vector3(), e = new THREE.Euler();
      [-0.98, 0.98].forEach((z, i) => {
        cells.setMatrixAt(i, m4.compose(at.set(0, 1.14 * cm, z * cm), qq.setFromEuler(e.set(0, 0, Math.PI / 2)), one));
        [-1, 1].forEach((sgn, j) => ends.setMatrixAt(i * 2 + j, m4.compose(at.set(sgn * 2.72 * cm, 1.14 * cm, z * cm), qq.setFromEuler(e.set(0, 0, -sgn * Math.PI / 2)), one)));
      });
    }
    bat.add(cells, ends);
    // board: a disc with its chips (one instanced draw) and a connector
    const brd = part('board', 4.1);
    mesh(brd, keep(new THREE.CylinderGeometry(4.5 * cm, 4.5 * cm, 0.16 * cm, 96)), M.board, 0.08);
    const R = kit.rng(11);
    const chipGeo = keep(new THREE.BoxGeometry(1, 1, 1));
    const chips = new THREE.InstancedMesh(chipGeo, M.chip, 18);
    const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p3 = new THREE.Vector3();
    const spots = [[0, 0, 1.6, 0.18, 1.6], [2.1, 0.4, 0.9, 0.14, 0.7], [-2.2, 0.6, 1.1, 0.14, 0.8], [0.4, -2.3, 1.2, 0.12, 0.6], [-0.9, 2.3, 0.8, 0.12, 0.8]];
    for (let i = 0; i < 18; i++) {
      const s = spots[i] || (() => { const a = R() * Math.PI * 2, r = 1.4 + R() * 2.3; return [Math.cos(a) * r, Math.sin(a) * r, 0.25 + R() * 0.35, 0.1, 0.2 + R() * 0.3]; })();
      p3.set(s[0] * cm, (0.16 + s[3] / 2) * cm, s[1] * cm); sc.set(s[2] * cm, s[3] * cm, s[4] * cm);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), i < 5 ? 0 : R() * Math.PI);
      chips.setMatrixAt(i, mtx.compose(p3, q, sc));
    }
    brd.add(chips);
    // driver: basket rim, surround, cone, dust cap; the magnet under it
    const drv = part('driver', 5.0);
    mesh(drv, lathe(soft([[1.7, 0], [1.7, 1.1, 0.1], [0, 1.1]]), 64), M.aluDark);                                   // magnet
    mesh(drv, lathe([[1.25, 1.1], [1.5, 1.4], [3.6, 2.9], [3.95, 3.05], [4.1, 3.2], [4.25, 3.05], [4.35, 2.95], [4.5, 2.95], [4.5, 3.15], [4.62, 3.15], [4.62, 2.8]], 128), M.cone);
    mesh(drv, lathe(soft([[0, 2.0], [0.7, 1.95, 0], [1.25, 1.6, 0.2], [1.3, 1.45]]), 64), M.cone);                    // dust cap
    mesh(drv, lathe(soft([[4.4, 2.7], [4.7, 2.7, 0.08], [4.7, 3.0, 0.08], [4.4, 3.0]]), 128), M.aluDark);              // rim
    // diffuser ring
    mesh(part('ring', 9.95), lathe(soft([[4.3, 0], [4.98, 0, 0.1], [4.98, 0.45, 0.1], [4.3, 0.45]]), 128), M.diffuser);
    // top: aluminium with a soft edge and a shallow touch ring cut into it
    mesh(part('top', 10.4), lathe(soft([[0, 0.72], [1.4, 0.72], [1.45, 0.66, 0.02], [1.75, 0.66, 0.02], [1.8, 0.72], [4.6, 0.72, 0.25], [5.0, 0.4, 0.3], [5.0, 0, 0.05], [0, 0]]), 160), M.alu);

    const shadow = kit.contactShadow(ctx, { size: 1.6, opacity: dark ? 0.7 : 0.45 });
    keep(shadow.geometry, shadow.material, shadow.material.map);
    root.add(shadow);
    const key = new THREE.DirectionalLight(0xffffff, 1.2);
    key.position.set(-3, 5, 3);
    scene.add(key);

    // where each part goes when apart (cm along the axis), centred round the assembled middle
    const S = opts.spread;
    const out = { foot: -12.5, shell: -10.2, battery: 0.6, board: 4.4, driver: 8.6, ring: 13, top: 16.4 };   // every part clears the one under it
    const order = ['foot', 'shell', 'battery', 'board', 'driver', 'ring', 'top'];
    const camera = new THREE.PerspectiveCamera(22, 1, 0.05, 50);
    ctx.camera = camera;
    const tilt = (opts.tilt * Math.PI) / 180;
    const span = (e) => (11.12 + (out.top - out.foot) * S * e) * cm;      // height of the stack at explode e
    const labels = [...ctx.el.querySelectorAll('[data-three-part]')].filter((el) => PARTS.includes(el.dataset.threePart)).map((el) => ({ el, name: el.dataset.threePart, side: el.dataset.threeSide === 'left' ? -1 : 1, pos: new THREE.Vector3(), show: 0 }));
    labels.forEach((l) => l.el.classList.add('three-label'));
    const [h0, h1] = Array.isArray(opts.hold) ? opts.hold.map(Number) : [0.42, 0.72];
    const camRight = new THREE.Vector3();

    return {
      frame(t) {
        const p = ctx.p;
        const e = kit.ease.inOut(kit.smooth(0.06, h0, p)) * (1 - kit.ease.inOut(kit.smooth(h1, 0.97, p)));
        order.forEach((n, i) => {
          const lag = Math.abs(i - 3) * 0.04;                 // the outer parts lead, the middle ones follow
          const ei = kit.clamp((e - lag) / (1 - lag));
          parts[n].position.y = parts[n].userData.y0 + out[n] * S * ei * cm;
        });
        shadow.position.y = parts.foot.position.y + 0.0005;
        root.rotation.y = -0.5 + (opts.turn * Math.PI / 180) * p + 0.03 * Math.sin(t * 0.25);
        // fit: the whole stack and its width fill the frame
        const h = span(e), mid = 5.56 * cm + ((out.top + out.foot) / 2) * S * e * cm;
        root.position.y = -mid;
        const vfov = (camera.fov * Math.PI) / 180;
        const need = Math.max(h / 0.86, (10.6 * cm) / 0.62 / Math.max(0.3, camera.aspect));
        const dist = need / 2 / Math.tan(vfov / 2) + 0.5;
        camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist);
        camera.lookAt(0, 0, 0);
        if (opts.shift) camera.setViewOffset(ctx.w, ctx.h, -opts.shift * ctx.w, 0, ctx.w, ctx.h); else camera.clearViewOffset();
        camera.updateMatrixWorld();
        camRight.setFromMatrixColumn(camera.matrixWorld, 0);
        for (const l of labels) {
          const g = parts[l.name];
          g.getWorldPosition(l.pos);
          l.pos.y += ({ top: 0.4, ring: 0.22, driver: 1.6, board: 0.1, battery: 1.1, shell: 5, foot: 0.2 }[l.name]) * cm;
          l.pos.addScaledVector(camRight, l.side * 5.6 * cm);
          l.show = kit.smooth(0.75, 0.95, e);
        }
        kit.placeLabels(ctx, labels);
      },
      destroy() { disposables.forEach((d) => d.dispose?.()); },
    };
  },
};
