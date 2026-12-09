/*
  aster-kettle - a pour-over kettle built in code, on the kit's Three.js runtime (assets/three/kit.js mount()).
  Sizes in cm (world unit = 10 cm): a conical steel body 14 across at the foot and 12.5 tall (about 1 litre), a
  gooseneck spout as a tapered sweep along a planar curve, a walnut grip between two steel straps, a lid with a
  thermometer dial whose needle moves. One studio environment (kit.studioEnv) and one key light.

  The scroll (ctx.p, the kit's eased progress over [data-three-track]) drives five views with holds between them:
    0.00 whole (hero)   0.20 the spout   0.38 the handle   0.55 the lid from above   0.70-0.80 it tilts and pours
  (the last fifth of the track is left for the next scene to slide over the pinned stage)
  The water is a thin tube along the ballistic curve from the spout's tip; its length grows with the progress and it
  thins as it speeds up (continuity), the way a real thread of water does.

  Options: finish (steel | black), frame (auto | centre: the object in the middle, for stills and narrow frames). Hooks for the page: el.__onP(p) is called every frame with the eased progress,
  so HTML captions scrub in step with the picture.
  Budget (1440x900 stage, DPR 1.5): 14 draw calls, about 46k triangles, 5 small canvas textures.
*/

const KEYS = [
  // at: progress; yaw: degrees (0 = spout to the right, in profile); tx,ty,tz: camera target (cm); h: visible height at the
  // target (cm); el: camera elevation (deg); sx,sy: view shift as a share of the frame; tilt: pour tilt (deg); lift (cm)
  { at: 0.00, hn: 31, yaw: -30, tx: 1.6, ty: 6.9, tz: 0, h: 22, el: 9, sx: 0.17, sy: 0.02, tilt: 0, lift: 0 },
  { at: 0.20, hn: 15.5, yaw: -6, tx: 10.4, ty: 8.4, tz: 1.0, h: 14.5, el: 5, sx: -0.1, sy: 0, tilt: 0, lift: 0 },
  { at: 0.38, hn: 18.5, yaw: 164, tx: 10.6, ty: 7.4, tz: 2.4, h: 16, el: 7, sx: -0.12, sy: 0, tilt: 0, lift: 0 },
  { at: 0.55, hn: 14.5, yaw: 338, tx: 0, ty: 13.4, tz: 0, h: 12.5, el: 56, sx: 0.23, sy: 0, tilt: 0, lift: 0 },
  { at: 0.70, hn: 50, yaw: 360, tx: 6, ty: 12, tz: 0, h: 34, el: 3, sx: 0.08, sy: 0, tilt: 27, lift: 9 },
];
const HOLD = 0.03;   // each view rests this much of the progress on either side of its key

