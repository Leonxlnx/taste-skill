// Files for a plain web project. The example changes one real local selection.
// The host application owns its state. The animation never sets a control.
import './help.mjs';
import { createHash } from 'node:crypto';
import { draw } from './mascot-svg.mjs';
import { mountName, script } from './mascot-player.mjs';

export function sampleScript(art) {
  return (script(art)+`
const pick=document.getElementById('pick');
const drawing=${mountName(art)}(pick.querySelector('svg'),pick);
pick.onclick=()=>{
  const selected=pick.getAttribute('data-active')!=='true';
  pick.setAttribute('data-active',String(selected));
  document.getElementById('action').textContent=selected?'Remove from selection':'Select this drawing';
};`).replaceAll('\r\n','\n');
}

export function signature(js){
  return createHash('sha256').update(js).digest('base64');
}

export function webFiles(art,hash) {
  const svg=draw(art),fn=mountName(art);
  const html=`<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'sha256-${hash}'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${art.name} · Try the drawing</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100svh;display:grid;place-items:center;background:#f7f7f1;color:#141813;font:16px/1.4 Arial,sans-serif}
button{color:inherit;display:grid;justify-items:center;gap:12px;font:inherit;cursor:pointer;touch-action:manipulation;
background:transparent;padding:16px;border:0}
button:focus-visible{outline:3px solid #1460ba;outline-offset:3px}
svg{display:block;width:min(81vw,calc(72svh * ${art.width/art.height}),650px);height:auto;pointer-events:none}
span{background:#171c18;color:white;min-width:225px;padding:14px 18px;font-weight:600;border-radius:4px}
[data-active=true] span{background:#e2e8de;color:#141813}
</style></head>
<body><main>
<button id="pick" data-active="false">${svg}
<span id="action">Select this drawing</span></button>
</main><script>${sampleScript(art)}</script></body></html>`;
  const guide=`Open example.html to try the selection with a mouse, touch or keyboard.

Use the SVG inline. An img tag gives a still drawing only. Keep the SVG
proportional and leave aria-hidden on it. Put the label on a real control.
If the artwork carries information, repeat that information in visible text.

Load character.js as a regular script. After both nodes exist, call

  const reaction = ${fn}(svgElement, buttonElement)

Use your own variable name. The button owns the action. Its aria-pressed,
aria-selected, aria-expanded or data-active value must be the string "true"
only for a real selection. Use one of those attributes on the control.
Commit the selection after success. Clear it to undo. Errors, focus,
labels and any saved data remain the application's job.

For a timeline you control, pass null as the button and use .play(frame).
Frames run from 0 to .end at 60 per second. Use .seek(frame) for a still. Pass {gsap} as
the third argument to reuse an existing GSAP instance. No install required.
Call .destroy() when removing the component. Reduced motion skips travel.
Check contrast against the real background, especially after changing colors.
`;
  return {'character.svg':svg+'\n','character.js':script(art),'example.html':html+'\n','use.txt':guide};
}
