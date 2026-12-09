/*
  thrown-piece - a wheel-thrown vessel made in code, for a potter or a ceramics studio without photographs of its own
  work: the piece is the page's main picture. Pinned in a [data-three-track], the scroll tells how it is made: the
  lump of clay rises into the form on a turning wheel, the wheel goes, the raw clay is dipped and the glaze climbs
  to the rim, then the glazes change. Built on kit.vessel() (lathe body, wall, rounded rim, foot ring, throw morph,
  procedural clay and glaze), kit.studioEnv('ceramic'), kit.contactShadow and the runtime's stage on pale grounds.

  Options (data-three-opts): shape (bowl | plate | cup | vase), points ({ body, inner } in cm, instead of a shape),
  glazes (a list: preset names white, celadon, green, blue, amber, tenmoku, rust, black, palette tokens accent, ink,
  CSS colours, or the plan's entries { name, hex } as they are: a builder pastes {"shape": big.form, "glazes":
  big.glazes}; default ["white", "celadon", "tenmoku"]), clay (buff | white | red), fill (share of the frame's width the piece
  takes, 0.47; a tall piece is held to 78% of the height), shift (-0.4..0.4
  of the width, so words have the other side), tilt (degrees the camera looks down), seed (the speckle and the
  drips), centre (true drops every shift: stills for the stack), views (the beats, below).
  views: [{ at, throw, wet, wheel, dip, glaze, yaw, zoom, look, tilt, shift }] held at their keys (kit.keyed, 0.03
  either side) and eased between: throw 0..1 the form, wet 0..1 wet clay, wheel 0..1 the wheel head under it (it sinks
  into the floor as it goes), dip 0..1 the first glaze rising from the wax line, glaze an index into glazes (1.5: the
  second glaze half way up over the first), yaw degrees turned, zoom, look (0 foot .. 1 rim), tilt, shift as above.
  order: finished-first (default) | throw-first, the default beats (beatsFor below; the keys are written to the host as
  data-three-keys). finished-first with three glazes: 0 the finished piece in the first glaze, 0.111 back on the bat as
  wet clay half pulled, 0.223 thrown, 0.334 fired raw clay, 0.446 dipped in the first glaze, 0.557 the second, 0.669
  the third, 0.78 the first again. throw-first: 0 wet clay half pulled, 0.144 thrown, 0.288 raw, 0.432 dipped, 0.576,
  0.72 the other glazes. The last fifth is left for the section that slides over the stage. A view with throw 0 shows
  the centred lump. While the wheel shows, the piece turns with time as well (not in stills).

  Laptop frame budget, measured (renderer.info, 1440x900 page, DPR 1.5): 7 draw calls with the wheel, 5 without,
  73k triangles (the vessel 72k, the wheel head 1k, two shadows, the floor); textures: the environment cube 256 px and two 512 px shadows,
  under 4 MB. No shadow maps: the rim's shadow inside the well is worked out in the vessel's shader.
*/

// The default beats for n glazes. finished-first (the default): the finished piece in the first glaze (the hero is a
// product shot), then the throw as a flashback (the piece goes back to wet clay on the bat and is pulled again), the
// fired raw clay, the dip in the first glaze, each other glaze, and the first glaze once more (the close calls back).
// throw-first: the throw, the raw clay, the dip, each other glaze. Keys evenly spaced over 0..0.78 (finished-first) or
// 0..0.72 (throw-first), so the last fifth is free for the section that slides over the stage.
export function beatsFor(n = 3, order = 'finished-first') {
  const wet = { throw: 0.72, wet: 1, wheel: 1, dip: 0, glaze: 0, zoom: 0.92, look: 0.42, tilt: 16 };
  const seq = [];
  if (order !== 'throw-first') seq.push({ throw: 1, wet: 0, wheel: 0, dip: 1, glaze: 0, tilt: 15 });
  seq.push(wet, { throw: 1, wet: 1, wheel: 1, dip: 0, glaze: 0, zoom: 0.9, look: 0.45, tilt: 18 }, { throw: 1, wet: 0, wheel: 0, dip: 0, glaze: 0, tilt: 15 },
    { throw: 1, wet: 0, wheel: 0, dip: 1, glaze: 0, tilt: 16 });
  for (let i = 1; i < n; i++) seq.push({ throw: 1, wet: 0, wheel: 0, dip: 1, glaze: i, tilt: i % 2 ? 18 : 15 });
  if (order !== 'throw-first' && n > 1) seq.push({ throw: 1, wet: 0, wheel: 0, dip: 1, glaze: n, tilt: 15 });
  const end = order === 'throw-first' ? 0.72 : 0.78;
  const out = seq.map((v, i) => ({ zoom: 1, look: 0.5, ...v, at: +((i * end) / Math.max(1, seq.length - 1)).toFixed(3), yaw: i * 32 }));
  out.push({ ...out.at(-1), at: 1, yaw: out.at(-1).yaw + 10 });
  return out;
}

