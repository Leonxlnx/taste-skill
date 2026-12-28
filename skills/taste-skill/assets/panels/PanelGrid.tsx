'use client';
import { useEffect, useRef } from 'react';
import type { ReactNode, CSSProperties } from 'react';
import { panels } from './panel-run.mjs';
import type { PanelOptions, Deck } from './panel-run.mjs';
import './panels.css';

type Props = PanelOptions & {
  children:ReactNode;
  className?:string;
  style?:CSSProperties;
  // Optionally connect real scroll or a control. Return a cleanup.
  connect?:(view:Deck,node:HTMLDivElement)=>void|(()=>void);
};

// Give each pane a stable key. Keep the same direct panes when updating
// their contents. Change the group key to replace the entire set.
export function PanelGrid({rows,gap,minWidth,minHeight,pull,ratio,picture,duration,open,
  style,className,children,onSelect,connect}:Props) {
  const box=useRef<HTMLDivElement>(null);
  const notify=useRef(onSelect);
  useEffect(()=>{notify.current=onSelect},[onSelect]);
  const key=JSON.stringify(rows);
  useEffect(()=>{
    const node=box.current;
    if(!node)return;
    const view=panels(node,{rows:JSON.parse(key),gap,minWidth,minHeight,pull,ratio,picture,duration,open,
      onSelect:i=>notify.current?.(i)});
    let off;
    try{off=connect?.(view,node)}catch(error){view.destroy();throw error}
    return ()=>{try{if(typeof off==='function')off()}finally{view.destroy()}};
  },[key,gap,minWidth,minHeight,pull,ratio,picture,duration,open,connect]);
  return <div data-panels="" ref={box} className={className} style={style}>{children}</div>;
}
