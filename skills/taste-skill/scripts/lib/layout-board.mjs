// An offline workbench. Use textContent for every user label, including text
// typed after the page opens. The subject coordinates are always source space.
import { createHash } from 'node:crypto';

async function workbench(make, data) {
  const item = id => document.getElementById(id);
  const study = item('study'), form = item('words'), note = item('status');
  const current = item('current'), strip = item('strip'), mark = item('mark');
  const panes = [item('wide'), item('tall')], dialog = item('enlarge');
  let config = data, ready = await make(data), selected = 0, pair = 0, busy = false;
  const name = id => id[0].toUpperCase() + id.slice(1).replace('-', ' ');
  const ratio = v => v.width / v.height;
  const caption = v => v.width + ' × ' + v.height + (v.mode === 'margin' ? ' · Separate type' : '');
  const view = i => ready.studies[selected].views[pair * 2 + i];
  const setStatus = s => { note.textContent = s; };
  function render(el, v, guides, small = false) {
    const k = small ? .25 : 1;
    el.width = v.width * k;
    el.height = v.height * k;
    const c = el.getContext('2d');
    c.scale(k, k);
    ready.paint(c, v, true, guides);
    el.setAttribute('aria-label', [caption(v), ...v.groups.flatMap(g => g.rows.map(r => r.text))].join('. '));
  }
  function show() {
    const a = view(0), b = view(1);
    current.textContent = name(ready.studies[selected].id);
    study.style.setProperty('--across', ratio(a) + 'fr ' + ratio(b) + 'fr');
    study.style.setProperty('--factor', ratio(a) + ratio(b));
    panes.forEach((canvas, i) => {
      const v = view(i);
      render(canvas, v, mark.checked);
      const button = canvas.parentElement;
      button.nextElementSibling.textContent = caption(v);
      button.setAttribute('aria-label', 'Inspect ' + caption(v) + ' at full size');
    });
    const check = strip.querySelectorAll('input')[selected];
    check.checked = true;
    const active = check.parentElement.getBoundingClientRect();
    const area = strip.getBoundingClientRect();
    if (active.left < area.left || active.right > area.right)
      strip.scrollLeft += (active.left + active.right - area.left - area.right) / 2;
    describe();
  }
  function describe() {
    item('spec').value = JSON.stringify({
      input: { ...config.input, at: [ready.studies[selected].id] },
      originalSize: data.original, previewSize: ready.native, ...ready.studies[selected]
    }, null, 2);
    item('css').value = [view(0), view(1)].map(v => {
      const p = n => +(n * 100).toFixed(2) + '%';
      const [x, y, w, h] = v.crop.frame;
      const frame = '.frame { position: absolute; overflow: hidden; left: ' + p(x / v.width) + '; top: ' + p(y / v.height) +
        '; width: ' + p(w / v.width) + '; height: ' + p(h / v.height) + '; }';
      const position = v.crop.position;
      const zoom = v.crop.zoom > 1 ? ' transform: scale(' + v.crop.zoom + '); transform-origin: ' + position + ';' : '';
      const image = '.frame img { width: 100%; height: 100%; object-fit: cover; object-position: ' + position + ';' + zoom + ' }';
      const shade = v.fades.map(({ edge, alpha, light, end, clear, cross: [a, b, c, d] }, i) => {
        const color = light ? '255 255 255' : '0 0 0';
        const across = edge === 'top' || edge === 'bottom' ? 'right' : 'bottom';
        return '.fade-' + (i + 1) + ' { position: absolute; inset: 0; pointer-events: none; background: linear-gradient(' +
          ({ top: 'to bottom', right: 'to left', left: 'to right', bottom: 'to top' })[edge] +
          ', rgb(' + color + ' / ' + alpha + ') ' + p(end) + ', transparent ' + p(clear) + ');' +
          (b > 0 || c < 1 ? ' mask-image: linear-gradient(to ' + across + ', ' +
            (b ? 'transparent ' + p(a) + ', ' : '') + 'black ' + p(b) + ' ' + p(c) +
            (c < 1 ? ', transparent ' + p(d) : '') + ');' : '') + ' }';
      });
      const first = v.groups[0].rows[0];
      return ['/* ' + caption(v) + ' */', '.study { position: relative; aspect-ratio: ' + v.width + ' / ' + v.height +
        '; background: ' + v.surface + '; }', frame, image,
        ...shade, '.title { color: ' + v.groups[0].ink + '; font-weight: ' + first.weight +
        '; font-size: ' + first.size + 'px; letter-spacing: ' + first.space + 'em; }'].join('\n');
    }).join('\n\n');
  }
  function thumbnails() {
    strip.replaceChildren();
    ready.studies.forEach((r, i) => {
      const label = document.createElement('label');
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = 'placement';
      radio.value = r.id;
      radio.addEventListener('change', () => { selected = i; show(); });
      const shot = document.createElement('canvas');
      shot.setAttribute('aria-hidden', 'true');
      render(shot, r.views[0], false, true);
      label.append(radio, shot, name(r.id));
      strip.append(label);
    });
  }
  const field = key => form.elements.namedItem(key);
  function fill() {
    for (const k of ['title', 'line', 'menu', 'action', 'weight', 'scale']) {
      const value = config.input[k];
      field(k).value = k === 'menu' ? value.join(', ') : value;
    }
  }
  function pending(dirty) {
    for (const id of ['save', 'save-sheet']) item(id).disabled = dirty;
    if (dirty) setStatus('Apply edits before saving.');
    else if (!busy) setStatus('');
  }
  if (['instrument-sans', 'familjen-grotesk'].includes(data.input.font)) {
    field('weight').min = 400;
    field('weight').max = 700;
  }
  form.oninput = () => pending(true);
  function edit(open) {
    pending(false);
    form.hidden = !open;
    item('edit').setAttribute('aria-expanded', String(open));
    if (open) {
      fill();
      field('title').focus();
    } else item('edit').focus();
  }
  item('edit').onclick = () => { if (!busy) edit(form.hidden); };
  item('close').onclick = () => { if (!busy) edit(false); };
  item('undo').onclick = () => {
    if (busy) return;
    const old = config;
    config = data;
    fill();
    config = old;
    pending(true);
  };
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (busy) return;
    const read = key => field(key).value.trim().replace(/\s+/g, ' ');
    const input = {
      ...config.input, title: read('title'), line: read('line'), action: read('action'),
      menu: read('menu').split(',').map(s => s.trim()).filter(Boolean),
      weight: Number(field('weight').value), scale: Number(field('scale').value)
    };
    if (!input.title || input.menu.length > 3 || input.menu.some(s => s.length > 22)) {
      setStatus('Add a title and use up to three short menu labels.');
      return;
    }
    busy = true;
    form.querySelectorAll('input,button').forEach(el => { el.disabled = true; });
    setStatus('Checking the four sizes…');
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    try {
      const next = { ...config, input, ready: null };
      const result = await make(next);
      config = next;
      ready = result;
      thumbnails();
      show();
      pending(false);
      setStatus('Updated all positions.');
    } catch { setStatus('Those words do not fit. Shorten the longest line and try again.'); }
    finally { busy = false; form.querySelectorAll('input,button').forEach(el => { el.disabled = false; }); }
  });
  const download = (blob, name) => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  };
  item('save').onclick = () => download(new Blob([item('spec').value], { type: 'application/json' }), ready.studies[selected].id + '.json');
  item('save-sheet').onclick = () => {
    const binary = atob(ready.sheet());
    download(new Blob([Uint8Array.from(binary, ch => ch.charCodeAt(0))], { type: 'image/jpeg' }), 'pairs.jpg');
  };
  item('size').onchange = e => { pair = Number(e.target.value); show(); };
  mark.onchange = show;
  panes.forEach((el, i) => {
    el.parentElement.onclick = () => {
      const v = view(i);
      item('caption').textContent = current.textContent + ' · ' + caption(v);
      render(item('large'), v, mark.checked);
      dialog.showModal();
      const stage = item('pan');
      stage.scrollLeft = Math.max(0, v.groups[0].box[0] - 44);
      stage.scrollTop = Math.max(0, v.groups[0].box[1] - 44);
    };
  });
  item('dismiss').onclick = () => dialog.close();
  dialog.onclick = e => { if (e.target === dialog) dialog.close(); };
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !form.hidden && !dialog.open && !busy) edit(false);
  });
  thumbnails();
  show();
}


