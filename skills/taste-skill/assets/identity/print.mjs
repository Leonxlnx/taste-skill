// A specimen for choosing type and color, not a production layout.
// All switches are native radios. No script, form submission, or URL input.
const safe=value=>value.replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

const paper=`
:root{color-scheme:light}
*{box-sizing:border-box}
body{margin:0;color:#181919;background:#e6e8e7;font:400 16px/1.45 system-ui,sans-serif}
fieldset{min-width:0;border:0;padding:0;margin:0}
.bar{display:flex;align-items:center;gap:12px 28px;flex-wrap:wrap;padding:16px max(16px,2.1vw);background:white}
.bar strong{margin-inline-end:auto;letter-spacing:-.03em}
.controls{display:flex;flex-wrap:wrap;gap:2px 6px}
.bar label{cursor:pointer;display:flex;gap:.45em;align-items:center;padding:8px 10px;min-height:44px}
.bar label:has(input:checked){background:#f0f1f0}
.bar input{margin:0;accent-color:currentColor;width:1em;height:1em}
.notes{margin:1em auto 2em;max-width:62ch;padding:0 20px}
.sheets{display:grid;align-items:start;gap:18px;padding:24px max(14px,2.1vw)}
.sheet{min-width:0}
.sheet>header{display:flex;justify-content:space-between;align-items:center;gap:1em;padding:0 0 15px}
.sheet h2{margin:0;font:650 16px/1.3 system-ui,sans-serif;overflow-wrap:anywhere}
.sheet>header p{font-size:14px;margin:4px 0 0}
.patches{display:flex;flex:none;gap:3px}
.patches span{width:24px;aspect-ratio:1;border-radius:50%;box-shadow:inset 0 0 0 1px #0001}
.work{container-type:inline-size;font-synthesis:none}
.work *{min-inline-size:0}
.work p,.work h3,.work h4{margin:0}
.name{display:block}
.opener,.inside,.close{padding:clamp(20px,5cqi,106px)}
.ts-action{display:inline-block;padding:.76em 1.18em;max-inline-size:100%;margin-top:1.55em}
.opener h3{margin-top:clamp(42px,8cqi,135px)}
.inside h4{margin-block:0 .45em}
.inside p{text-wrap:pretty}
.sample{overflow:hidden;margin:0}
.pic{display:block;inline-size:100%;aspect-ratio:1.24;background-image:var(--picture);background-position:var(--point);background-size:cover;background-repeat:no-repeat}
.screen .pic{aspect-ratio:var(--ratio);background-size:contain;background-position:50%}
.close{overflow-wrap:anywhere;padding-block:9cqi;display:flex;align-items:center;justify-content:center;text-align:center}
.work .close .ts-brand{font-size:clamp(1.5rem,var(--stamp),42rem);max-width:100%;text-wrap:balance;line-height:1.1}
@media print,(forced-colors:active){.ts-action{border:1px solid}}
.spread .opener h3{max-width:23ch}
.spread .ts-action{border-radius:100em}
.spread .sample{margin:1cqi 5cqi 0}
.spread .inside{padding-block:10cqi}
.spread .inside h4{max-width:18ch}
.cover .opener{text-align:center;padding-top:6cqi;padding-bottom:8cqi}
.cover .opener h3{max-width:26ch;margin-inline:auto}
.cover .ts-action{border-radius:.32em}
.cover .inside{padding-block:12cqi;text-align:center}
.cover .inside p{margin-inline:auto}
.cover .inside h4{max-width:21ch;margin-inline:auto}
.imprint .opener{padding-block:5cqi 8cqi}
.imprint .opener h3{text-wrap:pretty}
.imprint .inside{padding-block:10cqi}
.imprint .inside h4{max-width:20ch}
.imprint .inside .sample{margin:0 0 2em}
.imprint .ts-action{padding-inline:1.8em}
.imprint .close{padding-top:2cqi}
.clip{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@container (min-width:700px){
 .spread .opener{display:grid;grid-template-columns:7fr 3fr;gap:0 2em}
 .spread .ts-brand{grid-column:span 2}
 .spread .ts-action{align-self:end;justify-self:end}
 .spread .inside h4{max-width:60%}
 .pic{aspect-ratio:2}
 .cover .opener{padding-block:4cqi 7cqi}
 .cover .opener h3{margin-top:6cqi}
 .cover .inside{padding-block:8cqi}
 .imprint .inside:has(.sample){display:grid;grid-template-columns:1fr 1.08fr;gap:0 6cqi;align-items:center}
 .imprint .sample{grid-column:2;grid-row:1/3}
 .imprint .inside .sample{margin:0}
 .imprint .inside{padding-block:8cqi}
 .imprint .inside:not(:has(.sample)){max-width:75%}
}
@media(min-width:1040px){
 fieldset:has(#compare:checked) .sheets{grid-template-columns:repeat(3,minmax(0,1fr))}
}
fieldset:has(#spread:checked) .sheet:not(.spread),
fieldset:has(#cover:checked) .sheet:not(.cover),
fieldset:has(#imprint:checked) .sheet:not(.imprint){display:none}
fieldset:has(#small:checked) .sheet{width:min(390px,100%);margin-inline:auto}
/* Compare the same words at the same size, with pictures and palette removed. */
fieldset:has(#plain:checked) .sheet {
 .work, .inside {background:white;color:#141414}
 .patches, .sample, .close {display:none}
 .opener,.inside {display:block;text-align:start;padding:6cqi;max-width:none}
 .opener h3,.inside h4,.inside p {max-width:none;margin-inline:0;text-wrap:balance}
 .opener h3 {margin-top:1.75rem;font-size:clamp(2rem,10cqi,5rem)}
 .opener .ts-brand {font-size:1.5rem}
 .inside h4 {font-size:clamp(1.75rem,7cqi,3rem)}
 .inside p {font-size:1.125rem;text-wrap:pretty;max-inline-size:30em}
 .opener .ts-action {background:#141414;color:white;font-size:1rem;border-radius:.375em;padding-inline:1.2em}
}
@media(max-width:550px){
 .bar{gap:4px}
 .bar label{padding:6px;gap:6px}
 .controls{gap:0 8px}
 .sheets{padding:20px 0;gap:32px}
 .sheet>header{padding-inline:14px}
 .sheet>header p{font-size:13px}
}
@media print{
 .bar,.notes{display:none}
 .sheet{break-after:page}
 .work{border:1px solid}
}
`;

