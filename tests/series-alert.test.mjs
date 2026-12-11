import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
function setup(mode='working'){
 const calls={resume:0,beep:0,vibrate:0};class Audio{state=mode==='suspended'||mode==='rejected'?'suspended':'running';currentTime=0;destination={};constructor(){if(mode==='missing')throw Error('unavailable');}resume(){calls.resume++;return mode==='rejected'?Promise.reject(Error('blocked')):Promise.resolve();}createGain(){return {gain:{value:0},connect(){}};}createOscillator(){return {frequency:{value:0},connect(){},start(){calls.beep++;},stop(){}};}}
 const exports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(new URL('../src/components/series-alert.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,AudioContext:Audio,navigator:{vibrate(){calls.vibrate++;if(mode==='missing')throw Error('unsupported');}}});return {alert:exports.createSeriesAlert(),calls};
}
test('sonido/vibración son opcionales por visita; activar/desactivar no emite un sonido de prueba',()=>{const e=setup();e.alert.signal();assert.equal(e.calls.beep,0);assert.equal(e.alert.toggle(),true);assert.equal(e.calls.resume,1);assert.equal(e.calls.beep,0);e.alert.signal();assert.equal(e.calls.beep,1);assert.equal(e.calls.vibrate,1);e.alert.toggle();e.alert.signal();assert.equal(e.calls.beep,1);});
test('audio bloqueado, no disponible o resume rechazado no rompe el aviso visual del llamador',async()=>{for(const mode of ['suspended','missing','rejected']){const e=setup(mode);assert.doesNotThrow(()=>e.alert.toggle());assert.doesNotThrow(()=>e.alert.signal());await Promise.resolve();assert.equal(e.calls.beep,0);}});
