// Used only with the bundled chapter writers. Keep the static HTML script
// intact. A component needs to attach to one instance on each visit, even
// when the browser has already cached the module on a previous route.
import { stageNote } from './shots.mjs';

export function bindings(files,book) {
  stageNote(files,book);
  if(!files['chapter-template.html']&&book&&!book.chapter)return;
  const script=files['chapter.js'];
  const name=files['chapter-template.html']?.match(/<div data-taste-chapter="([a-z]+)"/)?.[1];
  const query='document.querySelectorAll(';
  if(!name||!script||script.split(query).length!==2||!script.includes("'taste:detach'"))
    throw Error('Expected one chapter group with cleanup.');

  files['chapter-run.mjs']=`// Call after mounting the chapter. Run the returned function on removal.
export function attach(container) {
  const idle=()=>{};
  if(!container?.isConnected||container.ownerDocument!==document||
    container.hasAttribute('data-tc-mounted'))return idle;
  const localGroup=selector=>container.matches(selector)?[container]:[];
${script.replace(query,'localGroup(').trimEnd()}
  if(!container.hasAttribute('data-tc-mounted'))return idle;
  let active=true;
  function released(event) {
    if(event.target!==container)return;
    active=false;
    container.removeEventListener('taste:detach',released);
  }
  container.addEventListener('taste:detach',released);
  return ()=>{
    if(active)container.dispatchEvent(new Event('taste:detach'));
  };
}
`;
  files['chapter-run.d.mts']='export function attach(container: HTMLElement | null): () => void;\n';
  files['Chapter.tsx']=`'use client';
import { useEffect, useRef, type ComponentPropsWithoutRef } from 'react';
import { attach } from './chapter-run.mjs';
import './chapter.css';

// Replace the outer div of chapter-template.html. Keep the sections
// directly inside Chapter. Change its key when replacing the whole set.
export function Chapter(props: ComponentPropsWithoutRef<'div'>) {
  const root=useRef<HTMLDivElement>(null);
  useEffect(()=>attach(root.current),[]);
  return <div {...props} data-taste-chapter="${name}" ref={root}/>;
}
`;
  files['sequence.txt']+='\nReact  Replace the outer div of chapter-template.html with <Chapter>. Copy Chapter.tsx, chapter-run.mjs, its types and chapter.css. Omit the classic chapter.js.\n';
}