export function render(input,options,still,screen) {
  const {brand,title,heading,body,action,lang}=input;
  const fonts=new Set();
  const optionsCSS=options.map(t=>{
    for(const f of t.fonts)fonts.add(f.css);
    const scopes=t.swatches.css.replaceAll('.ts-pigment','.ts-pigment.'+t.layout);
    return scopes+'\n'+t.sheet+'\n.'+t.layout+' .work{--stamp:'+t.stamp+'cqi}';
  });
  const image=still?'body{--picture:url("'+still.src+'");--point:'+
    (input.focus||[50,50]).map(v=>v+'%').join(' ')+';--ratio:'+still.original.join('/')+'}':'';
  const picture=still?'<div class="sample"><span class="pic" aria-hidden="true"></span></div>':'';
  const mark='<span class="ts-brand">'+safe(brand)+'</span>';
  const choice=(key,name)=>'<label><input id="'+key+'" name="view" type="radio"'+(key==='compare'?' checked':'')+'>'+name+'</label>';
  const header=options.map(({layout})=>choice(layout,label(layout))).join('');
  function label(layout) {return layout[0].toUpperCase()+layout.slice(1);}
  function sheet({layout:k,swatches,roles,turn}) {
    const inverse=turn??(k==='cover'?'inside':k==='spread'?'close':'');
    const {paper,ink,action:accent}=swatches.base;
    const chips=[paper,ink,accent].map(c=>'<span title="'+c+'" style="background:'+c+'"></span>').join('');
    const cover='<div class="opener">'+mark+'<h3 class="ts-title">'+safe(title)+
      '</h3><span class="ts-action">'+safe(action)+'</span></div>';
    const core='<div class="inside'+ (inverse==='inside'?' ts-inverse':'')+'">'+
      (k==='imprint'?picture:'')+'<div><h4 class="ts-subhead">'+safe(heading)+'</h4>'+
      '<p class="ts-reading">'+safe(body)+'</p></div></div>';
    const end='<div class="close'+ (inverse==='close'?' ts-inverse':'')+'">'+mark+'</div>';
    const names=roles.title.family+' '+roles.title.weight+
      (roles.title.stretch!==100?' at '+roles.title.stretch+'%':'')+' / '+roles.paragraph.family;
    return '<section class="sheet '+k+'"><header><div><h2>'+label(k)+'</h2><p>'+safe(names)+
      '</p></div><div class="patches" aria-hidden="true">'+chips+'</div></header>'+
      '<div lang="'+safe(lang)+'" dir="auto" class="work ts-pigment '+k+(screen?' screen':'')+'">'+
      (k==='cover'?picture:'')+cover+(k==='spread'?picture:'')+core+end+'</div></section>';
  }
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'+
    '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; style-src \'unsafe-inline\'; img-src data:; font-src data:; base-uri \'none\'; form-action \'none\'">'+
    '<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="data:,">'+
    '<title>'+safe(brand)+' | Type and color</title><style>'+[...fonts,paper,image,...optionsCSS].join('\n')+
    '</style></head><body><main><fieldset><legend class="clip">Compare proofs</legend>'+
    '<div class="bar"><strong>Type and color</strong><div class="controls">'+choice('compare','All')+
    header+'</div><label><input id="plain" type="checkbox">Type only</label><label><input id="small" type="checkbox">Phone width</label></div>'+
    '<div class="sheets">'+options.map(sheet).join('')+'</div></fieldset>'+
    '<p class="notes">Check the opening, a reading passage and the closing name. The action shows its actual size. '+
    'Use the font and color files from the same folder. Recheck after fitting the full page.</p></main></body></html>\n';
}
