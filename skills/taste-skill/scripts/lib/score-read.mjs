// Magnitudes only. 32 logarithmic bands, summed as power across channels
// to preserve out-of-phase stereo. No server, microphone or playback.
import './help.mjs';

export async function spectrum({bytes,type}){
  const raw=Uint8Array.from(atob(bytes),c=>c.charCodeAt(0));
  const audio=new Audio();
  const url=URL.createObjectURL(new Blob([raw],{type}));
  try{
    audio.preload='metadata';
    const duration=await new Promise(resolve=>{
      const done=n=>{clearTimeout(timer);resolve(n)};
      const timer=setTimeout(()=>done(0),4500);
      audio.onloadedmetadata=()=>done(audio.duration);
      audio.onerror=()=>done(0);
      audio.src=url;
    });
    if(!Number.isFinite(duration)||duration<.24||duration>90.15)return;
  }finally{audio.removeAttribute('src');audio.load();URL.revokeObjectURL(url)}
  const rate=16384,n=2048,columns=32,fps=24;
  const ctx=new OfflineAudioContext(1,1,rate);
  let sample;
  try { sample=await ctx.decodeAudioData(raw.buffer) } catch { return }
  if(sample.numberOfChannels>2||sample.duration<.24||sample.duration>90.15)return;
  const frames=Math.ceil(sample.duration*fps),mag=new Float32Array(frames*columns);
  const win=new Float32Array(n),rev=new Uint16Array(n),band=new Uint8Array(n/2);
  const re=new Float64Array(n),im=new Float64Array(n),cos=new Float64Array(n),sin=new Float64Array(n);
  for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n;
    cos[i]=Math.cos(a);sin[i]=Math.sin(a);win[i]=.5-.5*cos[i];
    rev[i]=(rev[i>>1]>>1)|((i&1)<<10);
    if(i>0&&i<n/2)band[i]=Math.max(0,Math.floor(Math.log2(i/4)*4));
  }
  for(let ch=0;ch<sample.numberOfChannels;ch++){
    const signal=sample.getChannelData(ch);
    for(let t=0;t<frames;t++){
      const left=Math.round(t*rate/fps)-n/2;
      for(let i=0;i<n;i++)re[rev[i]]=(signal[left+i]||0)*win[i];
      im.fill(0);
      for(let half=1;half<n;half*=2){
        for(let l=0;l<n;l+=2*half){
          for(let a=l,k=0;a<l+half;a++,k+=n/(2*half)){
            const b=a+half,x=cos[k]*re[b]+sin[k]*im[b],y=cos[k]*im[b]-sin[k]*re[b];
            re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y;
          }
        }
      }
      for(let i=1;i<n/2;i++)mag[t*columns+band[i]]+=re[i]**2+im[i]**2;
    }
  }
  // One scale for the entire piece. Don't promote silence or normalize away rests.
  const peak=mag.reduce((a,b)=>Math.max(a,b),0);
  if(!Number.isFinite(peak)||peak<1e-6)return {silent:true};
  const data=Uint8Array.from(mag,m=>Math.max(0,Math.round((1+10*Math.log10(m/peak)/60)*255)));
  let s='';
  for(let i=0;i<data.length;i+=4096)s+=String.fromCharCode(...data.subarray(i,i+4096));
  return {frames,duration:Math.round(sample.duration*1000)/1000,data:btoa(s)};
}
