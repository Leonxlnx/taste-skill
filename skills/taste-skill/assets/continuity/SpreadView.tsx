'use client';
import { useEffect, useRef } from 'react';
import { spread, type FrameOptions, type FrameSettings, type Spread, type View } from './spread.mjs';
import './spread.css';

export type Photograph={
  src:string;
  name:string;
  alt:string;
  /** [left, top, right, bottom] from 0 to 1 in the displayed original. */
  keep?:readonly number[];
};
const words={spread:'Mosaic',strip:'Strip',single:'Full photo',back:'Previous',next:'Next'};
type Props={
  title:string;
  works:readonly Photograph[];
  labels?:typeof words;
  className?:string;
  active?:number;
  mode?:View;
  gap?:number;
  seed?:number;
  motion?:FrameOptions['motion'];
  onChange?:(state:FrameSettings)=>void;
};

/** Use trusted image URLs from the project. A change to active or mode can
 * follow a selection made elsewhere without building the gallery again. */
export function SpreadView({
  title,works,active,mode,gap=8,seed=0,motion,onChange,labels=words,className
}:Props){
  const node=useRef<HTMLElement>(null);
  const api=useRef<Spread|null>(null);
  const remembered=useRef({active:active??0,mode:mode??'spread'});
  const notify=useRef(onChange);
  const previous=useRef({active,mode});
  const data=JSON.stringify(works.map(w=>[w.src,w.name,w.keep]));
  const movement=JSON.stringify(motion??{});
  useEffect(()=>{notify.current=onChange},[onChange]);
  useEffect(()=>{
    if(active!==undefined)remembered.current.active=active;
    if(mode!==undefined)remembered.current.mode=mode;
  },[active,mode]);
  useEffect(()=>{
    if(!node.current)return;
    const start=remembered.current;
    const driver=spread(node.current,{
      active:Number.isInteger(start.active)&&start.active>=0&&start.active<works.length?start.active:0,
      mode:start.mode,gap,seed,
      motion:JSON.parse(movement),
      onchange(state){
        remembered.current={active:state.active,mode:state.mode};
        notify.current?.(state);
      }
    });
    api.current=driver;
    // The chosen photograph can disappear when a filter shortens the list.
    // Keep an external caption or detail view on the same fallback index.
    if(start.active!==driver.state.active){
      remembered.current={active:driver.state.active,mode:driver.state.mode};
      notify.current?.(driver.state);
    }
    return ()=>{driver.destroy();api.current=null};
  },[data,works.length,gap,seed,movement]);
  useEffect(()=>{
    const changes:Partial<FrameSettings>={};
    if(active!==undefined&&active!==previous.current.active&&Number.isInteger(active)&&active>=0&&active<works.length)
      changes.active=active;
    if(mode!==undefined&&mode!==previous.current.mode)changes.mode=mode;
    previous.current={active,mode};
    api.current?.choose(changes);
  },[active,mode,works.length]);
  return (
    <section ref={node} aria-label={title} className={className}>
      <div data-spread-frame="">
        {works.map(({name,src,alt,keep},i)=>(
          <a data-spread-item={name} key={i+':'+src} href={src}>
            <img data-reframe={String(i+1)} alt={alt} src={src}
              data-spread-keep={keep?.join(' ')} decoding="async" />
          </a>
        ))}
      </div>
      <div data-spread-controls="">
        <button type="button" data-spread-step="back">{labels.back}</button>
        <button type="button" data-spread-step="next">{labels.next}</button>
        <span data-spread-status="" aria-live="polite" aria-atomic="true"/>
        {(['spread','strip','single'] as const).map(v=>
          <button type="button" key={v} data-spread-mode={v}>{labels[v]}</button>)}
      </div>
    </section>
  );
}
