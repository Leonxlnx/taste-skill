// Static values remain available without script. Include rates.js with defer.
import './help.mjs';
import {rates} from './rates-model.mjs';
import {ratesCSS} from './rates-css.mjs';

const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function markup(data){
  const {words:w,rows,select,tip}=rates(data);
  const v=select(rows.map(()=>true));
  const wide=data.rows.some(r=>Math.max(r[2],r[4])>=1000000);
  const large=v.periods.some(p=>p.hits>=100000);
  const [before,after]=data.periods.map(escape);
  const count=escape(data.part),base=escape(data.whole),rate=escape(data.rate);
  const pair=count+' / '+base;
  const item=(r,i)=>`<tr role="row">
      <th scope="row" role="rowheader"><label><input disabled checked type="checkbox" autocomplete="off"><span>${escape(r[0])}</span></label></th>
      ${rows[i].periods.map((p,j)=>`<td role="cell"><span aria-hidden="true">${j?after:before}</span><b>${p.pair}</b> <span>${escape(p.percent)}</span></td>`).join('\n      ')}
      <td role="cell"><span aria-hidden="true">${w.change}</span><b>${rows[i].count}</b> <span>${escape(rows[i].short)}</span></td>
    </tr>`;
  return `<section class="ts-rates" lang="${data.lang}" data-counts="${escape(JSON.stringify(data))}">
  <div class="tr-top">
    <h2 class="tr-name">${escape(data.title)}</h2>
    <span>${escape(data.source)}</span>
  </div>
  <div class="tr-switch"${large?' data-large':''} role="group" aria-label="${w.scale}">
    <button type="button" disabled aria-pressed="true" aria-label="${count}"><span>${count}</span><strong>${v.count}</strong></button>
    <button type="button" disabled aria-pressed="false" aria-label="${rate}"><span>${rate}</span><strong>${escape(v.points)}</strong></button>
  </div>
  <div class="tr-picture">
    <div class="tr-keys"><span>${pair}</span> <span>${rate}</span></div>
    ${v.periods.map((p,i)=>`<div class="tr-read">
      <b>${i?after:before}</b>
      <div class="tr-strip" aria-hidden="true"><i style="transform:scaleX(${p.filled/100})"></i>${i?`<em style="transform:translateX(${v.periods[0].filled}%)"${v.mark?'':' hidden'}></em>`:''}</div>
      <span>${p.pair}</span> <strong>${escape(p.percent)}</strong>
    </div>`).join('\n    ')}
  </div>
  <div class="tr-scope">
    <div role="status" aria-atomic="true"><span>${tip?'':escape(v.scope)}</span><span class="tr-hide">${count} ${v.count}. ${rate} ${escape(v.points)}.</span></div>
    ${tip?`<div class="tr-suggest">${w.excluded} <b>${escape(w.name(tip.label))}</b> <span>${rate} <b>${escape(tip.points)}</b></span></div>`:''}
    <button type="button" class="tr-reset" disabled>${tip?w.peek:w.restore}</button>
  </div>
  <table role="table"${wide?' data-wide':''}>
    <caption class="tr-hide">${w.include} · ${pair} · ${rate}</caption>
    <thead role="rowgroup"><tr role="row">${[escape(data.group),before,after,w.change].map(h=>`<th role="columnheader" scope="col">${h}</th>`).join('')}</tr></thead>
    <tbody role="rowgroup">${data.rows.map(item).join('\n    ')}</tbody>
  </table>
  <details><summary>${w.method}</summary><p>${rate} = ${pair}. ${w.note}</p></details>
</section>
`;
}

function bind(root,rates){
  const data=JSON.parse(root.dataset.counts);
  const {select,tip,words:w}=rates(data);
  const all=s=>[...root.querySelectorAll(s)];
  const modes=all('.tr-switch button');
  const boxes=all('tbody input');
  const results=all('.tr-switch strong');
  const bars=all('.tr-read');
  const [scope,announcement]=all('[role="status"] span');
  const suggest=root.querySelector('.tr-suggest');
  const reset=root.querySelector('.tr-reset');
  let share=false;
  function refresh(speak){
    const hits=boxes.map(box=>box.checked);
    const v=select(hits,share);
    const out=t=>v.empty?'—':t;
    results[0].textContent=out(v.count);
    results[1].textContent=out(v.points);
    modes.forEach((b,i)=>b.setAttribute('aria-description',results[i].textContent));
    if(v.full&&tip)reset.setAttribute('aria-label',w.peek+' · '+w.excluded+' '+tip.label);
    else reset.removeAttribute('aria-label');
    reset.setAttribute('aria-disabled',v.full&&!tip);
    reset.textContent=v.full&&tip?w.peek:w.restore;
    scope.textContent=v.full&&tip?'':v.scope;
    if(suggest)suggest.hidden=!v.full;
    for(const [i,p] of v.periods.entries()){
      bars[i].querySelector('i').style.transform='scaleX('+p.filled/100+')';
      bars[i].querySelector('.tr-strip').style.visibility=v.empty||(share&&!p.total)?'hidden':'';
      bars[i].querySelector('span').textContent=out(p.pair);
      bars[i].querySelector('strong').textContent=out(p.percent);
    }
    const marker=bars[1].querySelector('em');
    marker.style.transform='translateX('+v.periods[0].filled+'%)';
    marker.hidden=!v.mark;
    for(const [i,box] of boxes.entries())box.closest('tr').toggleAttribute('data-out',!hits[i]);
    if(speak)announcement.textContent=(v.full&&tip?v.scope:'')+(v.empty?'':'. '+data.part+' '+v.count+'. '+data.rate+' '+v.points+'. '+
      v.periods.map((p,i)=>data.periods[i]+', '+p.pair+', '+p.percent).join('. '));
  }
  for(const [i,button] of modes.entries()){
    button.addEventListener('click',()=>{
      share=i===1;
      modes.forEach((b,j)=>b.setAttribute('aria-pressed',j===i));
      root.toggleAttribute('data-share',share);
      refresh(false);
    });
  }
  for(const box of boxes)box.addEventListener('change',()=>refresh(true));
  reset.addEventListener('click',()=>{
    if(boxes.every(box=>box.checked)){
      if(!tip)return;
      boxes[tip.index].checked=false;
    }else boxes.forEach(box=>box.checked=true);
    refresh(true);
  });
  root.closest('form')?.addEventListener('reset',()=>queueMicrotask(()=>refresh(true)));
  refresh(false);
  for(const control of [...modes,...boxes,reset])control.disabled=false;
  root.dataset.bound='';
}

export function rateFiles(data){
  const html=markup(data);
  const script=`'use strict';\nfor(const el of document.querySelectorAll('.ts-rates[data-counts]:not([data-bound])'))(${bind})(el,${rates});\n`;
  const preview=`<!doctype html>
<html lang="${data.lang}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escape(data.title)}</title>
  <link rel="stylesheet" href="rates.css">
  <style>body{margin:0;background:#fff;color:#151c27;font-family:system-ui,sans-serif}main{max-width:70rem;margin:auto;padding:clamp(.875rem,4vw,4rem)}</style>
  <script defer src="rates.js"></script>
</head>
<body><main>
${html.replace('<h2 ','<h1 ').replace('</h2>','</h1>')}</main></body>
</html>
`;
  return {'rates.html':html,'rates.js':script,'rates.css':ratesCSS,'index.html':preview};
}
