// An embedded preview can replace either of the two outer backgrounds.
// Read the first opaque surface under actual text, not the body declaration.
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
