// Review automatic breaks in short public headings. Keep the text intact
// and return only CSS for the opening. Use --title or --words in style.mjs.
import './help.mjs';

export function phrase(source,title,selector,change,rows,review) {
  const {type,desk,id}=source;
  if(!type || desk || title.childElementCount || ['threshold','steps'].includes(id) ||
    !rows.some(r=>r.lines>1)||rows.some(r=>r.broken||r.around.length))return '';
  const text=title.textContent;
  const tokens=Array.from(text.matchAll(/\S+/gu));
  if(tokens.length<3||tokens.length>11||text.length>82||!/\p{Ll}/u.test(text))return '';
  const doc=title.ownerDocument, range=doc.createRange(),win=doc.defaultView;
  const node=title.firstChild;
  const link=/^(mit|für|at|by|in|am|im|and|und|of|to|on|for|von|is|ist)$/i;
  const proper=s=>/^\p{Lu}\p{Ll}/u.test(s);
  // Compare likely names and quantities across a break. Penalize an
  // isolated ending after an article and a very short last line.
  function cost() {
    const lines=[];
    for(const {0:s,index} of tokens){
      range.setStart(node,index);
      range.setEnd(node,index+s.length);
      const rect=range.getBoundingClientRect();
      const last=lines.at(-1),y=Math.round(rect.top);
      if(!last||last.y!==y)lines.push({y,l:rect.left,r:rect.right,first:s,end:s});
      else {last.l=Math.min(last.l,rect.left);last.r=Math.max(last.r,rect.right);last.end=s}
    }
    const longest=Math.max(...lines.map(r=>r.r-r.l));
    let penalty=0;
    for(let i=1;i<lines.length;i++){
      const left=lines[i-1].end,b=lines[i],ratio=(b.r-b.l)/longest;
      if(proper(left)&&proper(b.first)&&!/[,.!?:]$/.test(left))penalty+=4;
      if(/\d$/.test(left)&&/^\p{Ll}/u.test(b.first)&&!link.test(b.first))penalty+=4;
      if(b.first===b.end&&/^(a|an|the|your|der|die|das|ein|eine|dem|den|&)$/i.test(left))penalty+=2;
      if(link.test(left))penalty+=1;
      if(i===lines.length-1 && ratio<.55)penalty+=ratio<.43?2:1;
    }
    return penalty;
  }
  const edge=+source.css.match(/\(max-width: (\d+)px\)/)?.[1];
  if(!edge)return '';
  function side(phone){
    const group=rows.filter(r=>(r.width<=edge)===phone);
    const ref=group.find(r=>r.width===(phone?390:1440));
    if(!ref||ref.lines<2)return '';
    review(ref.width);
    const original=cost();
    if(original<2)return '';
    const css=win.getComputedStyle(title);
    let base='';
    function active(sheet) {
      for(const rule of sheet.cssRules){
        if(rule.selectorText===selector&&rule.style.fontSize)base=rule.style.fontSize;
        if(rule.media&&win.matchMedia(rule.conditionText).matches)active(rule);
      }
    }
    for(const sheet of doc.styleSheets)active(sheet);
    // In a two-column layout a little space can come from the image.
    // Keep an identical score at full height ahead of a smaller setting.
    const trials=[];
    const share={portrait:'6.35fr 5.65fr',library:'5.65fr 6.35fr',window:'5.5fr 4.5fr'}[id];
    const head=body=>selector+' { '+body+' }';
    const width=type.display?.width&&parseFloat(css.fontStretch);
    const room=!phone&&css.maxInlineSize!=='none'?'max-inline-size: 100%; ':'';
    if(!phone&&share)trials.push('.ts-'+id+' { grid-template-columns: '+share+'; }');
    if(room)trials.push(head(room));
    const axis=width?'font-stretch: '+Math.round(width*.88)+'%; ':'';
    for(const shift of [.94,.88]){
      if(width)trials.push(head('font-stretch: '+Math.round(width*shift)+'%;'));
      const scale='font-size: min('+base+', max(1.875rem, '+base+' * '+shift+'));';
      if(base)trials.push(head(scale));
      if(base&&(axis||room))trials.push(head(room+axis+scale));
    }
    // Test the whole width range before keeping an improvement.
    const start=change.textContent;
    const tests=group.map(r=>{review(r.width);return cost()});
    let best='',score=0;
    for(const trial of trials){
      change.textContent=start+trial;
      const next=review(ref.width);
      if(next.lines>ref.lines||cost()>=original)continue;
      let gain=0;
      const valid=group.every((row,i)=>{
        const result=review(row.width);
        if(result.broken||result.around.length||result.lines>row.lines||result.size<.87*row.size)return false;
        const delta=tests[i]-cost();
        gain+=delta;
        return delta>=0;
      });
      if(valid&&gain>score){best=trial;score=gain}
    }
    change.textContent=start;
    return best?`@media (width ${phone?'<=':'>'} ${edge}px) {\n  ${best}\n}\n`:'';
  }
  return side(true)+side(false);
}
