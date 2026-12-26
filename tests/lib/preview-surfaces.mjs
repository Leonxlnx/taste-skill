// An embedded preview can replace either of the two outer backgrounds.
// Only probe text over solid surfaces in these generated editors.
export function exposedLabels(selectors) {
  const issues=[];
  const hosts=[document.documentElement,document.body];
  const old=hosts.map(node=>node.getAttribute('style'));
  const painted=selector=>{
    const node=document.querySelector(selector);
    if(!node)throw Error(selector);
    const color=getComputedStyle(node).color;
    for(let n=node;n;n=n.parentElement){
      const background=getComputedStyle(n).backgroundColor;
      if(background!=='rgba(0, 0, 0, 0)')return color+'/'+background;
    }
    return color+'/transparent';
  };
  const expected=selectors.map(painted);
  const luminance=color=>{
    const rgb=/^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
    if(!rgb)return NaN;
    const [r,g,b]=rgb.slice(1).map(channel=>{
      const c=channel/255;
      return c<=.04045?c/12.92:((c+.055)/1.055)**2.4;
    });
    return .2126*r+.7152*g+.0722*b;
  };
  for(const [i,pair] of expected.entries()){
    const [a,b]=pair.split('/').map(luminance);
    const ratio=(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
    if(!Number.isFinite(ratio)||ratio<4.5)issues.push([selectors[i],pair,ratio]);
  }
  try{
    for(const text of ['','#fff','#111']){
      for(const node of hosts){
        node.style.setProperty('background',text==='#111'?'#fff':'#111','important');
        if(text)node.style.setProperty('color',text,'important');
      }
      for(const [i,selector] of selectors.entries()){
        const pair=painted(selector);
        if(pair!==expected[i])issues.push([selector,expected[i],pair]);
      }
    }
  }finally{
    hosts.forEach((node,i)=>{
      if(old[i]===null)node.removeAttribute('style');
      else node.setAttribute('style',old[i]);
    });
  }
  return issues;
}
