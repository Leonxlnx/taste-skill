import { chapter,phase } from '../_core/chapter.mjs'
import { mount as wipe } from '../corner-curtain/index.mjs'
import { mount as spread } from '../postcard-stack/index.mjs'
import { mount as agenda } from '../agenda-aperture/index.mjs'
import { clamp } from '../_core/motion.mjs'

// The three interactive sections share a native scroll range and a fixed chapter header.
export function mount(root, options = {}) {
  const {header=[],description=[],buttons=[]}=options
  return chapter(root,options,'event-program',({stage,el,photo,listen,goTo})=>{
    header.forEach((v,i)=>stage.style.setProperty('--ep-'+i,v))
    const nav=el('nav','ep-nav',stage)
    nav.setAttribute('aria-label',options.menuLabel||'Sections')
    function button(parent,cls,text,progress){
      const b=el('button',cls,parent,text)
      b.type='button'
      listen(b,'click',()=>{goTo(progress);nav.classList.remove('ep-open');menu.setAttribute('aria-expanded','false')})
      return b
    }
    const home=button(nav,'ep-home','',0)
    el('span','',home,options.name);el('span','',home,options.place)
    const meter=el('div','ep-meter',nav)
    const progress=el('i','',meter)
    const links=el('div','ep-links',nav)
    const print=button(links,'ep-link','',.695)
    const time=button(links,'ep-link','',1)
    for(const [i,b] of [print,time].entries()){
      el('small','',b,String(i+1).padStart(2,'0'))
      el('span','',b,buttons[i])
    }
    let small=false
    const menu=el('button','ep-menu',nav)
    menu.type='button'
    menu.setAttribute('aria-label',options.menuLabel||'Sections')
    menu.setAttribute('aria-expanded','false')
    for(let i=0;i<4;i++)el('i','',menu)
    listen(menu,'click',()=>{
      if(!small){
        goTo(0);return
      }
      menu.setAttribute('aria-expanded',String(nav.classList.toggle('ep-open')))
    })
    listen(stage,'keydown',e=>{
      if(e.key==='Escape'&&nav.classList.contains('ep-open')){
        nav.classList.remove('ep-open');menu.setAttribute('aria-expanded','false')
        menu.focus({preventScroll:true})
      }
    })
    const body=el('div','ep-page',stage)
    const intro=el('div','ep-intro',body)
    const lead=el('div','ep-lead',intro)
    el('p','',lead,options.intro)
    const cover=button(lead,'ep-cover','',.695)
    if(options.cover)photo(options.cover,cover)
    el('span','',cover,options.coverLabel)
    const focus=el('div','ep-focus',intro)
    const about=el('div','ep-about',intro)
    for(const row of description){
      const block=el('div','',about)
      el('h2','',block,row.title)
      el('p','',block,row.text)
    }
    const collection=el('div','ep-prints',body)
    const schedule=el('div','ep-agenda',body)
    const mount=(fn,host,cfg)=>fn(host,{...cfg,start:0,controlled:true})
    const a=mount(wipe,focus,options.curtain)
    const b=mount(spread,collection,options.prints)
    const c=mount(agenda,schedule,options.agenda)
    let selected=-1
    return {
      resize(w,h){
        small=w<h*.87
        menu.setAttribute('aria-label',small?options.menuLabel:options.name)
        if(w>h*.87){nav.classList.remove('ep-open');menu.setAttribute('aria-expanded','false')}
      },
      draw(t,still){
        const index=t<.29?0:t<.77?1:2
        if(selected!==index){selected=index;options.onChange?.(index)}
        progress.style.transform='scaleX('+t+')'
        const handoff=still?(t<.29?0:1):phase(t,.225,.355)
        intro.inert=handoff>.5
        intro.style.visibility=handoff>=1?'hidden':'visible'
        collection.style.visibility=handoff<=0||t>=.999?'hidden':'visible'
        schedule.style.visibility=t<=.718?'hidden':'visible'
        schedule.inert=t<.805
        for(const [i,key] of [home,print,time].entries())key.setAttribute('aria-current',String(i===index))
        if(handoff<1)a.seek(clamp(t/.209))
        collection.style.transform='translate3d(0,'+((1-handoff)*100)+'%,0)'
        if(handoff>0)b.seek(clamp((t-.302)/.402))
        if(t>.718)c.seek(clamp((t-.718)/.282))
      },
      dispose(){a();b();c()}
    }
  })
}
