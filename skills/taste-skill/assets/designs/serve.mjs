import {listenLocal,createStaticServer} from '../../scripts/lib/serve.mjs'

// A read-only catalog from the skill folder. No project files or user edits
// are written, served or sent to the server by the preview.
export async function openGallery(base,requested=0) {
  const server=createStaticServer(base,{gzip:true})
  server.prependListener('request',(_,res)=>{
    res.setHeader('Cross-Origin-Resource-Policy','same-origin')
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Content-Security-Policy',"default-src 'self'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'; connect-src 'self'; img-src 'self' blob: data:; media-src 'self' blob: data:; font-src 'self' data:; object-src 'none'; base-uri 'none'; form-action 'none'")
  })
  const port=await listenLocal(server,requested)
  console.log('http://127.0.0.1:'+port+'/#layout')
  return server
}
