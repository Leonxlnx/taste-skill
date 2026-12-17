// Font metrics alone do not tell us whether two lines touch. A descender
// only needs more room when there is ink directly below it. Compare the
// actual line breaks and horizontal positions in the proof with the ascent
// and descent of the current glyphs. Export just a line height, without JS.
import { stack } from './lettering-stack.mjs';
import { phrase } from './lettering-lines.mjs';

function leading(title,rows,resize,edge,screen,selector) {
  if(!rows.some(r=>r.lines>1))return '';
  const doc=title.ownerDocument;
  const css=doc.defaultView.getComputedStyle(title);
  const g=doc.createElement('canvas').getContext('2d');
  if(!g)return '';
  const range=doc.createRange(), cache=new Map();
  function boxes(){
    const lines=new Map(), text=doc.createTreeWalker(title,4);
    let node;
    while((node=text.nextNode())) {
      for(const {0:raw,index} of node.data.matchAll(/\P{Mark}\p{Mark}*/gu)){
        if(!raw.trim())continue;
        range.setStart(node,index);
        range.setEnd(node,index+raw.length);
        const box=range.getBoundingClientRect();
        if(!box.width)continue;
        const y=Math.round(box.top);
        if(!lines.has(y))lines.set(y,[]);
        const ch=css.textTransform==='uppercase'?raw.toUpperCase():raw;
        if(!cache.has(ch))cache.set(ch,g.measureText(ch));
        const m=cache.get(ch);
        lines.get(y).push({x:box.left,end:box.right,up:m.actualBoundingBoxAscent,down:m.actualBoundingBoxDescent});
      }
    }
    return Array.from(lines.values());
  }

  const rule=narrow=>{
    let target=0;
    for(const row of rows){
      if(row.lines<2 || row.broken || (row.width<=edge)!==narrow)continue;
      resize(row.width);
      if(css.writingMode!=='horizontal-tb')continue;
      const lead=parseFloat(css.lineHeight)/parseFloat(css.fontSize);
      if(!Number.isFinite(lead))continue;
      const font=css.fontWeight+' 200px '+css.fontFamily;
      if(g.font!==font){g.font=font;cache.clear()}
      const lines=boxes();
      for(let i=1;i<lines.length;i++){
        for(const a of lines[i-1])for(const b of lines[i]){
          if(a.end<=b.x || b.end<=a.x)continue;
          const need=(a.down+b.up)/200+.06;
          if(need>lead+.005)target=Math.max(target,need);
        }
      }
    }
    if(!target)return '';
    return `@media ${screen(narrow)} {\n  ${selector} { line-height: ${Math.ceil(target*100)/100}; }\n}\n`;
  };
  return rule(true)+rule(false);
}

// First use any spare column width. On a variable face, use a real narrower
// drawing before reducing cap height. Reserve the narrowest drawing for a
// word that cannot fit even at the reading floor.
function fit({title,inspect,resize,size,limit,stop,axis},rows) {
  let cap=Infinity, stretch, tracking;
  const styles=title.style;
  for(const {width,broken} of rows){
    if(!broken)continue;
    resize(width);
    if(limit)styles.maxInlineSize=limit;
    const original=inspect();
    if(original.broken && axis){
      stretch=Math.min(stretch||axis,axis>100?112:68);
      tracking=stretch>100?'-.025em':'normal';
      styles.fontStretch=stretch+'%';
      styles.letterSpacing=tracking;
    }
    const check=inspect();
    if(check.broken && check.size>=stop){
      let lo=stop, hi=check.size;
      styles.fontSize=stop+'px';
      if(stretch>100 && inspect().broken){
        stretch=70; tracking='normal';
        styles.fontStretch=stretch+'%';
        styles.letterSpacing=tracking;
      }
      if(!inspect().broken){
        while(hi-lo>.25){
          const mid=(lo+hi)/2;
          styles.fontSize=mid+'px';
          if(inspect().broken)hi=mid;
          else lo=mid;
        }
        cap=Math.min(cap, Math.floor(lo*98/width*100)/100);
      }
    }
    for(const key of ['max-inline-size','font-stretch','letter-spacing','font-size'])styles.removeProperty(key);
  }
  const rules=[];
  if(limit && rows.some(r=>r.broken))rules.push('max-inline-size: '+limit+';');
  if(stretch)rules.push('font-stretch: '+stretch+'%;','letter-spacing: '+tracking+';');
  if(Number.isFinite(cap))rules.push(`font-size: min(${size}, max(${stop/16}rem, ${cap}vw));`);
  return rules;
}

// Both the offline editor and the command run this exact code in a blank tab.
export function proofScript(render,fold) {
  return `((draw,ink,fit,fold,stack,phrase)=>(source,view)=>draw(source,view,ink,fit,fold,
    (...args)=>stack(...args)||phrase(...args)))(${render},${leading},${fit},${fold},${stack},${phrase})`;
}
