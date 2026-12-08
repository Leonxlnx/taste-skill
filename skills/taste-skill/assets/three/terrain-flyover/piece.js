/*
  terrain-flyover - a relief model of the place, flown over as the page scrolls: the ridges, the valley, the route
  through it. For a place, a route, an outdoor brand, a vineyard on a slope, a trail, a race. It reads as a studio
  relief model (one material in the page's colours, contour lines cut into it, one low sun), not as a satellite
  picture: no textures, no greens and browns from nowhere.

  The ground is a heightfield from seeded noise (ridged mountains, a rolling valley floor carved along the route, so
  the route follows real low ground). The sun's light and the shadows the ridges throw are worked out once on the CPU
  and kept in the vertex colours, so a frame costs one unlit draw. The shader adds the contour lines (every
  `contour` units, every fifth one stronger, antialiased with fwidth and thinned where they would crowd), read from
  the heights with Catmull-Rom weights per pixel so they run smooth through the grid's triangles, and the route, cut
  from a distance field drawn once from above (flat on the ground at any height, a crisp antialiased edge at any
  size, its width tapering toward the camera, drawn up to the head). Fog in the
  page's ground colour takes the far edges, so the model never shows an edge and the sky is the page itself: the
  headline sits there.

  Scroll: the camera rides behind the head of the route and comes down as it goes; the route is drawn in the accent
  up to the head and in a pale tint of it ahead, a small marker stands at the head. HTML elements inside the host
  with data-three-at="0..1" (a place along the route) are pinned to that point and show as the place comes into view ahead.

  Options (data-three-opts): seed (another place), relief (height of the ridges, 0.5-2), contour (spacing, 0 for
  none), route (true/false), fly (how much of the route the progress covers, 0.2-1), height (camera height, 0.6-3),
  sun (degrees round, 0-360), color (the lit ground, default the page's surface), line (the route, default --accent).

  Laptop frame budget, measured (renderer.info, 1440x900 host at DPR 1.5): 2 draw calls, 81k triangles (a 200 x 200
  grid and the marker), 2 textures (the 512 x 2048 route field, about 5 MB with mipmaps; the 201 x 201 float
  heights, 160 KB); no shadow map, no post pass. Building the model takes about 200 ms on a laptop CPU, once.
*/

