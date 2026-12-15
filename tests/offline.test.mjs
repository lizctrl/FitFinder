import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, mkdtemp, mkdir, writeFile, rm, cp } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
import { buildOffline } from '../scripts/build-offline.mjs';

const source=await readFile(new URL('../src/offline/worker.js',import.meta.url),'utf8');
function worker({fail='',windows=1,old=[]}={}){
 const listeners=new Map(),data=new Map(old.map(name=>[name,new Map()])),calls=[];let activated=0;
 const clone=value=>value?.clone();
 const caches={has:async name=>data.has(name),keys:async()=>[...data.keys()],delete:async name=>data.delete(name),open:async name=>{if(!data.has(name))data.set(name,new Map());const cache=data.get(name);return{keys:async()=>[...cache.keys()],match:async key=>clone(cache.get(key)),put:async(key,response)=>{cache.set(key,response.clone());}};}};
 const BUILD={version:'test1',bytes:10,entries:[{url:'/',integrity:'sha256-html',bytes:5},{url:'/assets/app.js',integrity:'sha256-js',bytes:5}]};
 const self={location:{origin:'https://fit.test'},addEventListener:(type,fn)=>listeners.set(type,fn),clients:{claim:async()=>{},matchAll:async()=>Array.from({length:windows},()=>({}))},skipWaiting:async()=>{activated++;}};
 vm.runInNewContext(source,{BUILD,caches,self,URL,AbortController,setTimeout,clearTimeout,fetch:async(url,options)=>{calls.push({url,options});if(url===fail)throw Error('network');return new Response('static',{status:200});}});
 async function event(type,extra={}){let pending;const e={waitUntil:p=>{pending=p;},...extra};listeners.get(type)(e);if(pending)await pending;}
 async function message(type,url='https://fit.test/#backups'){let result;await event('message',{data:{type},source:{url},ports:[{postMessage:value=>{result=value;}}]});return result;}
 async function request(url,{method='GET',mode='cors'}={}){let response;listeners.get('fetch')({request:{url,method,mode},respondWith:value=>{response=value;}});return response===undefined?undefined:await response;}
 return{data,calls,event,message,request,activated:()=>activated};
}

