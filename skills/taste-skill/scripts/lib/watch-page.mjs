// Share the existing local request policy. These checks are observations of
// the tab under review, not extra requests. Keep page text, query strings,
// input values, console arguments and response bodies out of the report.
import {localRequests} from './look-task.mjs'

const essential=new Set(['Document','Script','Stylesheet','Font','Image','Media','TextTrack','Manifest'])
const limit=18

export async function watchPage(browser,tab,url,{motion=false}={}) {
  const policy=await localRequests(browser,tab,url)
  const origin=new URL(url).origin, pending=new Map(), failures=new Set(), cautions=new Set()
  const exceptions=new Map()
  const localPath=value=>{
    if(!value)return ''
    try {
      const file=new URL(value)
      if(!['http:','https:'].includes(file.protocol)||file.origin!==origin)return ''
      return file.pathname.replace(/[\u0000-\u001f\u007f]/g,'').slice(0,148)
    } catch {return ''}
  }
  const position=data=>{
    const location=data.stackTrace?.callFrames?.find(t=>localPath(t.url))||data
    const name=localPath(location.url)
    if(!name)return ''
    return ' at '+name+(Number.isInteger(location.lineNumber)?':'+(location.lineNumber+1)+':'+((location.columnNumber??0)+1):'')
  }
  function record(collection,text){
    if(collection.size<limit)collection.add(text)
  }
  function resource(info,why){
    if(!info || (info.path==='/favicon.ico' && info.kind==='Other'))return
    const kind=essential.has(info.kind)?info.kind:'Request'
    record(kind==='Request'?cautions:failures,kind+' '+why+' · '+info.path)
  }
  const unsubscribe=browser.on(({sessionId,method,params:p})=>{
    if(sessionId!==tab.sessionId)return
    if(method==='Runtime.exceptionThrown'){
      const d=p.exceptionDetails
      const type=d.exception?.className
      const name=/^(?:Eval|Range|Reference|Syntax|Type|URI|Aggregate)?Error$/.test(type)?type:'exception'
      if(exceptions.size<limit)exceptions.set(d.exceptionId,'Uncaught '+name+position(d))
    }else if(method==='Runtime.exceptionRevoked'){
      exceptions.delete(p.exceptionId)
    }else if(method==='Runtime.consoleAPICalled'){
      // Browsers and component loaders often catch an error and print it.
      if(p.type==='error'||p.type==='warning'&&p.args?.some(v=>v.subtype==='error')){
        record(cautions,'Check the browser console'+position(p))
      }
    }else if(method==='Network.requestWillBeSent'){
      pending.delete(p.requestId)
      const path=localPath(p.request.url)
      if(path && pending.size<2048)pending.set(p.requestId,{kind:p.type,path})
    }else if(method==='Network.responseReceived'){
      const {url:source,status}=p.response
      const path=localPath(source)
      if(path && status>=400){
        resource({kind:p.type,path},'HTTP '+status)
        pending.delete(p.requestId)
      }
    }else if(method==='Network.loadingFailed'){
      if(!p.canceled && p.errorText!=='net::ERR_ABORTED')
        resource(pending.get(p.requestId),'did not load')
      pending.delete(p.requestId)
    }else if(method==='Network.loadingFinished'){
      pending.delete(p.requestId)
    }
  })
  const stop=()=>{unsubscribe();policy.stop();pending.clear()}
  try {
    await tab.call('Network.enable')
    // Opt into the same entrances a visitor sees. Only kit assets read
    // this flag. No UA, markup, clock or user preference is rewritten.
    if(motion)await tab.call('Page.addScriptToEvaluateOnNewDocument',{
      source:"if (window === top && location.origin === "+JSON.stringify(origin)+") window[Symbol.for('taste.visit.motion')] = true"
    })
  }catch(e){stop();throw e}
  return {
    stop,
    report(){
      const issues=new Set([...exceptions.values(),...failures])
      const notes=[...cautions]
      const count=policy.blocked()
      if(count)notes.push('Local review skipped '+count+(count===1?' request.':' requests.'))
      return {problems:[...issues],notes}
    }
  }
}
