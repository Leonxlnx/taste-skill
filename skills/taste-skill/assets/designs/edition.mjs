// A link belongs to one mounted edition, never to the document. The index
// is authoritative only after its visitor actually opens a particular leaf.
// Chapters can register in any order, including long after the selection.
export function createPrintLink(){
  let selected
  const recipients=new Set()
  function show(entry){
    const {id,handle,host}=entry
    if(!handle.root||!selected)return
    const {image,title,alt,format,credit,text,focusY}=selected
    host.dispatchEvent(new CustomEvent('tasteedit'))
    if(id==='half-turn-register'){
      handle.update({
        images:[image],title,alt,credit,format,focusY,
        text:text||'Move one ink away from the other. Watch the edges separate.'
      })
    }else{
      handle.root.dispatchEvent(new CustomEvent('printselect',{
        detail:{id:selected.id,index:selected.index,work:selected}
      }))
    }
    if(handle.root)handle.root.dataset.selectedWork=selected.id
  }
  return function connect(id,host,handle){
    if(id==='half-turn'){
      const choose=event=>{
        const {id:workId,index}=event.detail||{}
        const props=handle.props
        if(!props||!Number.isInteger(index)||index<0||!props.images?.[index])return
        if(workId!==(props.workIds?.[index]||'print-'+(index+1)))return
        // Look up media on the mounted index. Never use a URL from a DOM event.
        const title=props.titles?.[index%props.titles.length]||'Print '+(index+1)
        selected={
          id:workId,index,title,image:props.images[index],
          credit:props.credits?.[index]||'',alt:props.alts?.[index]||title,
          format:props.formats?.[index%props.formats.length]||'',
          text:props.notes?.[index]||'',focusY:props.focusYs?.[index]??.5
        }
        for(const entry of recipients)show(entry)
      }
      host.addEventListener('select',choose)
      return ()=>host.removeEventListener('select',choose)
    }
    if(id!=='half-turn-register'&&id!=='half-turn-postcard')return ()=>{}
    const entry={id,host,handle}
    recipients.add(entry)
    show(entry)
    return ()=>recipients.delete(entry)
  }
}
