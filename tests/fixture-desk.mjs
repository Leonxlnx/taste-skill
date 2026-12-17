// Run from tests/frame.mjs. Use real controls, a long selection and tables
// in both reading directions. Static strings, no fixtures from the network.
import assert from 'node:assert/strict';

// Fit ordinary controls first. Spacing and skin are application owned.
async function install({cases,tableFocus}) {
  document.body.style='margin: 0; font: 16px/1.45 Arial,sans-serif; color: #242927';
  const inspect='<label>Belichtung <input type="range" min="-10" max="10" value="2"></label>';
  const owner='<button type="button">Freigabe anfordern</button>';
  const article='<select aria-label="Artikel"><option>Das ändert sich am Hauptbahnhof</option><option>Am Fluss</option></select>';
  const input='<label>Nachricht <textarea rows="3" placeholder="Anmerkung"></textarea></label>';
  const table='<table><caption>Leserschaft nach Quelle und Rubrik, 23. bis 29. November</caption><thead><tr>'+
    '<th>Quelle</th><th>Stoff</th><th>Los</th><th data-number>Aufrufe</th><th data-number>Beendet</th>'+
    '<th data-number>Empfehlungen</th><th data-number>Davon gelesen</th><th data-number>Änderung</th></tr></thead>'+
    '<tbody><tr><th scope="row">Donnerstagabend aus der Bibliothek</th><td>Cotton</td><td><button data-code>W14</button></td><td data-number><button>1.952</button></td>'+
    '<td data-number>516</td><td data-number>4.209</td><td data-number>916</td><td data-number>−9,4</td></tr></tbody></table>';
  const note='<p>Die Korrektur betrifft nur den Titel. Die übrigen Bilder und Texte bleiben gleich.</p>';
  const queue='<button>Im Hauptbahnhof</button><button aria-current="true">Am Fluss</button><button>Reiseplanung</button>';
  const draft='<span>Entwurf vom 25. November</span>';
  const btn='<button>Rückgängig</button>';
  const select='<label>Ort <select><option>Probebühne</option><option>Tonstudio</option></select></label>';
  const picture='<svg viewBox="0 0 640 440" width="640" role="img" aria-label="Probedruck">'+
    '<rect width="640" height="440" fill="#e7ddd0"/><path d="M40 405 320 36 599 405Z" fill="#235436"/><circle cx="345" cy="235" r="52" fill="#eff476"/></svg>';
  const data={
    proof:['Titelfoto',inspect,picture,draft,'',owner+btn],
    directory:['Am Fluss',queue,input,draft,'',owner+btn],
    inline:['Nachrichten',article,'<details open><summary>Am Fluss</summary>'+input+'</details>',draft],
    folio:['Am Fluss','',note+input,draft,'Übersetzung von A. Meier',owner+btn],
    switchboard:['Aufrufe',article,note,'Woche vom 23. bis 29. November'],
    spotlight:['Rückfrage','',input,draft,note,owner+btn],
    'ledger-room':['Auswertung',article,table,'Redaktion, 23. bis 29. November'],
    worktop:['Titelbild',inspect,picture,draft,'',btn],
    inbox:['Rückfrage zur Bildauswahl','',note+input,'Anfrage 4 von 20',draft,owner+btn],
    inspector:['Titelbild',article,picture,draft,inspect,owner+btn],
    'triage-desk':['Am Fluss',queue,note,'',select,owner+btn],
    audit:['Änderungen','<button>Nur Änderungen</button>','<div><b>Aufnahme</b><span>Vorher am Deich</span><span>Jetzt beim Turm</span></div>','Zwei Änderungen offen','',owner+btn],
    roster:['Probenplan',select,'<div>10 bis 12 Uhr</div><div>Streichergruppe</div>','16 Personen',select+note,btn],
    telemetry:['Lesedauer',article,picture,'Drei Minuten im Schnitt',table],
    surveyor:['Aufnahmen','<input type="search" aria-label="Ort" placeholder="Ort suchen">',picture,'Südlich der Brücke',queue],
    editions:['Zweite Fassung',article,picture,draft,input,owner+btn],
    layers:['Berechtigungen',queue,select,draft,note,owner+btn],
    distribution:['Freie Plätze','','<label>Bühne <input type="number" value="11"></label>','14 von 23 Plätzen',note,owner+btn],
    agenda:['Probe',select,'<div><time>14 Uhr</time><button>Kammerchor</button></div>','Nächste Probe um 15 Uhr','',owner+btn],
    handover:['Redaktion',article,'<div><b>Offen</b><button>Aufnehmen</button></div><div data-current><b>Übersetzung</b>'+input+'</div><div><b>Fertig</b>'+btn+'</div>',draft,'',owner+btn]
  };
  document.body.replaceChildren();
  for(const {id,fragment,css} of cases) {
    const host=document.createElement('div');
    host.dataset.id=id;
    document.body.append(host);
    host.innerHTML='<style>:where(button,select,input,textarea){font:inherit;padding:.45rem .7rem}label{display:grid;gap:.3rem}</style><style>'+css+'</style>'+fragment;
    for(const element of host.querySelector('section').children) {
      const field=['title','tools','work','scope','detail','actions'].indexOf(element.className);
      const html=data[id][field];
      if(!html)throw Error(id+' '+element.className);
      element.innerHTML=html;
    }
  }
  const script=document.createElement('script');
  script.textContent=tableFocus;
  document.head.append(script);
  await document.fonts.ready;
}
function issues(){
  const failures=[];
  for(const node of document.body.children){
    const id=node.dataset.id;
    const root=node.querySelector('section');
    const fail=(...why)=>failures.push([innerWidth,id,...why]);
    if(root.scrollWidth>innerWidth+1)fail('page',root.scrollWidth);
    const rects=[];
    for(const slot of root.children){
      const region=slot.getBoundingClientRect();
      if(getComputedStyle(slot).overflowX==='auto'&&slot.querySelector('table'))continue;
      for(const field of slot.querySelectorAll('button,input,textarea,select,svg')){
        const r=field.getBoundingClientRect(), type=field.localName;
        if(r.left<region.left-1||r.right>region.right+1||r.top<region.top-1||r.bottom>region.bottom+1)
          fail('leak',slot.className,type,Math.round(r.width),Math.round(region.width));
        for(const [b,key]of rects){
          const x=Math.min(r.right,b.right)-Math.max(r.left,b.left),y=Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top);
          if(x>1&&y>1)fail('overlap',key,type);
        }
        rects.push([r,type]);
      }
    }
  }
  return failures;
}
// A viewport can contain a narrower embedded workspace. A sticky key
// must leave space to read the last value and tab back to the first.
function labels(){
  const failures=[];
  for(const node of document.body.children){
    const id=node.dataset.id;
    const box=node.querySelector('section');
    if(id==='directory'||id==='triage-desk'){
      const [a,current,b]=box.querySelectorAll('.tools button');
      for(const token of ['false','FALSE','']){
        b.setAttribute('aria-current',token);
        const idle=getComputedStyle(a), other=getComputedStyle(b);
        if(idle.fontWeight!==other.fontWeight||idle.textDecorationLine!==other.textDecorationLine)
          failures.push([id,'inactive',token]);
      }
      b.removeAttribute('aria-current');
      for(const token of ['page','step','true']){
        current.setAttribute('aria-current',token);
        const active=getComputedStyle(current);
        if(active.fontWeight!=='650'||active.textDecorationLine!=='underline')failures.push([id,'active',token]);
      }
    }
    for(const select of box.querySelectorAll('select')){
      const natural=select.cloneNode(true);
      natural.style='position:fixed;left:0;top:0;width:max-content;max-width:none;';box.append(natural);
      const full=natural.getBoundingClientRect().width,actual=select.getBoundingClientRect().width;
      natural.remove();
      const available=box.getBoundingClientRect().width-parseFloat(getComputedStyle(box).paddingLeft)*2;
      if(select.parentElement.className==='tools'&&actual<Math.min(available,full)-2)
        failures.push([innerWidth,id,Math.round(actual),Math.round(full)]);
    }
  }
  const host=[...document.body.children].find(n=>n.dataset.id==='ledger-room'),holder=host.querySelector('.work');
  const start=holder.getBoundingClientRect();
  const test=dir=>{
    holder.dir=dir;
    holder.scrollLeft=0;
    const cell=holder.querySelector('tbody tr th');
    const fraction=cell.getBoundingClientRect().width/start.width;
    const field=holder.querySelector('tbody tr td:last-child');
    if(innerWidth<540&&fraction<.34)failures.push([innerWidth,'letter stack',fraction]);
    if(fraction>.58)failures.push([innerWidth,'identity space',fraction]);
    if(innerWidth<390&&holder.scrollWidth<=holder.clientWidth)failures.push([innerWidth,'unnecessary test',holder.scrollWidth]);
    holder.scrollLeft=dir==='ltr'?9999:-9999;
    const key=cell.getBoundingClientRect();
    const f=field.getBoundingClientRect();
    const label=holder.querySelector('caption').getBoundingClientRect();
    if(label.left<start.left-1||label.right>start.right+1)
      failures.push([innerWidth,dir,'scope scrolled away',label.left,label.right]);
    if(key.left<start.left-1||key.right>start.right+1||f.left<start.left-1||f.right>start.right+1||Math.max(key.left,f.left)<Math.min(key.right,f.right)-1)
      failures.push([innerWidth,dir,'overlap key and field',key.left,key.right,f.left,f.right]);
    for(const token of holder.querySelectorAll('td:first-of-type,td [data-code]')){
      const range=document.createRange();
      range.selectNodeContents(token);
      const lines=new Set(Array.from(range.getClientRects(),r=>Math.round(r.top)));
      if(lines.size!==1)failures.push([innerWidth,dir,'split label',token.textContent]);
    }
    const button=holder.querySelector('td button');
    button.focus();
    if(document.activeElement!==button)failures.push([innerWidth,'missing focus']);
    const clicked=button.getBoundingClientRect();
    const k=cell.getBoundingClientRect();
    if(clicked.left<start.left-1||clicked.right>start.right+1||Math.max(k.left,clicked.left)<Math.min(k.right,clicked.right)-1)
      failures.push([innerWidth,dir,'key covers button',k.left,k.right,clicked.left,clicked.right]);
    button.blur();
    holder.scrollLeft=0;holder.dir='ltr';
  };
  test('ltr');test('rtl');
  return failures;
}

export async function inspectWorkspaces(tab,cases,tableFocus){
  const found=[];
  await tab.evaluate(install,{cases:cases.filter(c=>c.desk),tableFocus});
  for(const width of [320,360,390,540,760,810,811,900,920,921,940,941,1024,1136,1440]){
    await tab.call('Emulation.setDeviceMetricsOverride',{width,height:820,mobile:false,deviceScaleFactor:1});
    found.push(...await tab.evaluate(issues),...await tab.evaluate(labels));
  }
  await tab.evaluate(()=>{ document.querySelector('.ts-ledger-room .work').style.maxWidth='288px'; });
  found.push(...await tab.evaluate(labels));
  assert.equal(found.length,0,JSON.stringify(found.slice(0,12)));
}
