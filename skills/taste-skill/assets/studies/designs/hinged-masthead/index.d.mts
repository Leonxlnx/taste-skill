export interface Article { title:string; subject:string; src:string; alt:string; text:string }
export interface Section { title:string; articles:Article[] }
export interface Options {
  name:string
  subtitle:string
  issue:string
  menu:string
  close:string
  shuffle:string
  note:string
  font:string
  headingFont:string
  ink:string
  paper:string
  sections:Section[]
  onChoose?:(article:Article,index:number)=>void
}
export function mount(root:HTMLElement,options:Options):()=>void