export default {
  id: 'terrain-flyover',
  posterAt: 0,
  params: {
    seed: { default: 7, min: 1, max: 9999 },
    relief: { default: 1, min: 0.5, max: 2 },
    contour: { default: 0.05, min: 0, max: 0.4 },
    route: { default: true },
    fly: { default: 0.55, min: 0.2, max: 1 },
    height: { default: 1.3, min: 0.6, max: 3 },
    sun: { default: 160, min: 0, max: 360 },
    color: { default: '' },
    line: { default: '' },
  },

  async mount(ctx) {
    const { THREE, scene, opts, palette, kit } = ctx;
    const N = 200, S = 24;                     // grid cells, model size in world units (the camera stays inside it)
    const noise = kit.noise2(opts.seed);
    const dark = kit.isDark(palette.bg);

    // the route: a gentle S through the model, in plan (x, z), from near to far
    const R = kit.rng(opts.seed * 31 + 5);
    const plan = [];
    for (let i = 0; i <= 7; i++) {
      const z = S * 0.36 - (i / 7) * S * 0.72;
      const x = Math.sin(i * 0.95 + R() * 0.8) * S * 0.07 + (R() - 0.5) * S * 0.04;
      plan.push(new THREE.Vector2(x, z));
    }
    const planPts = new THREE.SplineCurve(plan).getSpacedPoints(400);
    const distToRoute = (x, z) => { let m = 1e9; for (let i = 0; i < planPts.length; i += 2) { const dx = x - planPts[i].x, dz = z - planPts[i].y; const d = dx * dx + dz * dz; if (d < m) m = d; } return Math.sqrt(m); };

    // the height at (x, z): ridges away from the route, a valley floor along it that still rolls
    const relief = 1.6 * opts.relief;
    const heightAt = (x, z) => {
      const u = x / 12, v = z / 12;
      // four octaves each: the finest keeps about seven grid points a wave; finer ones fell between the points and
      // came out as steps in the contour lines
      const ridge = noise.ridged(u * 2.1 + 11, v * 2.1 - 7, 4);
      const hills = noise.fbm(u * 1.6 - 3, v * 1.6 + 5, 4) * 0.5 + 0.5;
      const valley = kit.smooth(0.15, 2.4, distToRoute(x, z));   // 0 on the route, 1 away from it
      return relief * (0.04 + 0.32 * hills * (0.4 + 0.6 * valley) + 0.95 * ridge * ridge * valley * valley);
    };

    const geo = new THREE.PlaneGeometry(S, S, N, N);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position;
    const H = new Float32Array(pos.count);
    for (let i = 0; i < pos.count; i++) { H[i] = heightAt(pos.getX(i), pos.getZ(i)); pos.setY(i, H[i]); }
    geo.computeVertexNormals();

    // baked light: one low sun, the shadows the ridges throw (marched over the grid, soft by how far the ray clears
    // the ground), a little sky light on the flats and the tops
    const sunA = (opts.sun * Math.PI) / 180;
    const sun = new THREE.Vector3(Math.cos(sunA), 0.3, Math.sin(sunA)).normalize();   // low, raking: the relief reads
    const sxz = Math.hypot(sun.x, sun.z), tanUp = sun.y / sxz;
    const nrm = geo.attributes.normal;
    const lit = new THREE.Color(opts.color || kit.mixHex(palette.surface, '#ffffff', dark ? 0 : 0.35));
    const shade = new THREE.Color(kit.mixHex(palette.bg, palette.ink, dark ? 0.55 : 0.4));
    const col = new Float32Array(pos.count * 3);
    const step = S / N, row = N + 1;
    const hAt = (gx, gz) => {   // bilinear, so the marched shadows have soft, clean edges
      gx = Math.max(0, Math.min(N - 1e-3, gx)); gz = Math.max(0, Math.min(N - 1e-3, gz));
      const ix = Math.floor(gx), iz = Math.floor(gz), fx = gx - ix, fz = gz - iz, k = iz * row + ix;
      return (H[k] * (1 - fx) + H[k + 1] * fx) * (1 - fz) + (H[k + row] * (1 - fx) + H[k + row + 1] * fx) * fz;
    };
    const c = new THREE.Color();
    for (let gz = 0; gz <= N; gz++) for (let gx = 0; gx <= N; gx++) {
      const i = gz * row + gx, h0 = H[i];
      let sh = 1;
      for (let s = 1; s < 70; s++) {
        const d = s * step * 1.5;
        const hh = hAt(gx + ((sun.x / sxz) * d) / step, gz + ((sun.z / sxz) * d) / step);
        sh = Math.min(sh, kit.clamp(0.5 + (h0 + d * tanUp - hh) * 5));
        if (sh <= 0) break;
      }
      const ndl = Math.max(0, nrm.getX(i) * sun.x + nrm.getY(i) * sun.y + nrm.getZ(i) * sun.z);
      const light = 0.08 + 0.85 * ndl * sh + 0.1 * nrm.getY(i) + 0.08 * (h0 / relief);
      c.copy(shade).lerp(lit, kit.clamp(light));
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    // the route as a distance field, drawn once from above over the route's own box (the same scale both ways): red
    // is 1 on the line and falls to 0 at FIELD world units from it (40 strokes, widest and darkest first), green is
    // how far along the route. The shader cuts the line from it at any width with an antialiased edge, so the line
    // stays crisp right under the camera and its width can taper with the distance to the eye.
    const FIELD = 0.09;
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (const v of planPts) { x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); z0 = Math.min(z0, v.y); z1 = Math.max(z1, v.y); }
    const TW = 512, TH = 2048;
    const upp = Math.max((x1 - x0 + 0.8) / TW, (z1 - z0 + 0.8) / TH);   // world units a texel
    { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2; x0 = cx - (TW * upp) / 2; x1 = cx + (TW * upp) / 2; z0 = cz - (TH * upp) / 2; z1 = cz + (TH * upp) / 2; }
    const toT = (v) => [(v.x - x0) / upp, (v.y - z0) / upp];
    const layer = () => { const c = document.createElement('canvas'); c.width = TW; c.height = TH; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, TW, TH); g.lineCap = g.lineJoin = 'round'; return [c, g]; };
    const [rc, g2] = layer(), [ac, g3] = layer();
    const passes = 40;
    for (let k = 0; k < passes; k++) {
      g2.lineWidth = (2 * FIELD * (1 - k / passes)) / upp;
      const v = Math.round((255 * (k + 1)) / passes);
      g2.strokeStyle = `rgb(${v},${v},${v})`;
      g2.beginPath(); g2.moveTo(...toT(planPts[0])); for (let i = 1; i < planPts.length; i++) g2.lineTo(...toT(planPts[i])); g2.stroke();
    }
    g3.lineWidth = (2.4 * FIELD) / upp;
    for (let i = 1; i < planPts.length; i++) {
      const v = Math.round(((i - 0.5) / (planPts.length - 1)) * 255);
      g3.strokeStyle = `rgb(0,${v},0)`;
      g3.beginPath(); g3.moveTo(...toT(planPts[i - 1])); g3.lineTo(...toT(planPts[i])); g3.stroke();
    }
    const dR = g2.getImageData(0, 0, TW, TH), dA = g3.getImageData(0, 0, TW, TH).data;
    for (let i = 0; i < dA.length; i += 4) dR.data[i + 1] = dA[i + 1];
    g2.putImageData(dR, 0, 0);
    const routeTex = new THREE.CanvasTexture(rc);
    routeTex.anisotropy = 8;
    routeTex.flipY = false;
    routeTex.wrapS = routeTex.wrapT = THREE.ClampToEdgeWrapping;
    // the heights as a float texture: the shader reads them with Catmull-Rom weights, so contour lines run smooth
    // through the grid's triangles instead of kinking at every edge
    const hTex = new THREE.DataTexture(H, row, row, THREE.RedFormat, THREE.FloatType);
    hTex.minFilter = hTex.magFilter = THREE.NearestFilter;
    hTex.needsUpdate = true;
    const showRoute = opts.route !== false && opts.route !== 'false';

    const lineCol = new THREE.Color(opts.line || palette.accent);
    const contourCol = new THREE.Color(kit.mixHex(palette.bg, palette.ink, dark ? 0.6 : 0.5));
    const uniforms = { uContour: { value: opts.contour }, uContourCol: { value: contourCol }, uRoute: { value: routeTex }, uRouteCol: { value: lineCol }, uAhead: { value: new THREE.Color(kit.mixHex(kit.mixHex(palette.surface, palette.bg, 0.5), palette.accent, 0.38)) }, uHead: { value: 0 }, uBox: { value: new THREE.Vector4(x0, z0, 1 / (x1 - x0), 1 / (z1 - z0)) }, uShow: { value: showRoute ? 1 : 0 },
      uField: { value: FIELD }, uWidth: { value: 0.021 }, uRef: { value: 3.5 }, uHeadP: { value: new THREE.Vector2() }, uHeadDir: { value: new THREE.Vector2(0, -1) }, uH: { value: hTex }, uN: { value: N }, uS: { value: S } };
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
    mat.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = position;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
          varying vec3 vP;
          uniform float uContour, uHead, uShow, uField, uWidth, uRef, uN, uS;
          uniform vec4 uBox;
          uniform vec2 uHeadP, uHeadDir;
          uniform vec3 uContourCol, uRouteCol, uAhead;
          uniform sampler2D uRoute, uH;
          float hT(ivec2 c) { c = clamp(c, ivec2(0), ivec2(int(uN))); return texelFetch(uH, c, 0).r; }
          vec4 crw(float t) { float t2 = t * t, t3 = t2 * t; return vec4(-0.5 * t3 + t2 - 0.5 * t, 1.5 * t3 - 2.5 * t2 + 1.0, -1.5 * t3 + 2.0 * t2 + 0.5 * t, 0.5 * t3 - 0.5 * t2); }
          float hCubic(vec2 p) {
            vec2 g = (p + 0.5 * uS) / uS * uN, i = floor(g), f = g - i;
            vec4 wx = crw(f.x), wz = crw(f.y);
            ivec2 b = ivec2(i) - 1;
            float s = 0.0;
            for (int j = 0; j < 4; j++) s += wz[j] * (wx.x * hT(b + ivec2(0, j)) + wx.y * hT(b + ivec2(1, j)) + wx.z * hT(b + ivec2(2, j)) + wx.w * hT(b + ivec2(3, j)));
            return s;
          }`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          if (uContour > 0.0) {
            float k = hCubic(vP.xz) / uContour;
            float w = fwidth(k);
            float l = 1.0 - smoothstep(0.0, w * 1.1, abs(fract(k - 0.5) - 0.5));
            float major = 1.0 - smoothstep(0.06, 0.1, abs(fract(k / 5.0 + 0.5) - 0.5) * 5.0);
            float fade = 1.0 - smoothstep(0.2, 0.7, w);
            diffuseColor.rgb = mix(diffuseColor.rgb, uContourCol, l * fade * mix(0.32, 0.7, major));
          }
          vec2 ruv = (vP.xz - uBox.xy) * uBox.zw;
          vec4 rm = texture2D(uRoute, ruv);
          float inBox = step(0.0, ruv.x) * step(ruv.x, 1.0) * step(0.0, ruv.y) * step(ruv.y, 1.0);
          // the line: its half width grows slower than the distance to the eye, so it narrows toward the camera
          float d = (1.0 - rm.r) * uField;
          float hw = clamp(uWidth * pow(length(vP - cameraPosition) / uRef, 0.55), uWidth * 0.3, uWidth * 2.2);
          float aa = fwidth(d) * 0.8 + 1e-5;
          float on = (1.0 - smoothstep(hw - aa, hw + aa, d)) * step(0.01, rm.r) * uShow * inBox;
          // drawn up to the head: far from it by how far along (green), near it by which side of the head it lies
          float ahead = dot(vP.xz - uHeadP, uHeadDir), aa2 = fwidth(ahead) + 1e-5;
          float done = mix(step(rm.g, uHead), 1.0 - smoothstep(-aa2, aa2, ahead), 1.0 - smoothstep(0.02, 0.04, abs(rm.g - uHead)));
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(uAhead, uRouteCol, done), on);`);
    };
    const ground = new THREE.Mesh(geo, mat);
    scene.add(ground);

    // the head of the route: a small marker standing on the ground
    const route3 = new THREE.CatmullRomCurve3(planPts.filter((_, i) => i % 5 === 0).map((p) => new THREE.Vector3(p.x, heightAt(p.x, p.y), p.y)));
    const marker = new THREE.Mesh(new THREE.SphereGeometry(0.032, 24, 16), new THREE.MeshBasicMaterial({ color: lineCol }));
    marker.visible = showRoute;
    scene.add(marker);

    scene.fog = new THREE.Fog(new THREE.Color(palette.bg), S * 0.2, S * 0.6);
    scene.background = new THREE.Color(palette.bg);   // the sky is the fog's colour: no alpha edge on the far ridges
    const camera = new THREE.PerspectiveCamera(36, 1, 0.05, 60);
    ctx.camera = camera;
    const labels = [...ctx.el.querySelectorAll('[data-three-at]')].map((el) => ({ el, at: kit.clamp(parseFloat(el.dataset.threeAt) || 0), pos: new THREE.Vector3(), show: 0 }));
    labels.forEach((l) => { l.el.classList.add('three-label'); route3.getPointAt(l.at, l.pos); l.pos.y += 0.03; });
    const disposables = [geo, mat, routeTex, hTex, marker.geometry, marker.material];

    const look = new THREE.Vector3(), at = new THREE.Vector3(), tmp = new THREE.Vector3();
    return {
      frame(t) {
        const p = ctx.p;
        // the camera rides behind and above the head of the route and comes down as it goes; never into a slope
        const head = kit.clamp(0.06 + p * opts.fly, 0, 0.96);
        route3.getPointAt(head, at);
        route3.getPointAt(Math.max(0, head - 0.06), tmp);
        const behind = tmp.sub(at).setY(0).normalize();
        const back = 3.2 - 0.6 * p;
        const cx = at.x + behind.x * back + 0.5, cz = at.z + behind.z * back;
        const hgt = opts.height * (1.25 - 0.4 * p);
        camera.position.set(cx, Math.max(heightAt(cx, cz) + 0.35, at.y + hgt) + 0.015 * Math.sin(t * 0.4), cz);
        route3.getPointAt(Math.min(1, head + 0.1), look);
        look.lerp(at, 0.35);
        look.y = at.y + 0.06 * opts.height;
        camera.lookAt(look);
        uniforms.uHead.value = head;
        route3.getTangentAt(head, tmp); uniforms.uHeadDir.value.set(tmp.x, tmp.z).normalize();
        uniforms.uHeadP.value.set(at.x, at.z).addScaledVector(uniforms.uHeadDir.value, 0.012);   // the line runs in under the marker
        uniforms.uRef.value = camera.position.distanceTo(at);
        // the marker stands on the ground at the head (the route curve's own height runs a little off the mesh)
        marker.position.set(at.x, heightAt(at.x, at.z) + 0.026, at.z);
        for (const l of labels) l.show = kit.smooth(l.at - 0.22, l.at - 0.14, head);   // a place is named as it comes into view
        kit.placeLabels(ctx, labels);
      },
      destroy() { disposables.forEach((d) => d.dispose()); },
    };
  },
};
