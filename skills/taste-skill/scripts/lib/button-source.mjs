// The same validation, contrast calculation and native markup run on
// the command line and in the editor. Nothing here resolves a destination.
import './help.mjs';

export function pressTools(buttons,paint){
  const kinds=['site','product','place','portfolio','software','dashboard'];
  const {contrast,ink}=paint;
  const cssColor=s=>{
    if(typeof s!=='string' || !/^#?[\da-f]{6}$/i.test(s))throw Error('Use six hex digits for each color.');
    return '#'+s.slice(-6).toLowerCase();
  };
  function destination(href){
    const fail=()=>{throw Error('Enter a page, #section, HTTPS address, email link or phone link.')};
    if(typeof href!=='string'||!href||href.length>512||/[\s\\<>"'`\p{Cc}\p{Cs}\p{Cf}]/u.test(href)||
       href==='#'||href==='?'||href.startsWith('//'))fail();
    if(/^mailto:[a-z0-9.!$&*+_=-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(href))return href;
    if(/^tel:\+?[0-9][0-9().-]{2,30}$/i.test(href))return href;
    const base='https://local.invalid';
    let url;
    try{url=new URL(href,base)}catch{fail()}
    if(/^[^/?#]*:/.test(href)){
      if(!/^https:\/\/[^/?#]/i.test(href)||url.username||url.password||url.protocol!=='https:')fail();
    }else if(url.origin!==base)fail();
    return href;
  }
  const escape=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function buttonFiles({kind,label,href,style,paper,color,suffix=''}){
    if(!kinds.includes(kind))throw Error('Choose a page type from --help.');
    if(typeof label!=='string'||!label.trim()||!/[\p{L}\p{N}\p{S}]/u.test(label)||label.length>80||/[\p{Cc}\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(label))
      throw Error('Use a visible label of up to 80 characters on one line.');
    if(href!==undefined)destination(href);
    if(typeof suffix!=='string'||suffix!==''&&!/^[a-z][a-z0-9-]{0,30}$/.test(suffix))
      throw Error('Start the suffix with a lower-case letter. Use up to 31 letters, digits or hyphens.');
    const dense=kind==='dashboard';
    if(dense&&!['solid','quiet','key'].includes(style))throw Error('For a dashboard use solid, quiet or key.');
    if(!buttons.treatmentsList.includes(style))throw Error('Choose a shape from --help.');
    const name='ts-button'+(suffix?'-'+suffix:'');
    const page=cssColor(paper), wanted=cssColor(color);
    const line=buttons.outline(style);
    const minimum=line?4.7:3.1;
    const surface=contrast(page,wanted)>=minimum?wanted:ink(page,wanted,minimum,.3);
    const letter=line?page:(contrast(surface,page)>=7?page:ink(surface,page,7,.055));
    const span=buttons.needsSpan(style);
    const raw=escape(label.trim());
    const text=span?'<span>'+raw+'</span>':raw;
    const html=(href===undefined?'<button type="button" class="'+name+'">'+text+'</button>':
      '<a class="'+name+'" href="'+escape(href)+'">'+text+'</a>')+'\n';
    const css=buttons.buttonCSS(style,{root:'.'+name,dense,surface,letter});
    const pair={page,surface,label:line?surface:letter,adjusted:wanted!==surface,
      ratio:Math.floor(contrast(letter,surface)*100)/100};
    return {files:{'button.html':html,'button.css':css},pair,name,span};
  }
  return {buttonFiles,cssColor,destination,kinds};
}
