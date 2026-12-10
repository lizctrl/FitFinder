import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
/** Two real service-worker revisions on an isolated test-only origin. */
export async function offlineServer(){
 let revision=1;const root=resolve('dist');
 const server=createServer(async(req,res)=>{
  try{
   const url=new URL(req.url!,'http://127.0.0.1');
   if(url.pathname==='/api/private'){res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end('{"note":"PRIVATE_QA_ONLY"}');return;}
   const file=resolve(root,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));if(!file.startsWith(root+sep))throw Error('path');
   let content=await readFile(file);if(url.pathname==='/sw.js')content=Buffer.from(content.toString().replace(/"version":"[a-f0-9]{16}"/,`"version":"${String(revision).padStart(16,'0')}"`));
   const types:Record<string,string>={'.js':'application/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.webmanifest':'application/manifest+json','.json':'application/json'};
   res.writeHead(200,{'Content-Type':types[extname(file)]??'application/octet-stream','Cache-Control':'no-store','Service-Worker-Allowed':'/'});res.end(content);
  }catch{res.writeHead(404);res.end('missing');}
 });
 await new Promise<void>(resolve=>server.listen(0,'127.0.0.1',resolve));const address=server.address() as {port:number};
 return{url:`http://127.0.0.1:${address.port}`,next:()=>{revision++;},close:async()=>{server.closeAllConnections();await new Promise<void>(resolve=>server.close(()=>resolve()));}};
}
