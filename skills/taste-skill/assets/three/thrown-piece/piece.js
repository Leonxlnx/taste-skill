/*
  thrown-piece - a wheel-thrown vessel made in code, for a potter or a ceramics studio without photographs of its own
  work: the piece is the page's main picture. Pinned in a [data-three-track], the scroll tells how it is made: the
  lump of clay rises into the form on a turning wheel, the wheel goes, the raw clay is dipped and the glaze climbs
  to the rim, then the glazes change. Built on kit.vessel() (lathe body, wall, rounded rim, foot ring, throw morph,
  procedural clay and glaze), kit.studioEnv('ceramic'), kit.contactShadow and the runtime's stage on pale grounds.

  Options (data-three-opts): shape (bowl | plate | cup | vase), points ({ body, inner } in cm, instead of a shape),
  glazes (a list: preset names white, celadon, amber, tenmoku, black, palette tokens accent, ink, or CSS colours;
  default ["white", "celadon", "tenmoku"]), clay (buff | white | red), fill (share of the frame height), shift (-0.4..0.4
  of the width, so words have the other side), tilt (degrees the camera looks down), seed (the speckle and the
  drips), centre (true drops every shift: stills for the stack), views (the beats, below).
  views: [{ at, throw, wet, wheel, dip, glaze, yaw, zoom, look, tilt, shift }] held at their keys (kit.keyed, 0.03
  either side) and eased between: throw 0..1 the form, wet 0..1 wet clay, wheel 0..1 the wheel head under it (it sinks
  into the floor as it goes), dip 0..1 the first glaze rising from the wax line, glaze an index into glazes (1.5: the
  second glaze half way up over the first), yaw degrees turned, zoom, look (0 foot .. 1 rim), tilt, shift as above.
  Default beats: 0 the lump on the wheel, 0.16 thrown, 0.3 fired raw clay, 0.44 dipped in the first glaze, 0.58 the
  second, 0.72 the third; the last fifth is left for the section that slides over the stage. While the wheel shows, the piece turns with time as well (not in stills).

  Laptop frame budget, measured (renderer.info, 1440x900 page, DPR 1.5): 7 draw calls with the wheel, 5 without,
  73k triangles (the vessel 72k, the wheel head 1k, two shadows, the floor); textures: the environment cube 256 px and two 512 px shadows,
  under 4 MB. No shadow maps: the rim's shadow inside the well is worked out in the vessel's shader.
*/

const DEFAULT_VIEWS = [
  { at: 0, throw: 0, wet: 1, wheel: 1, dip: 0, glaze: 0, yaw: 0, zoom: 1.75, look: 0.22, tilt: 20 },
  { at: 0.16, throw: 1, wet: 1, wheel: 1, dip: 0, glaze: 0, yaw: 40, zoom: 1.05, look: 0.45, tilt: 20 },
  { at: 0.3, throw: 1, wet: 0, wheel: 0, dip: 0, glaze: 0, yaw: 70, zoom: 1, look: 0.5, tilt: 18 },
  { at: 0.44, throw: 1, wet: 0, wheel: 0, dip: 1, glaze: 0, yaw: 110, zoom: 1, look: 0.5, tilt: 22 },
  { at: 0.58, throw: 1, wet: 0, wheel: 0, dip: 1, glaze: 1, yaw: 150, zoom: 1.1, look: 0.5, tilt: 30 },
  { at: 0.72, throw: 1, wet: 0, wheel: 0, dip: 1, glaze: 2, yaw: 190, zoom: 1, look: 0.5, tilt: 20 },
  { at: 1, throw: 1, wet: 0, wheel: 0, dip: 1, glaze: 2, yaw: 200, zoom: 1, look: 0.5, tilt: 16 },
];

