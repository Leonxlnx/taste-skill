// Pass only validated config and trusted assets to these templates.
// User text is written as text, never inserted into script or styles.
export const copy={
  from:'The Night Library stays open until midnight on Fridays. Stop by to borrow a book, meet a writer or read by the window.',
  to:'Fridays until midnight'
};

export function readingSize(text,face) {
  const tokens=text.trim().split(/\s+/);
  const longest=Math.max(1,...tokens.map(t=>[...t].length));
  const size=Math.min(21,143/longest,64/Math.sqrt([...text].length+1));
  return Math.max(2.6,size*(face==='anton'?.98:1)).toFixed(3)+'cqw';
}

export function printStage(){
  const root=document.querySelector('.ts-proof');
  const {mode,seed,ms}=root.dataset;
  const swap=document.getElementById('swap');
  const line=document.getElementById('passage');
  const mount=typeset(line,{mode,seed:Number(seed),duration:Number(ms),onChange:i=>{
    swap.textContent=i?'Show first text':'Show second text';
  }});
  let target=0;
  swap.hidden=false;
  swap.addEventListener('click',()=>mount.go(target=1-target));
}

export function starter(assets,config,words,fonts,script,head) {
  const {mode,face,stock,ms,seed}=config;
  const {css,notice}=fonts[face];
  const clean=text=>text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const view=text=>'<p data-typeset-view style="--tp-size:'+readingSize(text,face)+'">'+clean(text)+'</p>';
  const styles=css+'\n'+assets['typeset.css']+'\n'+assets['specimen.css'];
  const html=head+'\n<title>Typeset</title>\n<style>\n'+styles+
    '\nbody{font:110%/1.35 system-ui,sans-serif;margin:0;text-align:center}\n'+
    'button{background:var(--tp-ink);color:var(--tp-paper);font:inherit;padding:.75em 1.25em;cursor:pointer;min-height:44px;border-radius:4rem;border:none;margin:2vh auto 4vh}'+
    '\nbutton:focus-visible{outline:3px solid var(--tp-mark);outline-offset:4px}</style></head>\n'+
    '<body class="ts-proof" data-mode="'+mode+'" data-seed="'+seed+'" data-ms="'+ms+'" data-face="'+face+'" data-stock="'+stock+'">'+
    '<main><div class="ts-proof__stage" id="passage" aria-live="polite">\n'+view(words.from)+'\n'+view(words.to)+
    '\n</div><button hidden id="swap" type="button">Show second text</button></main>\n<script>'+script+'</script></body></html>\n';
  return {...assets,'index.html':html,'font.css':css+'\n','OFL.txt':notice,
    'passages.json':JSON.stringify({...config,...words},null,2)+'\n',
    'readme.txt':'Open index.html locally. Select the text at rest.\n'+
      'For a site, copy typeset.css and typeset.mjs together. For React also copy TypesetView.tsx and typeset.d.mts. Use your own type and spacing. Keep OFL.txt if using font.css.\n'+
      'Use the settings and plain copy in passages.json. In React, import { Typeset } from "./TypesetView" and use <Typeset views={[data.from, data.to]} index={page} mode="'+mode+'" seed={'+seed+'} duration={'+ms+'} />. Place controls outside. For plain HTML use two data-typeset-view paragraphs in a div and call typeset(div, options). API methods are go(index), seek(fraction), refresh() and destroy().\n'};
}
