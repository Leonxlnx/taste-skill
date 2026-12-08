/*
  product-turn - the one product, made from its real profile, turning a little as the page scrolls.

  Shapes (sizes in cm, the way the thing is made): bottle (500 ml, 29.5 tall, glass with the liquid inside and a
  cap), can (355 ml, 12.2 tall, printed aluminium), jar (50 ml cosmetic jar with a lid), vase (22 tall, glazed,
  open at the top), tube (a 100 ml cosmetic tube on its cap), box (a rounded block from w, h, d: a speaker, a
  case, a carton). Lathe and extrude geometry, no model files, no image textures: the printed band is drawn on a
  canvas in the page's display font.
  Light: one studio (a key box upper left, a rim strip, a floor bounce) as a prefiltered environment, plus one key
  light; a soft contact shadow on the page's ground. Neutral tone mapping, so the palette colours stay true.

  Options (data-three-opts): shape, material (auto | glass | ceramic | metal | matte), color (the body; default
  --accent), label (a word or two printed on the band, '' for none), turn (turns over the whole scroll, 0.15-1.5),
  idle (degrees a second while the scroll rests), fill (share of the frame height the object fills), shift (moves
  it across the frame, -0.4..0.4 of the width, so a headline can have the other side), tilt (degrees towards the
  viewer), size [w, h, d] for box in cm.

  Laptop frame budget (1440x900 host at DPR 1.5): 6-8 draw calls, under 40k triangles, textures 2 (environment
  256 px cube, a 1024x512 label) and the contact shadow 256 px: about 3 MB of texture memory. Glass adds the
  transmission pass (one more scene render at half size).
*/

const SHAPES = ['bottle', 'can', 'jar', 'vase', 'tube', 'box'];