// Pin the one local script. Escape data separately so labels cannot terminate
// the script block. Keep each bundled font with its original notice.
export function board(makeStudy, config, notice) {
  const values = JSON.stringify(config).replaceAll('<', '\\u003c').replaceAll('&', '\\u0026');
  const js = ('(' + workbench.toString() + ')(' + makeStudy.toString() + ',' + values +
    ').catch(()=>document.getElementById("current").textContent="Open pairs.jpg to see the study.");').replaceAll('\r\n', '\n');
  const hash = createHash('sha256').update(js).digest('base64');
  const licence = notice ? '<details><summary>Font license</summary><pre>' +
    notice.replaceAll('&', '&amp;').replaceAll('<', '&lt;') + '</pre></details>' : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Photo layout</title>
<style>
*{box-sizing:border-box}
:root{color:#182322;background:#f1f3f2;font:15px/1.35 system-ui,sans-serif;--accent:#0d5645;--gutter:clamp(16px,3vw,56px)}
body,h1,h2,figure,p{margin:0}
header,.row,.tools,.fields,.fields label{display:flex;align-items:center;gap:12px}
header,.row{justify-content:space-between}
header{background:#fff;padding:14px var(--gutter);flex-wrap:wrap}
h1,h2{font-size:19px;font-weight:650;letter-spacing:-.02em}
h1{display:flex;align-items:center;gap:10px}
button,input,select{font:inherit;color:inherit;accent-color:var(--accent)}
button,select{cursor:pointer}
button,select,input[type=text],input[type=number]{background:white;padding:9px 14px;border:1px solid #c5ccc9;border-radius:8px;min-height:42px}
button,select{font-weight:550}
button:hover,select:hover{background:#f2f6f3}
:focus-visible,label:has(input[type=radio]:focus-visible){outline:3px solid #3777d8;outline-offset:3px}
.primary{border-color:transparent;background:var(--accent);color:white}
.primary:hover{background:#11362c}
button:disabled{opacity:.52}
label,input[type=checkbox]{cursor:pointer}
label{display:flex;gap:8px;align-items:center}
input[type=checkbox]{width:17px;height:17px;margin:0}
main{display:flex;gap:32px;align-items:start;padding:22px var(--gutter) 32px}
article{min-width:0;flex:1}
#study{width:min(100%,calc(max(360px,100svh - 355px) * var(--factor) + 22px));margin:auto}
.tools{flex-wrap:wrap}
#study>.row{margin-bottom:16px;flex-wrap:wrap}
#frames{display:grid;grid-template-columns:var(--across);gap:22px}
canvas{display:block}
#frames canvas{width:100%;height:auto}
figure button{width:100%;display:block;cursor:zoom-in;background:none;border:none;padding:0;border-radius:0}
figcaption{font-size:14px;color:#465551;margin-top:8px;font-variant-numeric:tabular-nums}
#strip{display:flex;gap:14px;justify-content:safe center;overflow:auto;scrollbar-width:thin;padding:9px 6px;margin:18px -6px 12px}
#strip label{display:grid;flex:0 0 clamp(102px,calc((100% - 102px)/8),180px);color:#445452;font-size:14px;position:relative}
#strip input{position:absolute;opacity:0;width:1px;height:1px}
#strip canvas{width:100%;height:auto;opacity:.72}
#strip label:has(:checked){font-weight:700;color:var(--accent)}
#strip label:hover canvas,#strip label:has(:checked) canvas{opacity:1}
#strip label:has(:checked) canvas{outline:2px solid var(--accent);outline-offset:3px}
form{width:310px;max-width:100%;padding:20px;background:#fff;border-radius:12px}
form label{display:block;margin:14px 0 0;font-weight:500}
form input{display:block;width:100%;margin-top:5px;font-weight:400;cursor:text}
.fields{margin:14px 0}
.fields label{margin:0;display:block;width:50%}
form .row+.row{margin-top:12px}
#status{margin-top:12px;color:#3b4e47;min-height:1em}
summary{cursor:pointer;font-weight:600;padding:11px 0}
.foot{display:flex;justify-content:flex-end;align-items:start;gap:22px;flex-wrap:wrap}
.notes{flex:1}
pre,p{max-width:74ch;white-space:pre-wrap;overflow-wrap:anywhere}
textarea{width:100%;height:160px;margin:12px 0;color:#141f1b;padding:12px;font:14px/1.5 monospace}
dialog{max-width:96vw;max-height:96svh;border:none;padding:0;background:#fff}
dialog::backdrop{background:#0b1417ce}
dialog .row{padding:9px 14px}
#pan{max-width:96vw;max-height:calc(96svh - 64px);overflow:auto}
[hidden]{display:none}
@media(max-width:1110px){
  main:has(form:not([hidden])) #study>.row{display:block}main:has(form:not([hidden])) .tools{margin-top:12px}
}
@media(max-width:870px){
  main{flex-direction:column;gap:16px}article,form{width:100%}form{order:-1}
}
@media(max-width:660px){
  #frames{gap:20px;display:flex;flex-direction:column;align-items:center}
  figure{max-width:100%}figure+figure{width:min(62vw,270px)}
  .tools{width:100%;gap:15px;justify-content:space-between}
  h1{width:100%}header{gap:14px}
  header .tools{justify-content:start}#strip{justify-content:flex-start}
  button,select{padding:9px 12px}
  article{display:flex;flex-direction:column}#strip{order:-1;margin-top:0}
  main{padding-top:12px}.foot{display:block;margin:18px 0}
}
</style></head>
<body>
<header>
<h1><svg aria-hidden="true" width="27" height="27" viewBox="0 0 28 28" fill="none" stroke="#0d5645" stroke-width="2.5"><path d="M3 11V4h7M18 4h7v7M25 17v7h-7M10 24H3v-7"/><path stroke-width="4" d="M7 17h10"/></svg>Photo layout</h1>
<div class="tools"><button id="edit" aria-expanded="false" aria-controls="words">Edit type</button>
<button id="save" class="primary">Save layout</button></div>
</header>
<main>
<article>
<div id="study">
<div class="row"><h2 aria-live="polite" id="current">Preparing previews…</h2>
<div class="tools"><label><input id="mark" type="checkbox">Show subject</label>
<select id="size" aria-label="Screen sizes"><option value="0">Desktop &amp; phone</option><option value="1">Tablet &amp; small phone</option></select></div></div>
<div id="frames">
<figure><button><canvas id="wide"></canvas></button><figcaption></figcaption></figure>
<figure><button><canvas id="tall"></canvas></button><figcaption></figcaption></figure>
</div></div>
<div id="strip" role="radiogroup" aria-label="Title position"></div>
<div class="foot">
<div class="notes">
<details><summary>Crop CSS</summary>
<p>Use one example at a time. Place the picture in .frame. Put that frame, the fades and your own live text inside .study. Keep the fades behind the text. Recheck the real labels and cropping between sizes.</p>
<textarea id="css" readonly aria-label="Sample CSS" spellcheck="false"></textarea></details>
<details><summary>Placement data</summary>
<p>Each view uses CSS pixels from the top left. The image and frame use x, y, width and height. Boxes use left, top, right and bottom. Text y is the baseline. The outline shows what stays in frame and clear of type. Save layout downloads this selection in JSON.</p>
<textarea id="spec" readonly aria-label="Layout JSON" spellcheck="false"></textarea></details>
${licence}</div><button id="save-sheet">Save comparison</button>
</div></article>
<form id="words" hidden>
<div class="row"><h2>Edit type</h2><button id="close" type="button">Close</button></div>
<label>Title<input type="text" name="title" maxlength="64" required></label>
<label>Second line<input type="text" name="line" maxlength="70"></label>
<label>Action<input type="text" name="action" maxlength="26"></label>
<label>Menu labels, comma separated<input type="text" name="menu" maxlength="70"></label>
<div class="fields">
<label>Weight<input type="number" name="weight" min="300" max="900" required></label>
<label>Scale<input type="number" name="scale" min=".65" step="any" max="1.4" required></label></div>
<div class="row"><button id="undo" type="button">Restore text</button>
<button id="fit" class="primary">Apply</button></div>
<p role="status" id="status"></p></form></main>
<dialog id="enlarge" aria-labelledby="caption"><div class="row"><h2 id="caption"></h2><button id="dismiss">Close</button></div>
<div id="pan" tabindex="0" role="region" aria-label="Full resolution"><canvas id="large"></canvas></div></dialog>
<script>${js}</script></body></html>`;
}
