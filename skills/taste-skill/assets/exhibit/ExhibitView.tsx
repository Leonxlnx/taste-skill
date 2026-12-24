'use client';
import { useEffect, useRef } from 'react';
import { exhibit, type Exhibit as Driver, type Layout, type Selection, type View } from './exhibit.mjs';
import './exhibit.css';

export type Work={
  src:string;
  /** Optional smaller copy for the index. The selected side loads src. */
  preview?:string;
  name:string;
  alt:string;
  link?:string;
  second?:{src:string; preview?:string; name:string; alt:string};
};

type Props={
  works:readonly Work[];
  title:string;
  layout?:Layout;
  seed?:number;
  ratio?:number;
  /** Change both values when linking a selection to another part of the site. */
  selection?:{index:number;side:View};
  onChange?:(item:Selection)=>void;
  onError?:(index:number,side:View)=>void;
  labels?:{previous:string;next:string;flip:string;all:string};
  className?:string;
};
const controls={previous:'Previous',next:'Next',flip:'Turn over',all:'Show all'};

export function Exhibit({
  works,title,selection,onChange,onError,layout='table',seed=0,ratio=1.5,labels=controls,className
}:Props) {
  const section=useRef<HTMLElement>(null);
  const api=useRef<Driver|null>(null);
  const notify=useRef(onChange);
  const fail=useRef(onError);
  const mode=useRef(layout);
  const last=useRef(selection);
  const index=selection?.index, side=selection?.side;
  // Do not tear down the camera when another component updates the caption.
  const signature=JSON.stringify(works.map(w=>[w.src,w.preview,w.name,w.link,w.second?.src,w.second?.preview,w.second?.name]));
  useEffect(()=>{notify.current=onChange;fail.current=onError;mode.current=layout},[onChange,onError,layout]);
  useEffect(()=>{
    if (index!==undefined && side) last.current={index,side};
  },[index,side]);
  useEffect(()=>{
    if (!section.current) return;
    const initial=last.current;
    const item=initial&&initial.index<works.length?initial.index:0;
    const face=initial?.side==='back'&&!works[item]?.second?'front':initial?.side??'index';
    const instance=exhibit(section.current,{
      ratio,seed,index:item,side:face,layout:mode.current,
      onError:(index,side)=>fail.current?.(index,side),
      onChange(value) {
        last.current={index:value.index,side:value.side};
        notify.current?.(value);
      }
    });
    api.current=instance;
    return ()=>{instance.destroy();api.current=null};
  },[signature,ratio,seed]);
  useEffect(()=>{
    if (api.current?.state.layout!==layout) api.current?.arrange(layout);
  },[signature,ratio,seed,layout]);
  useEffect(()=>{
    const live=api.current?.state;
    if (index!==undefined && index<works.length && side && (live?.index!==index||live.side!==side)) {
      api.current?.show(index,side==='back'&&!works[index]?.second?'front':side);
    }
  },[index,side,signature]);
  return (
    <section ref={section} aria-label={title} className={className}>
      <div data-exhibit-view="">
        <div data-exhibit-title="" aria-hidden="true"><b>{title}</b></div>
        {works.map(({link,src,preview,name,alt,second},i)=>(
          <a data-exhibit-piece="" key={i+':'+src} href={link||src} data-exhibit-name={name} data-exhibit-reverse={second?.name}>
            <span data-exhibit-sheet="">
              <img data-exhibit-front="" alt={alt} src={preview||src} data-exhibit-full={preview?src:undefined} loading="lazy" decoding="async" />
              {second&&<img data-exhibit-back="" alt={second.alt} src={second.preview||second.src} data-exhibit-full={second.preview?second.src:undefined} loading="lazy" decoding="async" />}
            </span>
          </a>
        ))}
      </div>
      <div data-exhibit-tools="">
        <button type="button" data-exhibit-do="previous">{labels.previous}</button>
        <span data-exhibit-status="" aria-live="polite" aria-atomic="true" />
        <button type="button" data-exhibit-do="next">{labels.next}</button>
        <button type="button" data-exhibit-do="flip">{labels.flip}</button>
        <button type="button" data-exhibit-do="close">{labels.all}</button>
      </div>
    </section>
  );
}
