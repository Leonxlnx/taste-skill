/*
  product-turn - the one product, made from its real profile, turning as the page scrolls. For a hero (the object
  fills most of the frame's height) or a pinned turn ([data-three-track]: the object turns once over the track).

  Shapes (sizes in cm, the way the thing is made): bottle (500 ml, 29.9 tall, lightly tinted glass with the oil inside
  up to just below the shoulder, a cap, a warm paper label wrapped round 200 degrees and centred on the front), can (330 ml, 12.25 tall, aluminium with the print round the wall), jar (50 ml cosmetic jar:
  thick frosted glass, the cream inside, a lid in the brand colour), vase (22 tall, glazed, open at the top).
  Centripetal Catmull-Rom profiles turned on a lathe (straight walls stay straight); no model files, no image
  textures: the label and the print are drawn on a canvas in the page's display font.
  Light: one studio (a key box upper left, a rim strip, a floor bounce) as a prefiltered environment, plus one key
  light; a contact shadow on the page's ground, dark to the edge of the foot and then a short soft tail. Neutral tone mapping, so the palette colours stay true. Glass
  pieces paint the page's ground into the canvas (transmission needs something behind it).

  Options (data-three-opts): shape, material (auto | glass | ceramic | metal | matte), color (the body; default
  --accent), label and sub (the name and a small line printed on the label, '' for none), turn (turns over the whole
  progress, 0-1.5), idle (peak degrees a second of a slow eased rock around the front while the scroll rests: at most
  4 times that many degrees either way, never past 12, about 25 s a swing at the default 2; the label never turns
  away and the pose at 60 s is the pose at 0 give or take the rock), drag (true: a horizontal drag on the host turns
  it, a full width is a full turn; on release it eases back to the front, so the label comes home), fill (share of the frame height the object fills),
  shift (moves it across the frame, -0.4..0.4 of the width, so a headline can have the other side), tilt (degrees the
  camera looks down), start (degrees turned at progress 0; the label faces the viewer at 0), clear (clear glass).
  views: beats for a pinned track, instead of the even turn: [{ at, yaw, zoom, look, tilt, shift }], at = progress of
  the key, yaw = degrees turned from the start, zoom = times closer than the whole object (1 = whole), look = the
  height on the object the camera centres (0 foot, 0.5 middle, 1 top), tilt and shift as above. Each view rests
  0.03 of the progress either side of its key and eases to the next (kit.keyed); captions take the same windows
  (data-three-caption). centre: true drops every shift (stills for the stack).

  Laptop frame budget, measured (renderer.info, 1440x900 page, host 760x820 at DPR 1.5): bottle 9 calls, 87k
  triangles (glass adds the transmission pass: the opaque scene drawn once more at half size); can 4 calls, 39k;
  jar 6 calls, 92k (transmission); vase 2 calls, 67k. Textures: environment cube 256 px, one label 1024 or 2048
  wide, the shadow 256 px: under 6 MB.
*/

const SHAPES = ['bottle', 'can', 'jar', 'vase'];