export default {
  id: 'thrown-piece',
  posterAt: 0,
  beatsFor,
  params: {
    shape: { default: 'bowl', options: ['bowl', 'plate', 'cup', 'vase', 'tall'] },
    points: { default: null },
    glazes: { default: null },
    clay: { default: 'buff', options: ['buff', 'white', 'red'] },
    fill: { default: 0.47, min: 0.2, max: 0.9 },
    shift: { default: 0, min: -0.4, max: 0.4 },
    tilt: { default: 16, min: 0, max: 60 },
    seed: { default: 7 },
    centre: { default: false },
    views: { default: null },
    order: { default: 'finished-first', options: ['finished-first', 'throw-first'] },
  },

  async mount(ctx) {
    const { THREE, scene, opts, palette, kit } = ctx;
    const cm = 0.1;
    const glazes = (Array.isArray(opts.glazes) && opts.glazes.length ? opts.glazes : ['white', 'celadon', 'tenmoku']);
    const env = kit.studioEnv(ctx, { preset: 'ceramic', warmth: 0.35 });
    scene.environment = env;
    const disposables = [env];
    const group = new THREE.Group();
    scene.add(group);

    const v = kit.vessel(ctx, { shape: opts.shape, points: opts.points, clay: opts.clay, seed: Number(opts.seed) || 7, throw: 1, glaze: glazes[0] });
    group.add(v.group);
    disposables.push(v);
    const H = v.height, R = v.radius, flat = H < R * 0.5;   // a plate is seen from higher up

    // the wheel head: a cast disc, satin grey under a film of slip, a little wider than the piece
    const wr = Math.max(R * 1.2, 9 * cm), wt = 1.8 * cm;
    // the bat on the wheel head: matte plaster, damp where the slurry ran, faint turning marks; its top drawn once on a
    // canvas. Nothing shiny: a polished wheel reads as a machine part, not a studio
    const batMat = new THREE.MeshStandardMaterial({ color: '#aaa296', roughness: 0.94, metalness: 0 });
    const wheel = new THREE.Group();
    const rimGeo = kit.lathe(ctx, [[wr * 0.9, -wt], [wr * 0.975, -wt], [wr, -wt * 0.85], [wr, -wt * 0.15], [wr * 0.985, -0.0005]].map(([x, y]) => new THREE.Vector2(x, y)), 96);
    wheel.add(new THREE.Mesh(rimGeo, batMat));
    const topTex = (() => {
      const N = 1024, c = document.createElement('canvas'); c.width = c.height = N;
      const g = c.getContext('2d'), rr = kit.rng((Number(opts.seed) || 7) + 5), cx = N / 2;
      g.fillStyle = '#b9b2a6'; g.fillRect(0, 0, N, N);
      for (let r = 2; r < cx; r += 2) { g.strokeStyle = rr() < 0.5 ? 'rgba(255,255,255,0.025)' : 'rgba(0,0,0,0.025)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.stroke(); }
      // damp plaster and slurry: a soft wash, heaviest near the clay, thrown outwards in a few rings
      g.filter = 'blur(10px)';
      for (let i = 0; i < 40; i++) {
        const r = Math.pow(rr(), 1.6) * cx * 0.95;
        g.strokeStyle = `rgba(${110 + rr() * 20},${96 + rr() * 14},${82 + rr() * 12},${0.05 + rr() * 0.12})`; g.lineWidth = 6 + rr() * 30;
        g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.stroke();
      }
      const damp = g.createRadialGradient(cx, cx, 0, cx, cx, cx * 0.75);
      damp.addColorStop(0, 'rgba(104,92,80,0.7)'); damp.addColorStop(0.6, 'rgba(104,92,80,0.35)'); damp.addColorStop(1, 'rgba(120,106,92,0)');
      g.fillStyle = damp; g.fillRect(0, 0, N, N);
      g.filter = 'none';
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    })();
    const topGeo = new THREE.CircleGeometry(wr * 0.985, 96);
    const topMat = new THREE.MeshStandardMaterial({ map: topTex, metalness: 0, roughness: 0.88 });
    const top = new THREE.Mesh(topGeo, topMat);
    top.rotation.x = -Math.PI / 2;
    wheel.add(top);
    scene.add(wheel);
    disposables.push(rimGeo, batMat, topGeo, topMat, topTex);
    // the floor: writes depth only, so the wheel sinks out of sight through it and the stage shows round the piece
    const floorGeo = new THREE.PlaneGeometry(40, 40), floorMat = new THREE.MeshBasicMaterial({ colorWrite: false });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2; floor.renderOrder = -2;
    scene.add(floor);
    disposables.push(floorGeo, floorMat);

    // one light: a key from the upper left, a little in front; the studio does the rest
    const key = new THREE.DirectionalLight(new THREE.Color('#fff1df'), 3.1);
    scene.environmentIntensity = 0.75;
    key.position.set(-2.6, 3.6, 2.2);
    scene.add(key);
    v.set({ sun: key.position.clone() });
    // shadows: a tight dark contact under the foot, and the soft shadow the key throws to the right and back
    const dark = kit.isDark(palette.bg);
    const contact = kit.contactShadow(ctx, { size: v.foot * 4.2, core: 1 / 2.1, opacity: dark ? 0.8 : 0.66 });
    const cast = kit.contactShadow(ctx, { size: R * 3.6, opacity: dark ? 0.55 : 0.42, squash: 0.58 });
    cast.rotation.z = -0.65;
    for (const s of [contact, cast]) { scene.add(s); disposables.push(s.geometry, s.material, s.material.map); }

    const camera = new THREE.PerspectiveCamera(20, 1, 0.05, 60);
    ctx.camera = camera;
    const views = (Array.isArray(opts.views) && opts.views.length > 1 ? opts.views : beatsFor(glazes.length, opts.order))
      .map((q, i, all) => ({ at: q.at ?? i / (all.length - 1), throw: q.throw ?? 1, wet: q.wet ?? 0, wheel: q.wheel ?? 0, dip: q.dip ?? 1, glaze: q.glaze ?? 0,
        yaw: q.yaw ?? 0, zoom: q.zoom ?? 1, look: q.look ?? 0.5, tilt: (q.tilt ?? opts.tilt) + (flat && !opts.views ? 20 : 0), shift: q.shift ?? opts.shift }));
    ctx.el.dataset.threeKeys = views.filter((q, i) => i < views.length - 1 || q.at < 1).map((q) => q.at).join(',');
    const fit = (view, lift) => {
      const vfov = (camera.fov * Math.PI) / 180;
      // fill: the share of the frame's width the piece takes (on a portrait frame most of it); a tall piece is held to
      // 78% of the height as it is seen from the tilt
      const a = (view.tilt * Math.PI) / 180, asp = Math.max(0.2, camera.aspect);
      const share = asp < 1 ? Math.min(0.86, opts.fill * 1.75) : opts.fill;
      const seenH = H * Math.cos(a) + 2 * R * Math.sin(a);
      const vis = Math.max((2 * R) / share / asp, seenH / 0.78);
      const dist = vis / 2 / Math.tan(vfov / 2) / view.zoom + R * 0.35;
      const y = lift + (view.look - 0.5) * H + H * 0.5;
      camera.position.set(0, y + Math.sin(a) * dist, Math.cos(a) * dist);
      camera.lookAt(0, y, 0);
      const sh = opts.centre ? 0 : view.shift;
      if (sh) camera.setViewOffset(ctx.w, ctx.h, -sh * ctx.w, 0, ctx.w, ctx.h); else camera.clearViewOffset();
    };
    let spin = 0;
    const frame = (t, dt = 0) => {
      const view = kit.keyed(views, ctx.p);
      const wh = kit.clamp(view.wheel), lift = wt * wh;
      if (!ctx.still) spin += (dt || 0) * 2.2 * wh;
      // the piece sits on the wheel head; as the wheel sinks into the floor the piece comes down with it
      wheel.position.y = lift - (1 - wh) * (wt + 0.02);
      wheel.visible = wh > 0.001;
      group.position.y = lift;
      contact.position.y = lift + 0.0008; cast.position.y = lift + 0.0006;
      const sun = key.position.clone().normalize();
      cast.position.x = -sun.x * R * 0.55; cast.position.z = -sun.z * R * 0.55;
      group.rotation.y = (view.yaw * Math.PI) / 180 + spin;
      wheel.rotation.y = group.rotation.y;
      // the glaze index wraps (glaze n is the first again, rising over the last: the close calls back to the hero)
      const ng = glazes.length, g = Math.max(0, Math.min(ng, view.glaze)), f = Math.floor(g), gi = f % ng, gn = (f + 1) % ng;
      v.set({ throw: view.throw, wet: view.wet, dip: view.dip, glaze: glazes[gi], next: glazes[gn], mix: gn === gi ? 0 : g - f });
      fit(view, lift);
    };
    return {
      resize() { frame(ctx.t, 0); },
      frame,
      destroy() { disposables.forEach((d) => d.dispose?.()); },
    };
  },
};