export default {
  id: 'thrown-piece',
  posterAt: 0.44,
  params: {
    shape: { default: 'bowl', options: ['bowl', 'plate', 'cup', 'vase', 'tall'] },
    points: { default: null },
    glazes: { default: null },
    clay: { default: 'buff', options: ['buff', 'white', 'red'] },
    fill: { default: 0.68, min: 0.3, max: 0.9 },
    shift: { default: 0, min: -0.4, max: 0.4 },
    tilt: { default: 16, min: 0, max: 60 },
    seed: { default: 7 },
    centre: { default: false },
    views: { default: null },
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
    const wr = Math.max(R * 1.12, 9 * cm), wt = 1.4 * cm;
    // the wheel head: cast aluminium, its edge turned (kit.brushed round the lathe's tangents); its top a disc whose
    // picture is drawn once on a canvas: fine turning marks, wet slip smeared round in rings, the slurry at the foot
    const wheelMat = kit.brushed(ctx, { color: '#9b9891', roughness: 0.5, grain: 0.22, repeat: [10, 1] });
    disposables.push({ dispose: () => wheelMat.userData.dispose?.() });
    const wheel = new THREE.Group();
    const rimGeo = kit.lathe(ctx, [[wr * 0.9, -wt], [wr * 0.97, -wt], [wr, -wt * 0.88], [wr, -wt * 0.14], [wr * 0.985, -0.0005]].map(([x, y]) => new THREE.Vector2(x, y)), 96);
    wheel.add(new THREE.Mesh(rimGeo, wheelMat));
    const topTex = (() => {
      const N = 1024, c = document.createElement('canvas'); c.width = c.height = N;
      const g = c.getContext('2d'), rr = kit.rng((Number(opts.seed) || 7) + 5), cx = N / 2;
      g.fillStyle = '#8e8b85'; g.fillRect(0, 0, N, N);
      for (let r = 2; r < cx; r += 1.5) { g.strokeStyle = rr() < 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)'; g.lineWidth = 1; g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.stroke(); }
      // slip: a soft wash of wet clay turned into rings, blurred; the slurry where the clay meets the head
      g.filter = 'blur(5px)';
      for (let i = 0; i < 70; i++) {
        const r = rr() * cx * 0.97;
        g.strokeStyle = `rgba(${100 + rr() * 20},${84 + rr() * 16},${70 + rr() * 12},${0.04 + rr() * 0.1})`; g.lineWidth = 3 + rr() * 22;
        g.beginPath(); g.arc(cx, cx, r, 0, Math.PI * 2); g.stroke();
      }
      g.filter = 'blur(3px)';
      for (const rf of [(v.foot / wr) * cx, cx * 0.62]) {
        g.strokeStyle = 'rgba(96,82,70,0.7)'; g.lineWidth = rf * 0.16; g.beginPath(); g.arc(cx, cx, rf * 1.04, 0, Math.PI * 2); g.stroke();
      }
      g.filter = 'none';
      const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
    })();
    const topGeo = new THREE.CircleGeometry(wr * 0.985, 96);
    const topMat = new THREE.MeshPhysicalMaterial({ map: topTex, metalness: 0.25, roughness: 0.38, clearcoat: 0.8, clearcoatRoughness: 0.18 });
    const top = new THREE.Mesh(topGeo, topMat);
    top.rotation.x = -Math.PI / 2;
    wheel.add(top);
    scene.add(wheel);
    disposables.push(rimGeo, wheelMat, topGeo, topMat, topTex);
    // the floor: writes depth only, so the wheel sinks out of sight through it and the stage shows round the piece
    const floorGeo = new THREE.PlaneGeometry(40, 40), floorMat = new THREE.MeshBasicMaterial({ colorWrite: false });
    const floor = new THREE.Mesh(floorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2; floor.renderOrder = -2;
    scene.add(floor);
    disposables.push(floorGeo, floorMat);

    // one light: a key from the upper left, a little in front; the studio does the rest
    const key = new THREE.DirectionalLight(new THREE.Color('#fff1df'), 2.8);
    scene.environmentIntensity = 0.85;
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
    const views = (Array.isArray(opts.views) && opts.views.length > 1 ? opts.views : DEFAULT_VIEWS)
      .map((q, i, all) => ({ at: q.at ?? i / (all.length - 1), throw: q.throw ?? 1, wet: q.wet ?? 0, wheel: q.wheel ?? 0, dip: q.dip ?? 1, glaze: q.glaze ?? 0,
        yaw: q.yaw ?? 0, zoom: q.zoom ?? 1, look: q.look ?? 0.5, tilt: (q.tilt ?? opts.tilt) + (flat && !opts.views ? 20 : 0), shift: q.shift ?? opts.shift }));
    const fit = (view, lift) => {
      const vfov = (camera.fov * Math.PI) / 180;
      const hNeed = Math.max(H, R * 0.9) / opts.fill, wNeed = (R * 2.6) / opts.fill / Math.max(0.2, camera.aspect);
      const dist = Math.max(hNeed, wNeed) / 2 / Math.tan(vfov / 2) / view.zoom + R;
      const a = (view.tilt * Math.PI) / 180, y = lift + (view.look - 0.5) * H + H * 0.5;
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
      const g = Math.max(0, Math.min(glazes.length - 1, view.glaze)), gi = Math.min(glazes.length - 1, Math.floor(g)), gn = Math.min(glazes.length - 1, gi + 1);
      v.set({ throw: view.throw, wet: view.wet, dip: view.dip, glaze: glazes[gi], next: glazes[gn], mix: gn === gi ? 0 : g - gi });
      fit(view, lift);
    };
    return {
      resize() { frame(ctx.t, 0); },
      frame,
      destroy() { disposables.forEach((d) => d.dispose?.()); },
    };
  },
};