export default {
  id: 'aster-kettle',
  posterAt: 0,
  params: { finish: { default: 'steel', options: ['steel', 'black'] }, frame: { default: 'auto', options: ['auto', 'centre'] }, stage: { default: 'story', options: ['story', 'turn'] }, shift: { default: 9, min: -0.4, max: 9 } },

  async mount(ctx) {
    const { THREE, scene, opts, palette, kit } = ctx;
    const cm = 0.1, D2R = Math.PI / 180;
    const { clamp, lerp, ease } = kit;
    const disposables = [];
    const keep = (x) => { disposables.push(x); return x; };

    /* ---------------- light: one studio, one key ---------------- */
    // the kit's studioEnv takes its walls from the page ground: on a dark page polished steel has nothing to
    // reflect and reads black. A metal object needs its own room: neutral dim walls, a large key box, a broad top
    // light for the lid and shoulder, a low front fill, a rim strip, and a warm floor for the underside.
    const studio = () => {
      const room = new THREE.Scene();
      const mk = (w, h, rgb, pos) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(...rgb), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0.6, 0); room.add(m); };
      room.add(new THREE.Mesh(new THREE.BoxGeometry(24, 14, 24), new THREE.MeshBasicMaterial({ color: new THREE.Color(0.035, 0.033, 0.03), side: THREE.BackSide })));
      mk(8, 7, [5.2, 4.8, 4.3], [-7.5, 4.5, 5]);      // key, upper left front, warm
      mk(11, 9, [1.15, 1.15, 1.2], [0.5, 6.8, 0.5]);    // top
      mk(12, 6, [0.5, 0.5, 0.52], [2, 1.5, 11]);       // front fill, low
      mk(1.6, 9, [6, 6.2, 6.6], [9.5, 2, -3.5]);       // rim strip, right back, cool
      mk(3, 8, [1.4, 1.4, 1.5], [-9, 1, -6]);          // back left kicker
      mk(16, 16, [0.16, 0.12, 0.085], [0, -6.5, 0]);   // warm floor
      const pm = new THREE.PMREMGenerator(ctx.renderer);
      const tex = pm.fromScene(room, 0.02).texture; pm.dispose();
      room.traverse((o) => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
      return tex;
    };
    const env = keep(studio());
    scene.environment = env;
    const key = new THREE.DirectionalLight(0xfff1e0, 1.1);
    key.position.set(-3.2, 4.4, 3.4);
    scene.add(key);

    /* ---------------- textures made in code ---------------- */
    const canvasTex = (w, h, draw, srgb) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      draw(c.getContext('2d'), w, h);
      const t = keep(new THREE.CanvasTexture(c));
      t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const rnd = kit.rng(11);
    // brushing: fine lines round the body (constant v), read as roughness and as a faint bump
    const brush = canvasTex(512, 512, (g, w, h) => {
      g.fillStyle = 'rgb(150,150,150)'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        const y = rnd() * h, x = rnd() * w, len = 60 + rnd() * 420, v = 90 + Math.floor(rnd() * 130);
        g.strokeStyle = `rgba(${v},${v},${v},${0.10 + rnd() * 0.22})`; g.lineWidth = rnd() < 0.85 ? 1 : 2;
        g.beginPath(); g.moveTo(x, y); g.lineTo(x + len, y); g.stroke();
        if (x + len > w) { g.beginPath(); g.moveTo(x - w, y); g.lineTo(x + len - w, y); g.stroke(); }
      }
    });
    const n2 = kit.noise2(5);
    // walnut: long grain along the grip (constant u), darker pores, a slow figure across
    const walnut = canvasTex(256, 1024, (g, w, h) => {
      const img = g.createImageData(w, h);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const u = x / w, v = y / h;
        const wob = n2.fbm(u * 3, v * 1.2, 3) * 0.08;
        const grain = 0.5 + 0.5 * Math.sin((u + wob) * Math.PI * 2 * 13 + n2(u * 7, v * 2.2) * 2.2);
        const fine = n2.fbm((u + wob) * 60, v * 3, 2) * 0.5 + 0.5;
        const fig = n2.fbm(u * 2, v * 5, 2) * 0.5 + 0.5;
        const k = clamp(0.2 + grain * 0.5 + fine * 0.26 + fig * 0.16);
        const i = (y * w + x) * 4;
        img.data[i] = lerp(50, 116, k); img.data[i + 1] = lerp(32, 76, k); img.data[i + 2] = lerp(22, 50, k); img.data[i + 3] = 255;
      }
      g.putImageData(img, 0, 0);
    }, true);
    const font = kit.pageFont(ctx.el);
    const textFam = getComputedStyle(ctx.el).getPropertyValue('--font-text').trim() || 'sans-serif';
    // the dial: 0 to 100 degrees over 270 degrees of arc
    const A0 = -135 * D2R, A1 = 135 * D2R;
    const dialAngle = (c) => lerp(A0, A1, clamp(c / 100));
    const face = canvasTex(512, 512, (g, w) => {
      const c = w / 2;
      g.fillStyle = '#f3f0e9'; g.fillRect(0, 0, w, w);
      g.translate(c, c);
      g.strokeStyle = '#1b1a17'; g.fillStyle = '#1b1a17'; g.lineCap = 'butt';
      for (let d = 0; d <= 100; d += 2) {
        const a = dialAngle(d) - Math.PI / 2, major = d % 20 === 0, mid = d % 10 === 0;
        const r1 = 214, r0 = major ? 176 : mid ? 188 : 198;
        g.lineWidth = major ? 5 : mid ? 3.5 : 2;
        g.beginPath(); g.moveTo(Math.cos(a) * r0, Math.sin(a) * r0); g.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); g.stroke();
      }
      g.font = `500 44px ${textFam}`; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let d = 0; d <= 100; d += 20) { const a = dialAngle(d) - Math.PI / 2; g.fillText(String(d), Math.cos(a) * 134, Math.sin(a) * 134); }
      // the brewing band, 90 to 96
      g.strokeStyle = '#c8532a'; g.lineWidth = 9;
      g.beginPath(); g.arc(0, 0, 226, dialAngle(90) - Math.PI / 2, dialAngle(96) - Math.PI / 2); g.stroke();
      g.fillStyle = '#1b1a17'; g.font = `500 34px ${textFam}`; g.fillText('°C', 0, 150);
      g.font = `${font.weight} 40px ${font.family}`; g.fillText('Aster', 0, -72);
    }, true);
    face.wrapS = face.wrapT = THREE.ClampToEdgeWrapping;

    /* ---------------- materials ---------------- */
    const black = opts.finish === 'black';
    const steelOf = (rep) => {
      const map = brush.clone(); keep(map); map.needsUpdate = true; map.repeat.set(rep[0], rep[1]);
      return keep(new THREE.MeshPhysicalMaterial({
        color: black ? '#2b2c2f' : '#d4d6d8', metalness: 1, roughness: black ? 0.6 : 0.46, roughnessMap: map,
        bumpMap: map, bumpScale: 0.3, anisotropy: 0.7, anisotropyRotation: Math.PI / 2, envMapIntensity: black ? 1.5 : 1.15,
      }));
    };
    const steelBody = steelOf([3, 5]), steelSmall = steelOf([1, 6]);
    const FIN = { steel: { c: new THREE.Color('#d4d6d8'), r: 0.46, e: 1.15, b: new THREE.Color('#dcdee0') }, black: { c: new THREE.Color('#404247'), r: 0.56, e: 1.9, b: new THREE.Color('#3a3b3f') } };
    let finTo = FIN[ctx.el.dataset.finish] || FIN[opts.finish] || FIN.steel;
    ctx.el.__setFinish = (name) => { if (FIN[name]) finTo = FIN[name]; };
    const steelBright = keep(new THREE.MeshPhysicalMaterial({ color: black ? '#3a3b3f' : '#dcdee0', metalness: 1, roughness: 0.22, envMapIntensity: 1.2 }));
    const wood = keep(new THREE.MeshPhysicalMaterial({ map: walnut, roughness: 0.7, metalness: 0, envMapIntensity: 0.85 }));
    const faceMat = keep(new THREE.MeshPhysicalMaterial({ map: face, roughness: 0.6, metalness: 0, envMapIntensity: 0.5 }));
    const glassMat = keep(new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.02, metalness: 0, transparent: true, opacity: 0.16, envMapIntensity: 2.2, depthWrite: false }));
    const needleMat = keep(new THREE.MeshStandardMaterial({ color: '#c8532a', roughness: 0.5, metalness: 0.1 }));
    const darkMat = keep(new THREE.MeshBasicMaterial({ color: '#07080a' }));
    const waterMat = keep(new THREE.MeshPhysicalMaterial({ color: '#dff0f7', roughness: 0.03, metalness: 0.15, emissive: new THREE.Color('#9cc3d6'), emissiveIntensity: 0.8, envMapIntensity: 3 }));

    /* ---------------- geometry helpers ---------------- */
    const yawG = new THREE.Group(), tiltG = new THREE.Group(), kettle = new THREE.Group();
    scene.add(yawG); yawG.add(tiltG); tiltG.add(kettle);
    const PIVOT = new THREE.Vector3(1.5 * cm, 7 * cm, 0);   // the pour turns about this point of the body
    kettle.position.copy(PIVOT).multiplyScalar(-1); tiltG.position.copy(PIVOT);
    const add = (geo, mat, parent = kettle) => { const m = new THREE.Mesh(keep(geo), mat); parent.add(m); return m; };
    const profile = (pts, n) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([r, y]) => new THREE.Vector3(r * cm, y * cm, 0)), false, 'centripetal');
      const out = curve.getSpacedPoints(n).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
      out[0].x = 0; out[out.length - 1].x = 0;
      return out;
    };
    const lathe = (pts, n = 120, seg = 128) => {
      const g = new THREE.LatheGeometry(profile(pts, n), seg); g.computeVertexNormals();
      // tangents round the axis, so the anisotropic highlight has no seam (derived tangents break at the uv seam)
      const P = g.attributes.position, tan = new Float32Array(P.count * 4);
      for (let i = 0; i < P.count; i++) { const x = P.getX(i), z = P.getZ(i), r = Math.hypot(x, z); tan[i * 4] = r > 1e-6 ? z / r : 1; tan[i * 4 + 1] = 0; tan[i * 4 + 2] = r > 1e-6 ? -x / r : 0; tan[i * 4 + 3] = 1; }
      g.setAttribute('tangent', new THREE.BufferAttribute(tan, 4));
      return g;
    };
    // a sweep along a planar curve (in x,y): half-thickness rn(t) in the plane, half-width rb(t) across it
    const sweep = (pts, n, rn, rb, m = 20) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x * cm, y * cm, 0)), false, 'centripetal');
      const pos = [], nor = [], uv = [], idx = [], tan = [];
      for (let i = 0; i <= n; i++) {
        const t = i / n, P = curve.getPointAt(t), T = curve.getTangentAt(t), Nx = -T.y, Ny = T.x;
        const a = rn(t) * cm, b = rb(t) * cm;
        for (let j = 0; j <= m; j++) {
          const ang = (j / m) * Math.PI * 2, c = Math.cos(ang), s = Math.sin(ang);
          pos.push(P.x + Nx * a * c, P.y + Ny * a * c, b * s);
          const nx = Nx * c / Math.max(a, 1e-5), ny = Ny * c / Math.max(a, 1e-5), nz = s / Math.max(b, 1e-5), l = Math.hypot(nx, ny, nz) || 1;
          nor.push(nx / l, ny / l, nz / l); uv.push(j / m, t);
          const qx = -Nx * a * s, qy = -Ny * a * s, qz = b * c, ql = Math.hypot(qx, qy, qz) || 1; tan.push(qx / ql, qy / ql, qz / ql, 1);
        }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }   // outward faces to the front
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('tangent', new THREE.Float32BufferAttribute(tan, 4)); g.setIndex(idx);
      return { geo: g, curve };
    };
    const round = (t, e = 0.07) => { const d = Math.min(t, 1 - t); return d >= e ? 1 : Math.sqrt(Math.max(0, 1 - Math.pow(1 - d / e, 2))); };

    /* ---------------- the kettle ---------------- */
    // body: a cone on a rounded foot, a small rolled rim
    add(lathe([[0, 0], [6.2, 0], [6.72, 0.1], [6.98, 0.45], [7.0, 1.0], [6.86, 1.9], [6.1, 6.2], [5.36, 10.5], [5.12, 11.7], [5.02, 12.15], [5.06, 12.42], [4.92, 12.56], [4.7, 12.5], [0, 12.5]], 220), steelBody);
    // lid: a shallow dome sitting inside the rim
    const lid = add(lathe([[0, 0], [4.52, 0], [4.64, 0.1], [4.6, 0.3], [4.2, 0.6], [2.6, 0.86], [0, 0.92]], 60), steelBody);
    lid.position.y = 12.44 * cm;
    // the thermometer: a bright bezel, the face, the needle, a glass
    const dial = new THREE.Group(); dial.position.y = 13.3 * cm; kettle.add(dial);
    add(lathe([[0, 0], [1.95, 0], [2.08, 0.08], [2.1, 0.74], [2.0, 0.9], [1.8, 0.92], [1.74, 0.8], [1.74, 0.62], [0, 0.62]], 50, 96), steelBright, dial);
    const faceMesh = add(new THREE.CircleGeometry(1.74 * cm, 64), faceMat, dial);
    faceMesh.rotation.x = -Math.PI / 2; faceMesh.position.y = 0.63 * cm;
    const FACE_YAW = 22 * D2R;   // the face reads upright from the front when the spout points right and forward
    faceMesh.rotation.z = FACE_YAW;
    const needle = new THREE.Group(); needle.position.y = 0.68 * cm; dial.add(needle);
    const nGeo = new THREE.BoxGeometry(0.07 * cm, 0.03 * cm, 1.75 * cm); nGeo.translate(0, 0, -0.56 * cm);
    add(nGeo, needleMat, needle);
    add(new THREE.CylinderGeometry(0.17 * cm, 0.17 * cm, 0.08 * cm, 24), steelBright, needle);
    const glass = add(new THREE.CircleGeometry(1.76 * cm, 64), glassMat, dial);
    glass.rotation.x = -Math.PI / 2; glass.position.y = 0.84 * cm;
    // the gooseneck: out of the lower body, up in an S, over to a small mouth that looks slightly down
    const SP = [[5.4, 2.5], [7.5, 2.55], [9.15, 3.5], [9.8, 5.5], [9.45, 7.9], [9.55, 9.9], [10.5, 11.5], [12.1, 12.25], [13.5, 11.9]];
    const spoutR = (t) => lerp(0.84, 0.37, ease.out(clamp(t / 0.62))) * (t > 0.985 ? 1.04 : 1);
    const spout = sweep(SP, 150, spoutR, spoutR, 28);
    add(spout.geo, steelSmall);
    const tipP = spout.curve.getPointAt(1), tipT = spout.curve.getTangentAt(1);
    const mouth = add(new THREE.CircleGeometry(0.3 * cm, 24), darkMat);
    mouth.position.copy(tipP).addScaledVector(tipT, -0.0004); mouth.lookAt(tipP.clone().add(tipT));
    // a small collar where the spout leaves the body
    const collar = add(new THREE.TorusGeometry(0.95 * cm, 0.13 * cm, 12, 40), steelBright);
    collar.position.set(6.78 * cm, 2.5 * cm, 0); collar.rotation.y = Math.PI / 2; collar.rotation.x = 0; collar.scale.set(1, 1, 0.6);
    // the handle: two steel straps and a walnut grip between them
    add(sweep([[-4.3, 11.75], [-7.8, 12.35], [-10.3, 11.9], [-11.35, 10.3], [-11.55, 9.2]], 50, () => 0.17, () => 0.56, 16).geo, steelSmall);
    add(sweep([[-10.9, 4.2], [-10.2, 2.7], [-8.6, 2.05], [-6.5, 2.2]], 40, () => 0.17, () => 0.56, 16).geo, steelSmall);
    add(sweep([[-11.3, 11.0], [-11.72, 8.6], [-11.62, 6.0], [-10.78, 3.4]], 70, (t) => lerp(0.82, 0.96, Math.sin(t * Math.PI)) * round(t), (t) => lerp(0.9, 1.02, Math.sin(t * Math.PI)) * round(t), 28).geo, wood);
    // two rivets on each strap, on the body
    for (const [x, y] of [[-5.16, 11.9], [-6.5, 2.25]]) for (const z of [-0.38, 0.38]) {
      const r = add(new THREE.SphereGeometry(0.16 * cm, 12, 8), steelBright); r.position.set(x * cm, (y + 0.14) * cm, z * cm); r.scale.y = 0.5;
    }

    /* ---------------- water ---------------- */
    const WN = 56, WM = 8;
    const wPos = new Float32Array((WN + 1) * (WM + 1) * 3), wNor = new Float32Array(wPos.length), wIdx = [];
    for (let i = 0; i < WN; i++) for (let j = 0; j < WM; j++) { const a = i * (WM + 1) + j, b = a + WM + 1; wIdx.push(a, a + 1, b, b, a + 1, b + 1); }
    const wGeo = keep(new THREE.BufferGeometry());
    wGeo.setAttribute('position', new THREE.BufferAttribute(wPos, 3)); wGeo.setAttribute('normal', new THREE.BufferAttribute(wNor, 3)); wGeo.setIndex(wIdx);
    const water = new THREE.Mesh(wGeo, waterMat); water.frustumCulled = false; water.visible = false; yawG.add(water);
    const tipW = new THREE.Vector3(), dirW = new THREE.Vector3(), tmp = new THREE.Vector3();
    const V0 = 42, G = 981, R0 = 0.27, TMAX = 0.285;   // cm/s, cm/s2, cm, s (a fall of about 40 cm)
    let wT = 0;
    const setWater = (grow) => {
      if (grow <= 0.001) { water.visible = false; return; }
      water.visible = true;
      // the tip and its direction in the yaw group's space (after the tilt)
      tipW.copy(tipP); kettle.localToWorld(tipW); yawG.worldToLocal(tipW);
      tmp.copy(tipP).add(tipT); kettle.localToWorld(tmp); yawG.worldToLocal(tmp);
      dirW.copy(tmp).sub(tipW).normalize();
      const tEnd = TMAX * grow;
      for (let i = 0; i <= WN; i++) {
        const t = (i / WN) * tEnd;
        // a slight wobble that travels down the thread and grows with the fall, as a hand-held pour has
        const wob = Math.sin(t * 46 - wT * 7) * 0.05 * cm * Math.min(1, t / 0.08) + Math.sin(t * 19 - wT * 3.1) * 0.035 * cm * Math.min(1, t / 0.12);
        const x = tipW.x + dirW.x * V0 * cm * t + wob, y = tipW.y + dirW.y * V0 * cm * t - 0.5 * G * cm * t * t;
        const vx = dirW.x * V0, vy = dirW.y * V0 - G * t, v = Math.hypot(vx, vy);
        const r = R0 * cm * Math.sqrt(V0 / v) * (i === WN ? 0.2 : 1) * (0.72 + 0.28 * Math.min(1, t / 0.012));
        const nx = -vy / v, ny = vx / v;
        for (let j = 0; j <= WM; j++) {
          const a = (j / WM) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), k = (i * (WM + 1) + j) * 3;
          wPos[k] = x + nx * r * c; wPos[k + 1] = y + ny * r * c; wPos[k + 2] = r * s;
          wNor[k] = nx * c; wNor[k + 1] = ny * c; wNor[k + 2] = s;
        }
      }
      wGeo.attributes.position.needsUpdate = true; wGeo.attributes.normal.needsUpdate = true;
    };

    /* ---------------- ground: a soft pool of light and the contact shadow ---------------- */
    const dark = kit.isDark(palette.bg);
    const pool = canvasTex(256, 256, (g, w) => {
      const grd = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
      const c = dark ? '255,236,214' : '255,255,255';
      grd.addColorStop(0, `rgba(${c},${dark ? 0.2 : 0.5})`); grd.addColorStop(0.35, `rgba(${c},${dark ? 0.09 : 0.22})`); grd.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = grd; g.fillRect(0, 0, w, w);
    }, true);
    const floor = add(new THREE.PlaneGeometry(opts.frame === 'centre' || opts.stage === 'turn' ? 3.3 : 7.4, opts.frame === 'centre' || opts.stage === 'turn' ? 3.3 : 7.4), keep(new THREE.MeshBasicMaterial({ map: pool, transparent: true, depthWrite: false, toneMapped: false })), scene);
    floor.rotation.x = -Math.PI / 2; floor.position.y = -0.002; floor.renderOrder = -2;
    const shadow = kit.contactShadow(ctx, { size: 7 * cm * 4.6, core: 1 / 2.45, opacity: dark ? 0.9 : 0.5, color: '#000000' });
    shadow.position.y = 0.001; scene.add(shadow);
    disposables.push(shadow.geometry, shadow.material, shadow.material.map);

    /* ---------------- camera and the five views ---------------- */
    const camera = new THREE.PerspectiveCamera(22, 1, 0.05, 60);
    ctx.camera = camera;
    const cur = {};
    const FIELDS = ['hn', 'yaw', 'tx', 'ty', 'tz', 'h', 'el', 'sx', 'sy', 'tilt', 'lift'];
    const viewAt = (p) => {
      let i = 0;
      while (i < KEYS.length - 2 && p > KEYS[i + 1].at) i++;
      const a = KEYS[i], b = KEYS[i + 1];
      const from = a.at + (i === 0 ? HOLD * 1.6 : HOLD), to = b.at - HOLD;
      const k = ease.inOut(clamp((p - from) / Math.max(1e-4, to - from)));
      for (const f of FIELDS) cur[f] = lerp(a[f], b[f], k);
      // a slow drift through each hold, so a resting view is never frozen
      cur.yaw += (p - (k < 0.5 ? a.at : b.at)) * 40;
      return cur;
    };
    let px = 0, pxTo = 0;
    const onMove = (e) => { const r = ctx.el.getBoundingClientRect(); pxTo = clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) - 0.5; };
    if (!ctx.still) window.addEventListener('pointermove', onMove, { passive: true });
    const narrow = () => opts.frame === 'centre' || ctx.w / ctx.h < 0.9;

    return {
      frame(t, dt = 0) {
        const turn = opts.stage === 'turn';
        const p = turn ? 0 : ctx.p, v = viewAt(p);
        // the finish eases to the chosen one
        const fk = 1 - Math.exp(-(dt || 0.016) * 5);
        for (const m of [steelBody, steelSmall]) { m.color.lerp(finTo.c, fk); m.roughness += (finTo.r - m.roughness) * fk; m.envMapIntensity += (finTo.e - m.envMapIntensity) * fk; }
        steelBright.color.lerp(finTo.b, fk);
        if (turn) { v.yaw += (ctx.p - 0.5) * 70; v.h *= 1.16; }
        if (opts.shift !== 9) v.sx = opts.shift;
        px += (pxTo - px) * (1 - Math.exp(-(dt || 0.016) * 3));
        const idle = ctx.still ? 0 : Math.sin(t * 0.35) * 1.2 + px * 5;
        yawG.rotation.y = (v.yaw + idle) * D2R;
        tiltG.rotation.z = -v.tilt * D2R;
        tiltG.position.set(PIVOT.x, PIVOT.y + v.lift * cm, 0);
        shadow.material.opacity = (dark ? 0.9 : 0.5) * (1 - clamp(v.lift / 5));
        floor.material.opacity = 1 - clamp(v.lift / 4);
        // the needle climbs while the lid is in view
        const temp = lerp(21, 93, kit.smooth(0.44, 0.58, p));
        needle.rotation.y = -dialAngle(temp) + FACE_YAW;
        wT = t; setWater(clamp((p - 0.685) / 0.115));
        // camera
        const fov = camera.fov * D2R;
        const asp = ctx.w / ctx.h;
        const dist = ((asp < 0.9 ? v.hn : opts.frame === 'centre' ? Math.max(v.h, 29 / asp) : v.h * Math.pow(Math.max(1, 1.5 / asp), 0.8)) * cm) / 2 / Math.tan(fov / 2), e = v.el * D2R;
        camera.position.set(v.tx * cm, v.ty * cm + Math.sin(e) * dist, v.tz * cm + Math.cos(e) * dist);
        camera.lookAt(v.tx * cm, v.ty * cm, v.tz * cm);
        const w = ctx.w, h = ctx.h, sx = narrow() ? 0 : v.sx, sy = narrow() ? 0 : v.sy;
        camera.setViewOffset(w, h, -sx * w, -sy * h, w, h);
        ctx.el.__onP?.(p);
      },
      resize() {},
      destroy() { window.removeEventListener('pointermove', onMove); disposables.forEach((d) => d.dispose?.()); },
    };
  },
};