test('offline worker caches only known static files with integrity and serves root navigation offline',async()=>{
 const w=worker();await w.event('install');assert.equal((await w.message('STATUS')).ready,true);assert.equal(w.calls.length,2);assert.equal(w.calls[0].options.credentials,'omit');assert.match(w.calls[1].options.integrity,/sha256/);
 const response=await w.request('https://fit.test/?private=query',{mode:'navigate'});assert.equal(await response.text(),'static');assert.equal(w.calls.length,2);assert.deepEqual([...w.data.get('fitfinder-offline-test1').keys()].sort(),['/','/assets/app.js']);
 for(const url of ['https://fit.test/api/private','https://remote.test/fonts.css','https://fit.test/images/source.png','https://fit.test/assets/routine-pdf-x.js','https://fit.test/assets/app.js?private=query'])assert.equal(await w.request(url),undefined);
 assert.equal(await w.request('https://fit.test/assets/app.js',{method:'POST'}),undefined);
});
test('failed offline install removes its partial cache and preserves preceding releases',async()=>{
 const w=worker({fail:'/assets/app.js',old:['fitfinder-offline-old','other-app']});await assert.rejects(()=>w.event('install'));assert.equal(w.data.has('fitfinder-offline-test1'),false);assert.equal(w.data.has('fitfinder-offline-old'),true);assert.equal(w.data.has('other-app'),true);
});
test('offline cache eviction is detected and repair does not claim readiness prematurely',async()=>{
 const w=worker();await w.event('install');w.data.get('fitfinder-offline-test1').delete('/assets/app.js');assert.equal((await w.message('STATUS')).ready,false);assert.equal((await w.message('PREPARE')).ready,true);assert.equal(w.calls.length,3);
});
test('worker updates require explicit message and a single client; cleanup is limited to own releases',async()=>{
 const w=worker({old:['other-app','fitfinder-offline-old1','fitfinder-offline-old2']});await w.event('install');assert.equal(w.activated(),0);await w.event('activate');assert.equal(w.data.has('other-app'),true);assert.equal(w.data.has('fitfinder-offline-old1'),false);assert.equal(w.data.has('fitfinder-offline-old2'),true);
 assert.equal(await w.message('ACTIVATE','https://untrusted.test'),undefined);assert.equal(w.activated(),0);assert.equal((await w.message('ACTIVATE')).activating,true);assert.equal(w.activated(),1);
 const multi=worker({windows:2});assert.equal((await multi.message('ACTIVATE')).error,'other-tabs');assert.equal(multi.activated(),0);
});
test('maintenance guard blocks active, unreadable and unknown drafts, allowing only absent or terminal data',async()=>{
 let value=null;let pending=null;let blocked=false;const exports={};const storageCode=ts.transpileModule(await readFile(new URL('../src/services/storage.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;const storage={};vm.runInNewContext(storageCode,{exports:storage,window:{localStorage:{getItem:key=>{if(blocked)throw Error();return key==='fitfinder.restore.v1'?pending:value;}}}});
 storage.configureWriteAccess(()=>true,()=> 'Prueba de dominio');
 const code=ts.transpileModule(await readFile(new URL('../src/offline/session-guard.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;vm.runInNewContext(code,{exports,require:()=>storage});const guard=exports.blocksOfflineMaintenance;
 assert.equal(guard(),false);pending='{corrupt';assert.equal(guard(),true);pending=null;for(const status of ['prepared','running','paused','interrupted','unknown',['cancelled']]){value=JSON.stringify({version:1,status});assert.equal(guard(),true);}for(const status of ['completed','cancelled']){value=JSON.stringify({version:1,status});assert.equal(guard(),false);}value='{broken';assert.equal(guard(),true);value=null;blocked=true;assert.equal(guard(),true);
});
test('offline build follows static dependencies, excludes PDF and detects changes deterministically',async()=>{
 const root=await mkdtemp(join(tmpdir(),'fitfinder-offline-'));try{
  for(const dir of ['.vite','assets','images/anatomia/responsive','images/brand'])await mkdir(join(root,dir),{recursive:true});
  await cp(new URL('../public/fonts',import.meta.url),join(root,'fonts'),{recursive:true});
  const files={'images/exercise-pending.svg':'pending','images/brand/training-editorial.webp':'brand','index.html':'<html>app</html>','favicon.svg':'svg','app-icon.svg':'svg','app.webmanifest':'{}','assets/assistant.js':'assistant','assets/main.js':'app','assets/shared.js':'shared','assets/offline.js':'offline','assets/series.js':'series','assets/live.js':'live','assets/body.js':'body','assets/progress.js':'progress','assets/pdf.js':'pdf','images/anatomia/responsive/test-v1-160.webp':'image'};
  for(const [name,content]of Object.entries(files))await writeFile(join(root,name),content);
  const manifest={'src/components/routines-view.ts':{file:'assets/series.js'},'index.html':{file:'assets/main.js',imports:['shared'],dynamicImports:['pdf']},shared:{file:'assets/shared.js'},pdf:{file:'assets/pdf.js'},'src/components/live-workout.ts':{file:'assets/live.js'},'src/components/rep-side-control.ts':{file:'assets/series.js'},'src/components/record-reference.ts':{file:'assets/series.js'},'src/components/exercise-detail.ts':{file:'assets/series.js'},'src/components/body-intelligence.ts':{file:'assets/body.js'},'src/components/progress-center.ts':{file:'assets/progress.js'},'src/components/offline-panel.ts':{file:'assets/offline.js'},'src/components/series-record-editor.ts':{file:'assets/series.js'},'src/components/session-diary.ts':{file:'assets/series.js'},'src/components/backup-panel.ts':{file:'assets/series.js'},'src/components/support-diagnostics.ts':{file:'assets/series.js'},'src/components/proposal-undo.ts':{file:'assets/series.js'},'src/components/training-import-review.ts':{file:'assets/series.js'},'src/components/training-delete-review.ts':{file:'assets/series.js'},'src/services/training-export.ts':{file:'assets/series.js'},'src/components/write-access-dialog.ts':{file:'assets/series.js'},'src/components/assistant-panel.ts':{file:'assets/assistant.js'},'src/assistant/hybrid.ts':{file:'assets/series.js'}};
  await writeFile(join(root,'.vite/manifest.json'),JSON.stringify(manifest));const first=await buildOffline(root);assert.ok(first.entries.some(e=>e.url==='/images/brand/training-editorial.webp'));assert.ok(first.entries.some(e=>e.url==='/assets/shared.js'));assert.ok(first.entries.some(e=>e.url==='/assets/assistant.js'));assert.equal(first.entries.filter(e=>e.url.endsWith('.woff2')).length,8);assert.ok(first.entries.some(e=>e.url==='/fonts/manrope-OFL.txt'));assert.ok(!first.entries.some(e=>e.url.includes('pdf')));assert.equal(first.version,(await buildOffline(root)).version);assert.notEqual(first.version,(await buildOffline(root,[{key:'Content-Security-Policy',value:"default-src 'none'"}])).version);await writeFile(join(root,'assets/live.js'),'changed');assert.notEqual(first.version,(await buildOffline(root)).version);
  manifest.shared.file='../private.json';await writeFile(join(root,'.vite/manifest.json'),JSON.stringify(manifest));await assert.rejects(()=>buildOffline(root),/Unsafe offline asset/);
 }finally{await rm(root,{recursive:true,force:true});}
});
test('maintenance guard protects memory-only changes even without a disk draft; resolving them restores existing rules',async()=>{
 let value=null,reads=0,owner=true;const exports={};const storage={canWriteData:()=>owner,hasPendingRestore:()=>false,readStoredValue:()=>{reads++;return {ok:true,value};}};
 const code=ts.transpileModule(await readFile(new URL('../src/offline/session-guard.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;vm.runInNewContext(code,{exports,require:()=>storage});const guard=exports.blocksOfflineMaintenance;
 for(const stored of [null,{version:1,status:'cancelled'},{version:1,status:'completed'}]){value=stored;const before=reads;assert.equal(guard(true),true);assert.equal(reads,before);assert.equal(guard(false),false);}
 value={version:1,status:'running'};assert.equal(guard(false),true);owner=false;value=null;assert.equal(guard(false),true);
});
