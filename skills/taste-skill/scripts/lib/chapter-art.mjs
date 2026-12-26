// Original studies for the local preview. The reusable template carries no sample art or text.
import './help.mjs';

function inlet(i){
  const [sky,haze,sun,far,mid,near,shore,water]=[
    ['80bfc7','fbeac2','fff6cd','91bab1','538d87','28545b','122f38','47acb8'],
    ['fb7860','ffda91','ffe4a8','ed7650','ae5346','663955','28243b','c8604f'],
    ['152952','83aba9','fff8e4','53719a','393965','21234b','090e2d','335084']
  ][i].map(c=>'#'+c);
  let seed=850;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const x=[975,1010,735][i],y=[236,459,196][i],r=[128,185,69][i];
  const rect=(y,h,c)=>'<path fill="'+c+'" d="M0 '+y+'h1500v'+h+'H0Z"/>';
  let scene='<defs><linearGradient id="l" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+haze+'"/></linearGradient></defs>'+
    rect(0,730,'url(#l)')+'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+sun+'"/>';
  const rock=(a,h,b,k,f)=>{
    if(b-a<16)return ' '+b+' '+k;
    const c=a+b>>1,d=Math.round((h+k)/2+(rand()-.5)*(b-a)*f);
    return rock(a,h,c,d,f)+rock(c,d,b,k,f);
  };
  const path=(c,p)=>'<path fill="'+c+'" d="'+p+'"/>';
  for(const [color,a,h,b] of [[far,412,310,602],[mid,567,428,695],[near,427,682,453]]){
    const j=Math.round(380+rand()*800);
    scene+=path(color,'M0 '+a+'L'+rock(0,a,j,h,.36)+rock(j,h,1500,b,.4)+' V740H0Z');
  }
  scene+=rect(715,285,water);
  for(let j=0;j<90;j++){
    const d=rand(),u=Math.round(x+(rand()-.5)*(150+450*d));
    scene+=path(j%4?sun:sky,'M'+u+' '+Math.round(715+d*285)+'h'+Math.round(12+rand()*110)+'l-20 '+Math.round(1+d*5)+'z');
  }
  scene+=path(shore,'M0 560L'+rock(0,560,780,846,.24)+'L0 940ZM1120 852L'+rock(1120,852,1500,659,.4)+'V893Z');
  const boat=760+i*104;
  scene+=path(sun,'M'+boat+' 786l49 -125v125z m56 0v-98l38 98z')+
    path(shore,'M'+(boat-10)+' 792h115l-20 13h-80z');
  return scene;
}

function sound(i){
  let bars='';
  for(let j=0;j<119;j++){
    const k=j/119,x=j*11+96;
    const voice=k<.24||k>.54&&k<.91;
    const noise=(j%5+1)*9;
    const h=(voice?Math.abs(Math.cos(k*26))*(70+(j%8)*20):0)+(i===2?3:noise);
    bars+='<rect x="'+x+'" y="'+(500-h)+'" width="7" height="'+2*h+'" rx="3" fill="'+(!voice&&i===1?'#e89955':'#f3f1dc')+'"/>';
  }
  return '<path fill="#142429" d="M0 0h1500v1000H0Z"/>'+bars;
}

export function chapterSample(mode){
  const audio=mode==='track';
  const lines=audio?[
    ['What did the mic pick up?','The ferry horn sounds twice. Wind fills the gap between the two blasts.','Two bursts of sound with a low rumble between them'],
    ['Find the wind','Select a short stretch where you can hear only wind. Use it as the noise sample.','The middle stretch is highlighted'],
    ['Check both blasts','Listen to the second blast all the way to the end. If the note cuts off, ease back on the filter.','The signal drops almost to zero between blasts']
  ]:[
    ['Cross on foot','At low tide, the path to the island runs along the sand. Check the return tide before you set out.','A small sailing boat below sunlit cliffs'],
    ['Take the ferry back','When the water reaches the steps, the boats come right up to the village.','The sky turns orange and the hills are in shadow'],
    ['Stay for the moon','You can see the inlet from the upstairs room. Pull a chair up to the window.','Moonlight on the water']
  ];
  return {
    intro:audio?'Cleaning a field recording':'A day at the inlet',
    close:audio?'A field recording study with sample waveforms.':'A study in three prints of an imagined coast.',
    style:audio?'[data-taste-chapter] { background:#e2ebdf }':'',
    rows:lines.map(([title,text,alt],i)=>{
      if(mode==='intertitle')title=['Low tide','Ferry','Moonrise'][i];
      const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 1000">'+(audio?sound:inlet)(i)+'</svg>';
      return ['<img width="1500" height="1000" alt="'+alt+'" src="data:image/svg+xml;base64,'+Buffer.from(svg).toString('base64')+'">',
        '<h2>'+title+'</h2><p>'+text+'</p>'];
    })
  };
}
