// The generated editor runs one known script and declares the resources
// it actually uses. No brief text or caller supplied directive belongs here.
import './help.mjs';
import { createHash } from 'node:crypto';

export function editorHead(script, {image=false,font=false,worker=false,frame=false,drawn=false}={}){
  const hash=createHash('sha256').update(script).digest('base64');
  const policy=[
    "default-src 'none'",
    "script-src 'sha256-"+hash+"'",
    "style-src 'unsafe-inline'",
    image&&(image==='blob'?'img-src data: blob:':'img-src data:'),
    font&&'font-src data:',
    worker&&'worker-src blob:',
    frame&&"frame-src 'self'",
    "base-uri 'none'",
    "form-action 'none'"
  ].filter(Boolean).join('; ');
  return `<!doctype html>
<html lang="en"${drawn?' data-drawn':''}><head><meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${policy}">
<meta name="viewport" content="width=device-width, initial-scale=1">`;
}