export default {
  id: 'product-turn',
  posterAt: 0.32,
  params: {
    shape: { default: 'bottle', options: SHAPES },
    material: { default: 'auto', options: ['auto', 'glass', 'ceramic', 'metal', 'matte'] },
    color: { default: '' },
    label: { default: '' },
    turn: { default: 0.5, min: 0, max: 1.5 },
    idle: { default: 4, min: 0, max: 20 },
    fill: { default: 0.74, min: 0.3, max: 0.92 },
    shift: { default: 0, min: -0.4, max: 0.4 },
    tilt: { default: 9, min: 0, max: 25 },
    start: { default: -28, min: -180, max: 180 },
    size: { default: [16, 10, 16] },
    clear: { default: false },
  },

  async mount(ctx) {
    const { THREE, scene, opts, palette, kit } = ctx;
    const cm = 0.1;   // world unit = 10 cm
    const env = kit.studioEnv(ctx, { warmth: 0.2 });
    scene.environment = env;
    const body = new THREE.Color(opts.color || palette.accent);
    const darkGround = kit.isDark(palette.bg);
    const group = new THREE.Group();
    scene.add(group);
    const disposables = [env];

    const V = (pts) => pts.map(([r, y]) => new THREE.Vector2(r * cm, y * cm));
    // a smooth profile through the points, closed to the axis at both ends; keep: indexes of sharp points
    const profile = (pts, n = 160) => {
      const curve = new THREE.SplineCurve(V(pts));
      const out = curve.getSpacedPoints(n);
      out[0].x = 0; out[out.length - 1].x = 0;
      return out;
    };
    const lathe = (pts, n, seg = 96) => { const g = new THREE.LatheGeometry(profile(pts, n), seg); g.computeVertexNormals(); return g; };

    const mats = {
      // tinted glass (the body colour lives in the glass, as in an oil or a spirits bottle); opts.clear for clear glass
      glass: () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0.05, transmission: 1, thickness: 0.6, ior: 1.5, envMapIntensity: 1.25, specularIntensity: 1, attenuationColor: opts.clear ? new THREE.Color(kit.mixHex('#ffffff', palette.accent, 0.1)) : body.clone(), attenuationDistance: opts.clear ? 3 : 0.22 }),
      ceramic: (c = body) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 }),
      metal: (c = '#d9dbde') => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.26, metalness: 1, envMapIntensity: 1.1 }),
      matte: (c = body) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.78, metalness: 0, sheen: 0.3, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 0.8 }),
      printed: (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.3, metalness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 1 }),
      paper: (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.72, metalness: 0, envMapIntensity: 0.7, side: THREE.DoubleSide }),
    };
    const material = (shape) => (opts.material !== 'auto' ? opts.material : { bottle: 'glass', can: 'metal', jar: 'ceramic', vase: 'ceramic', tube: 'matte', box: 'matte' }[shape]);
    const font = kit.pageFont(ctx.el);
    const band = (w, h, ground, ink, sub) => kit.labelTexture(ctx, {
      w, h, ground, ink,
      lines: opts.label ? [{ text: opts.label, font: `${font.weight} ${Math.round(h * 0.2)}px ${font.family}`, x: w * 0.5, y: h * 0.47 }].concat(sub ? [{ text: sub, font: `500 ${Math.round(h * 0.06)}px ${font.family}`, x: w * 0.5, y: h * 0.7, alpha: 0.7 }] : []) : [],
    });
    const add = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; group.add(m); disposables.push(geo, mat); return m; };

    // glass refracts what is behind it: the canvas takes the page's ground (opaque), or the glass would show blank
    if (material(opts.shape) === 'glass') scene.background = new THREE.Color(palette.bg);
    let height = 0, radius = 0;
    const shape = opts.shape;
    const kind = material(shape);

    if (shape === 'bottle') {
      // 500 ml: body 7.3 across, heel rounded, long shoulder, neck 2.6 across, a rolled lip under a cap
      const outer = [[0, 0], [2.9, 0.02], [3.5, 0.3], [3.66, 1.1], [3.68, 9], [3.66, 16.5], [3.4, 19.3], [2.6, 21.8], [1.6, 23.7], [1.32, 25], [1.3, 27.4], [0.9, 27.6], [0, 27.6]];
      const glass = add(lathe(outer, 220), kind === 'glass' ? mats.glass() : mats[kind]());
      if (kind === 'glass') {
        // the liquid: the inside of the glass up to 80% of the body, flat on top
        const fillTo = 15.2;
        const liquid = [[0, 0.45], [3.1, 0.5], [3.36, 1.4], [3.38, 9], [3.36, fillTo - 0.05], [3.2, fillTo], [0, fillTo]];
        add(lathe(liquid, 90), new THREE.MeshPhysicalMaterial({ color: body, roughness: 0.15, transmission: 0.55, thickness: 0.6, ior: 1.36, attenuationColor: body, attenuationDistance: 0.4, envMapIntensity: 0.6 }));
        glass.renderOrder = 2;
      }
      // the cap: a short cylinder with a soft top edge, in the ink or the accent
      const capPts = [[0, 0], [1.6, 0], [1.66, 0.3], [1.66, 3.3], [1.5, 3.62], [0, 3.66]];
      add(lathe(capPts, 40, 64), mats.metal(kit.mixHex(palette.ink, '#808080', darkGround ? 0.55 : 0.1)), 26.2 * cm).material.roughness = 0.38;
      if (opts.label) {
        // a paper label round the front of the body
        const tex = band(1024, 560, kit.mixHex(palette.bg, '#ffffff', 0.7), palette.ink, '');
        const g = new THREE.CylinderGeometry(3.705 * cm, 3.705 * cm, 7.2 * cm, 64, 1, true, -1.15, 2.3);
        add(g, mats.paper(tex), 8.6 * cm);
      }
      height = 29.9; radius = 3.7;
    } else if (shape === 'can') {
      const outer = [[0, 0.55], [1.9, 0.25], [2.55, 0.02], [2.95, 0.18], [3.28, 0.9], [3.3, 1.4], [3.3, 10.6], [3.15, 11.35], [2.8, 11.85], [2.74, 12.05], [2.82, 12.22], [2.62, 12.25], [2.5, 12.0], [0, 12.0]];
      add(lathe(outer, 200), mats.metal('#dcdee2'));
      const tex = band(2048, 1024, body.getStyle ? '#' + body.getHexString() : palette.accent, kit.isDark('#' + body.getHexString()) ? '#ffffff' : palette.ink, '');
      tex.wrapS = THREE.RepeatWrapping;
      add(new THREE.CylinderGeometry(3.304 * cm, 3.304 * cm, 9.6 * cm, 96, 1, true), mats.printed(tex), 6.05 * cm);
      // the tab, a small flat ring on the lid
      const tab = add(new THREE.TorusGeometry(0.55 * cm, 0.12 * cm, 8, 24), mats.metal('#c8cbd0'), 12.08 * cm);
      tab.rotation.x = Math.PI / 2; tab.scale.set(1.6, 1, 0.3); tab.position.z = 0.9 * cm;
      height = 12.25; radius = 3.3;
    } else if (shape === 'jar') {
      const outer = [[0, 0], [3.2, 0], [3.55, 0.25], [3.62, 0.8], [3.62, 4.1], [3.45, 4.3], [3.2, 4.4], [3.2, 4.9], [0, 4.9]];
      add(lathe(outer, 120), kind === 'glass' ? mats.glass() : mats.ceramic(new THREE.Color(kit.mixHex(palette.bg, '#ffffff', 0.35))));
      const lid = [[0, 0], [3.7, 0], [3.82, 0.2], [3.84, 1.75], [3.7, 2.0], [0, 2.04]];
      add(lathe(lid, 60), opts.material === 'metal' ? mats.metal() : mats.ceramic(body), 4.42 * cm);
      if (opts.label) {
        const tex = band(1024, 512, kit.mixHex(palette.bg, '#ffffff', 0.35), palette.ink, '');
        add(new THREE.CylinderGeometry(3.625 * cm, 3.625 * cm, 2.4 * cm, 64, 1, true, -0.9, 1.8), mats.paper(tex), 2.3 * cm);
      }
      height = 6.46; radius = 3.84;
    } else if (shape === 'vase') {
      const outer = [[0, 0.5], [2.6, 0.45], [2.9, 0], [3.4, 0.05], [4.9, 3], [5.6, 7.5], [5.4, 11.5], [4.3, 15], [2.6, 18.3], [2.2, 19.6], [2.35, 21], [2.75, 21.9], [2.85, 22.05]];
      const inner = [[2.45, 22.05], [2.3, 21.2], [1.85, 19.6], [2.2, 18.2], [3.95, 15], [5.0, 11.5], [5.15, 7.5], [4.5, 3.2], [2.8, 1.1], [0, 1.05]];
      const pts = profile(outer.concat(inner), 260);
      pts[0].x = 0;
      const g = new THREE.LatheGeometry(pts, 128); g.computeVertexNormals();
      add(g, kind === 'glass' ? mats.glass() : mats[kind]());
      height = 22.05; radius = 5.6;
    } else if (shape === 'tube') {
      // a cosmetic tube standing on its cap: round at the cap, flattened and crimped at the top
      const segs = 48, rows = 60, H = 15.5;
      const g = new THREE.CylinderGeometry(1, 1, 1, segs, rows, false);
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const y = pos.getY(i) + 0.5;      // 0 cap end .. 1 crimp end
        const a = Math.atan2(pos.getZ(i), pos.getX(i));
        const flat = Math.pow(y, 1.6);    // round to flat
        const rx = 1.9 * (1 + 0.55 * flat), rz = 1.9 * (1 - 0.94 * flat);
        pos.setXYZ(i, Math.cos(a) * rx * cm, (2.6 + y * (H - 2.6)) * cm, Math.sin(a) * Math.max(0.06, rz) * cm);
      }
      g.computeVertexNormals();
      const tex = band(1024, 1024, '#' + body.getHexString(), kit.isDark('#' + body.getHexString()) ? '#ffffff' : palette.ink, '');
      add(g, kind === 'matte' ? new THREE.MeshPhysicalMaterial({ color: body, roughness: 0.55, clearcoat: 0.4, clearcoatRoughness: 0.35, envMapIntensity: 0.9 }) : mats[kind]());
      const cap = [[0, 0], [1.75, 0], [1.9, 0.2], [1.92, 2.5], [1.7, 2.62], [0, 2.62]];
      add(lathe(cap, 40, 64), mats.ceramic(new THREE.Color(kit.mixHex(palette.bg, '#ffffff', 0.4))));
      tex.dispose();
      height = H; radius = 2.9;
    } else {
      // box: a rounded block from its real size, front face printed when there is a label
      const [w, h, d] = (Array.isArray(opts.size) ? opts.size : [16, 10, 16]).map(Number);
      const r = Math.min(w, d) * 0.14;
      const s = new THREE.Shape();
      const x0 = -w / 2 + r, x1 = w / 2 - r, z0 = -d / 2 + r, z1 = d / 2 - r;
      s.moveTo(x0, -d / 2); s.lineTo(x1, -d / 2); s.quadraticCurveTo(w / 2, -d / 2, w / 2, z0); s.lineTo(w / 2, z1);
      s.quadraticCurveTo(w / 2, d / 2, x1, d / 2); s.lineTo(x0, d / 2); s.quadraticCurveTo(-w / 2, d / 2, -w / 2, z1); s.lineTo(-w / 2, z0); s.quadraticCurveTo(-w / 2, -d / 2, x0, -d / 2);
      const bev = Math.min(h, w) * 0.05;
      const g = new THREE.ExtrudeGeometry(s, { depth: h - bev * 2, bevelEnabled: true, bevelThickness: bev, bevelSize: bev * 0.9, bevelSegments: 6, curveSegments: 18 });
      g.rotateX(-Math.PI / 2); g.translate(0, bev, 0); g.scale(cm, cm, cm); g.computeVertexNormals();
      add(g, mats[kind === 'glass' ? 'ceramic' : kind]());
      if (opts.label) {
        const tex = band(1024, Math.round(1024 * h / w), '#' + body.getHexString(), kit.isDark('#' + body.getHexString()) ? '#ffffff' : palette.ink, '');
        const face = add(new THREE.PlaneGeometry((w - r * 2) * cm, (h - bev * 4) * cm), new THREE.MeshPhysicalMaterial({ map: tex, transparent: true, roughness: 0.8 }), h / 2 * cm);
        face.position.z = d / 2 * cm + 0.002;
      }
      height = h; radius = Math.max(w, d) / 2;
    }

    // centre the object on its height
    group.position.y = -height * cm / 2;
    const shadow = kit.contactShadow(ctx, { size: radius * cm * 4.2, opacity: darkGround ? 0.7 : 0.48 });
    shadow.position.y = -height * cm / 2 + 0.001;
    scene.add(shadow);
    disposables.push(shadow.geometry, shadow.material, shadow.material.map);

    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(-3, 4, 3);
    scene.add(key);

    const camera = new THREE.PerspectiveCamera(20, 1, 0.05, 50);
    ctx.camera = camera;
    const tilt = (opts.tilt * Math.PI) / 180;
    const fit = () => {
      // distance so the object's height (and its width on a narrow frame) fills opts.fill
      const vfov = (camera.fov * Math.PI) / 180;
      const hNeed = (height * cm) / opts.fill, wNeed = (radius * 2.4 * cm) / opts.fill / Math.max(0.2, camera.aspect);
      const dist = Math.max(hNeed, wNeed) / 2 / Math.tan(vfov / 2) + radius * cm;
      camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist);
      camera.lookAt(0, 0, 0);
      const w = ctx.w, h = ctx.h;
      if (opts.shift) camera.setViewOffset(w, h, -opts.shift * w, 0, w, h); else camera.clearViewOffset();
    };

    const start = (opts.start * Math.PI) / 180;
    return {
      resize() { fit(); },
      frame(t) {
        const idle = (opts.idle * Math.PI / 180) * t;
        group.rotation.y = start + ctx.p * opts.turn * Math.PI * 2 + idle;
        if (!camera.userData.fit) { fit(); camera.userData.fit = true; }
      },
      destroy() { disposables.forEach((d) => d.dispose?.()); },
    };
  },
};