export default {
  id: 'product-turn',
  posterAt: 0,
  params: {
    shape: { default: 'bottle', options: SHAPES },
    material: { default: 'auto', options: ['auto', 'glass', 'ceramic', 'metal', 'matte'] },
    color: { default: '' },
    label: { default: '' },
    sub: { default: '' },
    turn: { default: 0.5, min: 0, max: 1.5 },
    idle: { default: 2, min: 0, max: 6 },
    drag: { default: true },
    fill: { default: 0.84, min: 0.3, max: 0.94 },
    shift: { default: 0, min: -0.4, max: 0.4 },
    tilt: { default: 9, min: 0, max: 25 },
    start: { default: -24, min: -180, max: 180 },
    clear: { default: false },
    views: { default: null },
    centre: { default: false },
  },

  async mount(ctx) {
    const { THREE, scene, opts, palette, kit } = ctx;
    const cm = 0.1;   // world unit = 10 cm
    // a metal object (the can, or material: metal) gets the metal studio: a room that is not the page ground
    const isMetal = opts.material === 'metal' || (opts.material === 'auto' && opts.shape === 'can');
    const env = kit.studioEnv(ctx, { warmth: 0.2, preset: isMetal ? 'metal' : 'page' });
    scene.environment = env;
    const body = new THREE.Color(opts.color || palette.accent);
    const darkGround = kit.isDark(palette.bg);
    const group = new THREE.Group();
    scene.add(group);
    const disposables = [env];

    const V = (pts) => pts.map(([r, y]) => new THREE.Vector2(r * cm, y * cm));
    // a smooth profile through the points, closed to the axis at both ends; keep: indexes of sharp points
    // centripetal Catmull-Rom: passes every point with no overshoot, so straight walls stay straight
    const profile = (pts, n = 160) => {
      const curve = new THREE.CatmullRomCurve3(V(pts).map((v) => new THREE.Vector3(v.x, v.y, 0)), false, 'centripetal');
      const out = curve.getSpacedPoints(n).map((v) => new THREE.Vector2(Math.max(0, v.x), v.y));
      out[0].x = 0; out[out.length - 1].x = 0;
      return out;
    };
    // the widest radius of a profile between two heights (cm), for a printed band that sits just outside it
    const widest = (pts, y0, y1) => profile(pts, 400).filter((v) => v.y >= y0 * cm && v.y <= y1 * cm).reduce((m, v) => Math.max(m, v.x), 0) / cm;
    // kit.lathe writes tangents round the axis (the brushed metal's anisotropy needs them)
    const lathe = (pts, n, seg = 96) => kit.lathe(ctx, profile(pts, n), seg);

    const mats = {
      // tinted glass (the body colour lives in the glass, as in an oil or a spirits bottle); opts.clear for clear glass
      glass: () => new THREE.MeshPhysicalMaterial({ color: '#ffffff', metalness: 0, roughness: 0.05, transmission: 1, thickness: 0.6, ior: 1.5, envMapIntensity: 1.25, specularIntensity: 1, attenuationColor: opts.clear ? new THREE.Color(kit.mixHex('#ffffff', palette.accent, 0.1)) : body.clone(), attenuationDistance: opts.clear ? 3 : 0.55 }),
      ceramic: (c = body) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.12, envMapIntensity: 0.9 }),
      // brushed round the axis: streaked roughness and anisotropy (kit.brushed), darker towards the foot
      metal: (c = '#d9dbde') => { if (!isMetal) return new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.26, metalness: 1, envMapIntensity: 1.1 });   // a small cap on glass: plain
        const m = kit.brushed(ctx, { color: c, roughness: 0.3, grain: 0.45, repeat: [3, 4] }); disposables.push(m.roughnessMap); return kit.footOcclusion(m, { floorY: -height * cm / 2, height: 0.12, strength: 0.3 }); },
      matte: (c = body) => new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.78, metalness: 0, sheen: 0.3, sheenRoughness: 0.8, sheenColor: new THREE.Color('#ffffff'), envMapIntensity: 0.8 }),
      printed: (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.3, metalness: 0.35, clearcoat: 0.6, clearcoatRoughness: 0.2, envMapIntensity: 1 }),
      paper: (map) => new THREE.MeshPhysicalMaterial({ map, roughness: 0.72, metalness: 0, envMapIntensity: 0.7, side: THREE.DoubleSide }),
    };
    const material = (shape) => (opts.material !== 'auto' ? opts.material : { bottle: 'glass', can: 'metal', jar: 'glass', vase: 'ceramic' }[shape]);
    const font = kit.pageFont(ctx.el);
    const band = (w, h, ground, ink, sub) => kit.labelTexture(ctx, {
      w, h, ground, ink,
      lines: opts.label ? [{ text: opts.label, font: `${font.weight} ${Math.round(h * 0.2)}px ${font.family}`, x: w * 0.5, y: sub ? h * 0.42 : h * 0.5 }].concat(sub ? [{ text: sub, font: `500 ${Math.round(h * 0.075)}px ${font.family}`, x: w * 0.5, y: h * 0.66, alpha: 0.72 }] : []) : [],
    });
    const lum = (h) => { const c = new THREE.Color(h); return 0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b; };   // linear
    const add = (geo, mat, y = 0) => { const m = new THREE.Mesh(geo, mat); m.position.y = y; group.add(m); disposables.push(geo, mat); return m; };
    // depth: the light that comes through (the glass's transmission, a liquid's colour) is darker where the surface
    // turns away from the eye, as a longer path through glass or oil would make it
    const edgeDark = (mat, low) => {
      mat.onBeforeCompile = (sh) => {
        sh.fragmentShader = sh.fragmentShader.replace('#include <transmission_fragment>', `#include <transmission_fragment>
          totalDiffuse *= mix(${low.toFixed(2)}, 1.0, pow(saturate(dot(normal, normalize(vViewPosition))), 0.6));`);
      };
      mat.customProgramCacheKey = () => 'edge' + low;
      return mat;
    };
    // the label faces the viewer at progress 0: its middle sits at -start, so the group's start turn brings it round
    const front = -(opts.start * Math.PI) / 180;

    // glass refracts what is behind it: the canvas takes the page's ground (opaque), or the glass would show blank
    if (material(opts.shape) === 'glass') scene.background = new THREE.Color(palette.bg);
    let height = 0, radius = 0, foot = 0;   // foot: the radius it stands on (cm), for the contact shadow
    const shape = opts.shape;
    const kind = material(shape);

    if (shape === 'bottle') {
      // 500 ml: body 7.3 across, heel rounded, long shoulder, neck 2.6 across, a rolled lip under a cap
      const outer = [[0, 0], [2.9, 0.02], [3.5, 0.3], [3.66, 1.1], [3.68, 9], [3.66, 16.5], [3.4, 19.3], [2.6, 21.8], [1.6, 23.7], [1.32, 25], [1.3, 27.4], [0.9, 27.6], [0, 27.6]];
      // the glass: lightly tinted, so the oil inside reads darker than the empty shoulder above it
      const glassMat = kind === 'glass' ? mats.glass() : mats[kind]();
      if (kind === 'glass' && !opts.clear) { glassMat.attenuationColor = body.clone().lerp(new THREE.Color('#ffffff'), 0.4); glassMat.attenuationDistance = 0.42; glassMat.thickness = 0.35; }
      add(lathe(outer, 220), kind === 'glass' ? edgeDark(glassMat, 0.62) : glassMat);
      if (kind === 'glass') {
        // the oil: the inside of the glass up to just below the shoulder, flat on top. Opaque, so the glass's
        // transmission pass sees it and refracts it (a transmissive liquid inside transmissive glass draws nothing)
        const fillTo = 15.2;
        const liquid = [[0, 0.45], [3.1, 0.5], [3.36, 1.4], [3.38, 9], [3.36, fillTo - 0.05], [3.2, fillTo], [0, fillTo]];
        const oil = new THREE.Color(kit.mixHex('#' + body.getHexString(), '#c8b04a', 0.22)).lerp(new THREE.Color(palette.ink), 0.28);
        add(lathe(liquid, 90), edgeDark(new THREE.MeshPhysicalMaterial({ color: oil, roughness: 0.32, envMapIntensity: 0.35 }), 0.38));
      }
      // the cap: a short cylinder with a soft top edge, in the ink or the accent
      const capPts = [[0, 0], [1.6, 0], [1.66, 0.3], [1.66, 3.3], [1.5, 3.62], [0, 3.66]];
      add(lathe(capPts, 40, 64), mats.metal(kit.mixHex(palette.ink, '#808080', darkGround ? 0.55 : 0.1)), 26.2 * cm).material.roughness = 0.38;
      if (opts.label) {
        // a paper label wrapped round 200 degrees of the body, centred on the front, so both its ends sit past the
        // silhouette at progress 0. Three panels: the front 110 degrees carries the type, two plain wings carry the
        // paper round the sides (a single texture would average its type into the paper at the silhouette, where the
        // deep mip levels are read, and show dark dashes there). Each texture keeps the paper's own proportions (arc
        // length x height), so the type is not stretched. Warm paper, a faint edge where the paper ends.
        const rl = widest(outer, 4.8, 12.4) + 0.02;   // just outside the glass, or the glass draws over the paper
        const deg = Math.PI / 180, arc = 200 * deg, arcC = 110 * deg, wing = (arc - arcC) / 2, lh = 7.2;
        const paper = kit.mixHex(kit.mixHex(palette.bg, '#ffffff', 0.7), '#f1e6cf', 0.38);
        const edge = 'rgba(60,45,20,0.2)';
        const panel = (a0, len, tex) => {
          // transparent (at full opacity): left out of the glass's transmission pass, so the glass beside the label
          // never shows a refracted second copy of it
          const m = mats.paper(tex); m.side = THREE.FrontSide; m.transparent = true; m.roughness = 0.82; m.envMapIntensity = 0.55; m.specularIntensity = 0.35;
          add(new THREE.CylinderGeometry(rl * cm, rl * cm, lh * cm, Math.max(8, Math.round(len / deg)), 1, true, a0, len), m, 9.2 * cm);
          disposables.push(tex);
        };
        const W = 2048, Hh = Math.round((W * lh) / (rl * arcC)), pxcm = W / (rl * arcC), e = Math.max(2, Math.round(pxcm * 0.035));
        panel(front - arcC / 2, arcC, kit.labelTexture(ctx, {
          w: W, h: Hh, ground: paper, ink: palette.ink,
          lines: [{ text: opts.label, font: `${font.weight} ${Math.round(pxcm * 1.25)}px ${font.family}`, x: W / 2, y: opts.sub ? Hh * 0.43 : Hh * 0.5 }]
            .concat(opts.sub ? [{ text: opts.sub, font: `500 ${Math.round(pxcm * 0.36)}px ${font.family}`, x: W / 2, y: Hh * 0.43 + pxcm * 1.25, alpha: 0.7 }] : []),
          draw(g, w, h) { g.fillStyle = edge; g.fillRect(0, 0, w, e); g.fillRect(0, h - e, w, e); },
        }));
        // the wings: paper, the same edge top and bottom, and the cut end of the paper on the outer side
        const ww = 256, wh = Math.round((ww * lh) / (rl * wing)), we = Math.max(1, Math.round((e * wh) / Hh));
        const wingTex = (endAt) => kit.labelTexture(ctx, { w: ww, h: wh, ground: paper, ink: palette.ink,
          draw(g, w, h) { g.fillStyle = edge; g.fillRect(0, 0, w, we); g.fillRect(0, h - we, w, we); g.fillRect(endAt ? w - 2 : 0, 0, 2, h); } });
        panel(front - arc / 2, wing, wingTex(0));
        panel(front + arcC / 2, wing, wingTex(1));
      }
      height = 29.9; radius = 3.7; foot = 3.6;
    } else if (shape === 'can') {
      const outer = [[0, 0.55], [1.9, 0.25], [2.55, 0.02], [2.95, 0.18], [3.28, 0.9], [3.3, 1.4], [3.3, 6], [3.3, 10.6], [3.15, 11.35], [2.8, 11.85], [2.74, 12.05], [2.82, 12.22], [2.62, 12.25], [2.5, 12.0], [0, 12.0]];
      height = 12.25;
      add(lathe(outer, 200), mats.metal('#e4e6e9'));
      // the print covers the straight wall; drawn round the whole can, the word on the front
      const hex = '#' + body.getHexString();
      const tex = kit.labelTexture(ctx, { w: 2048, h: 1024, ground: hex, ink: lum(hex) < 0.3 ? '#ffffff' : palette.ink,
        lines: opts.label ? [{ text: opts.label, font: `${font.weight} 300px ${font.family}`, x: 1024, y: 470 }].concat(opts.sub ? [{ text: opts.sub, font: `500 64px ${font.family}`, x: 1024, y: 760, alpha: 0.8 }] : []) : [] });
      const rb = widest(outer, 1.3, 10.7) + 0.012;
      add(new THREE.CylinderGeometry(rb * cm, rb * cm, 9.3 * cm, 128, 1, true, front + Math.PI, Math.PI * 2), mats.printed(tex), 6.0 * cm);
      // the tab, a small flat ring on the lid
      const tab = add(new THREE.TorusGeometry(0.55 * cm, 0.12 * cm, 8, 24), mats.metal('#c8cbd0'), 12.08 * cm);
      tab.rotation.x = Math.PI / 2; tab.scale.set(1.6, 1, 0.3); tab.position.z = 0.9 * cm;
      height = 12.25; radius = 3.3; foot = 2.9;
    } else if (shape === 'jar') {
      // a 50 ml cosmetic jar: thick frosted glass with a heavy base, the cream inside, a lid in the brand colour
      const outer = [[0, 0], [3.0, 0], [3.4, 0.12], [3.55, 0.5], [3.58, 1.2], [3.58, 3.6], [3.5, 4.05], [3.25, 4.2], [3.2, 4.75], [0, 4.75]];
      scene.background = new THREE.Color(palette.bg);
      add(lathe(outer, 160), new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.16, transmission: 1, thickness: 1.6, ior: 1.5,
        attenuationColor: new THREE.Color(kit.mixHex('#ffffff', palette.bg, 0.5)), attenuationDistance: 1.2, envMapIntensity: 1.1 }));
      add(lathe([[0, 1.1], [2.9, 1.1], [3.08, 1.3], [3.1, 3.55], [2.7, 3.7], [0, 3.72]], 80), new THREE.MeshPhysicalMaterial({ color: kit.mixHex(palette.bg, '#ffffff', 0.75), roughness: 0.6, sheen: 0.4, sheenColor: new THREE.Color('#ffffff') }));
      const lid = [[0, 0], [3.5, 0], [3.66, 0.12], [3.7, 0.5], [3.7, 1.45], [3.6, 1.66], [3.3, 1.72], [0, 1.74]];
      add(lathe(lid, 80), opts.material === 'metal' ? mats.metal() : mats.matte(body), 4.3 * cm);
      height = 6.04; radius = 3.7; foot = 3.5;
    } else if (shape === 'vase') {
      const outer = [[0, 0.5], [2.6, 0.45], [2.9, 0], [3.4, 0.05], [4.9, 3], [5.6, 7.5], [5.4, 11.5], [4.3, 15], [2.6, 18.3], [2.2, 19.6], [2.35, 21], [2.75, 21.9], [2.85, 22.05]];
      const inner = [[2.45, 22.05], [2.3, 21.2], [1.85, 19.6], [2.2, 18.2], [3.95, 15], [5.0, 11.5], [5.15, 7.5], [4.5, 3.2], [2.8, 1.1], [0, 1.05]];
      const pts = profile(outer.concat(inner), 260);
      pts[0].x = 0;
      height = 22.05;
      const g = kit.lathe(ctx, pts, 128);
      add(g, kind === 'glass' ? mats.glass() : mats[kind]());
      height = 22.05; radius = 5.6; foot = 3.3;
    }

    // centre the object on its height
    group.position.y = -height * cm / 2;
    // the contact shadow: dark right to the edge of the foot, then a short soft tail on the ground
    const shadowSize = radius * cm * 3.4;
    const shadow = kit.contactShadow(ctx, { size: foot * cm * 5.2, core: 1 / 2.6, opacity: darkGround ? 0.78 : 0.58 });
    shadow.position.y = -height * cm / 2 + 0.001;
    scene.add(shadow);
    disposables.push(shadow.geometry, shadow.material, shadow.material.map);

    const key = new THREE.DirectionalLight(0xffffff, 1.4);
    key.position.set(-3, 4, 3);
    scene.add(key);

    const camera = new THREE.PerspectiveCamera(20, 1, 0.05, 50);
    ctx.camera = camera;
    const tilt = (opts.tilt * Math.PI) / 180;
    const views = Array.isArray(opts.views) && opts.views.length > 1
      ? opts.views.map((v, i, all) => ({ at: v.at ?? i / (all.length - 1), yaw: v.yaw ?? 0, zoom: v.zoom ?? 1, look: v.look ?? 0.5, tilt: v.tilt ?? opts.tilt, shift: v.shift ?? opts.shift })) : null;
    let view = null;
    const fit = () => {
      // distance so the object's height (and its width on a narrow frame) fills opts.fill
      const vfov = (camera.fov * Math.PI) / 180;
      const hNeed = (height * cm) / opts.fill, wNeed = Math.max((radius * 2.4 * cm) / opts.fill, shadowSize * 1.08) / Math.max(0.2, camera.aspect);
      const dist = Math.max(hNeed, wNeed) / 2 / Math.tan(vfov / 2) + radius * cm;
      const w = ctx.w, h = ctx.h;
      if (view) {
        // a view: closer by its zoom, centred on a height of the object, from its own tilt
        const d = dist / view.zoom, a = (view.tilt * Math.PI) / 180, y = (view.look - 0.5) * height * cm;
        camera.position.set(0, y + Math.sin(a) * d, Math.cos(a) * d);
        camera.lookAt(0, y, 0);
        const sh = opts.centre ? 0 : view.shift;
        if (sh) camera.setViewOffset(w, h, -sh * w, 0, w, h); else camera.clearViewOffset();
        return;
      }
      camera.position.set(0, Math.sin(tilt) * dist, Math.cos(tilt) * dist);
      camera.lookAt(0, 0, 0);
      const shift = opts.centre ? 0 : opts.shift;
      if (shift) camera.setViewOffset(w, h, -shift * w, 0, w, h); else camera.clearViewOffset();
    };

    const start = (opts.start * Math.PI) / 180;
    // drag: the visitor may turn it all the way; let go, it eases back to the nearest front (whole turns kept)
    let dragTurn = 0, dragging = false, lastX = 0;
    const host = ctx.el;
    const down = (e) => { if (e.button > 0) return; dragging = true; lastX = e.clientX; host.setPointerCapture?.(e.pointerId); };
    const move = (e) => { if (!dragging) return; dragTurn += ((e.clientX - lastX) / Math.max(1, ctx.w)) * Math.PI * 2; lastX = e.clientX; };
    const up = () => { dragging = false; };
    if (opts.drag && !ctx.still) {
      host.style.touchAction = 'pan-y';
      host.style.cursor = 'grab';
      host.addEventListener('pointerdown', down);
      host.addEventListener('pointermove', move);
      host.addEventListener('pointerup', up);
      host.addEventListener('pointercancel', up);
    }
    return {
      resize() { fit(); },
      frame(t, dt = 0) {
        // idle: a slow sine rock around the front while the scroll rests, eased at both ends by the sine itself
        // (peak speed opts.idle degrees a second, amplitude 4 s of that, at most 12 degrees either way), so the
        // label's 110 degree front never turns away; 0 at t = 0, as the poster. Bounded: no drift over minutes.
        const speed = (opts.idle * Math.PI) / 180, amp = (Math.min(12, opts.idle * 4) * Math.PI) / 180;
        const idle = speed > 0 ? amp * Math.sin((t * speed) / amp) : 0;
        if (!dragging && dragTurn) {
          const home = Math.round(dragTurn / (Math.PI * 2)) * Math.PI * 2;
          dragTurn += (home - dragTurn) * (1 - Math.exp(-(dt || 0.016) * 2.5));
          if (Math.abs(home - dragTurn) < 1e-3) dragTurn = 0;
        }
        if (views) {
          view = kit.keyed(views, ctx.p);
          group.rotation.y = start + (view.yaw * Math.PI) / 180 + idle + dragTurn;
          fit();
          return;
        }
        group.rotation.y = start + ctx.p * opts.turn * Math.PI * 2 + idle + dragTurn;
        if (!camera.userData.fit) { fit(); camera.userData.fit = true; }
      },
      destroy() {
        host.removeEventListener('pointerdown', down); host.removeEventListener('pointermove', move);
        host.removeEventListener('pointerup', up); host.removeEventListener('pointercancel', up);
        disposables.forEach((d) => d.dispose?.());
      },
    };
  },
};
