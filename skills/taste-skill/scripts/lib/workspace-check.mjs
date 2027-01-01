// Both functions run in an isolated browser tab. They do not focus, select,
// scroll a table, open a record, expose its values or submit changes.
export function workspaceRoot(){
  if(document.querySelector('[data-chapter]'))return null
  const root='main,[role=main],[role=application]'
  const candidates=[...document.querySelectorAll(root)].filter(n=>{
    if(n.parentElement?.closest(root)||n.closest('[hidden],[aria-hidden=true],dialog,footer,nav'))return false
    let box=n.getBoundingClientRect()
    if(getComputedStyle(n).display==='contents'){
      const range=document.createRange()
      range.selectNodeContents(n)
      box=range.getBoundingClientRect()
    }
    if(box.width<32||box.height<32||box.left>=innerWidth||box.right<=0)return false
    if(!n.innerText.trim()&&!n.querySelector('input,button,table,canvas,video,img,textarea,[role=grid]'))return false
    for(let p=n;p;p=p.parentElement){
      const s=getComputedStyle(p)
      if(s.display==='none'||s.visibility==='hidden'||s.contentVisibility==='hidden'||+s.opacity<.023)return false
    }
    return true
  })
  if(candidates.length!==1)return null
  const node=candidates[0]
  if(node.id&&document.querySelectorAll('#'+CSS.escape(node.id)).length===1)return ['#'+CSS.escape(node.id)]
  if(document.querySelectorAll(node.localName).length===1)return [node.localName]
  // A second responsive shell can be display:none. Don't attach measurements
  // to its rows if the user later opens the report on another screen.
  const path=[]
  for(let n=node;n&&n!==document.documentElement;n=n.parentElement)
    path.unshift(':nth-child('+([...n.parentElement.children].indexOf(n)+1)+')')
  return ['html > '+path.join(' > ')]
}

export function inspectDataSurfaces(){
  const notes=[],tables=[]
  const table='table:not([role=presentation],[role=none]),[role=grid],[role=table],[role=treegrid]'
  const all=(n,q)=>[...n.querySelectorAll(q)]
  const rendered=n=>{
    const b=n.getBoundingClientRect()
    return b.width>=2&&b.height>=2&&!n.closest('[hidden],[aria-hidden=true]')&&
      (n.checkVisibility?n.checkVisibility({opacityProperty:true,visibilityProperty:true}):getComputedStyle(n).visibility!=='hidden')
  }
  for(const node of all(document,table).filter(rendered)){
    const index=tables.length+1,info={rows:0,columns:0,sort:0,scroll:false,clipped:false}
    const note=label=>notes.push('Table '+index+' · '+label)
    const members=q=>all(node,q).filter(n=>n.closest(table)===node&&rendered(n))
    const headers=members('thead th,th[scope=col],[role=columnheader]')
    const rows=members('tr,[role=row]').filter(n=>!n.closest('thead,tfoot')&&n.querySelector('td,[role=cell],[role=gridcell],th[scope=row]'))
    info.rows=rows.length
    info.columns=Math.max(0,...rows.slice(0,40).map(n=>all(n,'td,th,[role=cell],[role=rowheader],[role=gridcell]').filter(c=>c.closest('tr,[role=row]')===n&&rendered(c)).reduce((count,c)=>count+(c.colSpan||1),0)))
    if(info.columns>1&&info.rows>1&&!headers.length&&!members('th').length)note('Check column labels for readers who navigate cells by header.')
    const sorted=members('[aria-sort]').filter(n=>n.getAttribute('aria-sort')!=='none')
    info.sort=sorted.length
    if(sorted.length>1)note('Several headers announce sorting. Identify the primary sort and explain additional keys.')
    if(sorted.some(n=>!n.matches('th,[role=columnheader],[role=rowheader]')||!['ascending','descending','other'].includes(n.getAttribute('aria-sort'))))
      note('Set aria-sort on the sorted header using a valid direction.')
    const box=node.getBoundingClientRect()
    let left=box.left,right=box.right
    for(let p=node;p&&p!==document.body;p=p.parentElement){
      const s=getComputedStyle(p),b=p.getBoundingClientRect()
      if(/^(auto|scroll|overlay)$/.test(s.overflowX)&&p.scrollWidth>p.clientWidth+2){
        info.scroll=true
        left=b.left;right=b.right
      }else if(/^(hidden|clip)$/.test(s.overflowX)&&(left<b.left-3||right>b.right+3||p===node&&p.scrollWidth>p.clientWidth+3)){
        info.clipped=true
        left=b.left;right=b.right
      }
    }
    if(info.clipped)note('A container clips the table. Check access to the first and last columns, including the row action.')
    tables.push(info)
  }
  return {tables,notes}
}
