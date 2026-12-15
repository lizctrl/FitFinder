import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const cache=new Map();
function load(url){if(cache.has(url.href))return cache.get(url.href);const exports={};cache.set(url.href,exports);vm.runInNewContext(ts.transpileModule(fs.readFileSync(url,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports,require:path=>load(new URL(path+'.ts',url))});return exports;}
const {exercises:allExercises}=load(new URL('../src/data/exercises.ts',import.meta.url));
const exercises=allExercises.slice(0,20);
const {equipmentOptions,equipmentLabel,requiredEquipment,hasEquipment,equipmentSummary}=load(new URL('../src/types/exercise.ts',import.meta.url));
const {filterExercises}=load(new URL('../src/filter-exercises.ts',import.meta.url));
const {semanticSearch,createWorkout,findAlternatives}=load(new URL('../src/assistant/workout-agents.ts',import.meta.url));
const {findExercises}=load(new URL('../src/assistant/orchestrator.ts',import.meta.url));
const byId=id=>exercises.find(ex=>ex.id===id);
const profile=equipment=>({goal:'Constancia',level:'Avanzado',days:['Lunes'],minutes:120,equipment,focus:'',precaution:false});
test('material del catálogo es válido y sin duplicados; variante con banco no lo omite',()=>{for(const ex of exercises){const items=requiredEquipment(ex);assert.equal(items.length,new Set(items).size);assert.ok(items.every(item=>equipmentOptions.includes(item)));}for(const id of ['ex-06','ex-09','ex-10','ex-11'])assert.ok(requiredEquipment(byId(id)).includes('Banco'));assert.ok(requiredEquipment(byId('ex-09')).includes('Soportes de seguridad'));assert.equal(equipmentLabel('Barra'),'Barra de pesas');});
test('barra de pesas no implica barra fija, banco o soportes',()=>{assert.equal(hasEquipment(byId('ex-12'),['Barra']),false);assert.equal(hasEquipment(byId('ex-12'),['Barra fija']),true);assert.equal(hasEquipment(byId('ex-06'),['Barra']),false);assert.equal(hasEquipment(byId('ex-06'),['Barra','Banco']),true);assert.equal(hasEquipment(byId('ex-09'),['Barra','Banco']),false);assert.equal(hasEquipment(byId('ex-09'),['Barra','Banco','Soportes de seguridad']),true);assert.equal(hasEquipment(byId('ex-11'),['Mancuernas']),false);});
test('búsqueda, alternativas y propuestas comprueban todo el material sin modificar perfiles',()=>{const p=profile(['Mancuernas']);const original=JSON.stringify(p);assert.ok(!semanticSearch('espalda',exercises,p).some(ex=>ex.id==='ex-11'));assert.ok(!findAlternatives('ex-02',exercises,p).some(ex=>ex.id==='ex-11'));const proposal=createWorkout('cuerpo completo',exercises,p);assert.ok(proposal.items.length);assert.ok(proposal.items.every(item=>hasEquipment(byId(item.exerciseId),p.equipment)));assert.equal(JSON.stringify(p),original);const complete=profile([...equipmentOptions]);assert.ok(semanticSearch('',exercises,complete).some(ex=>ex.id==='ex-12'));assert.equal(semanticSearch('',exercises,complete).length,20);});
test('filtro descubre material secundario y Finder distingue la expresión más específica',()=>{const base={query:'',muscleGroup:'',difficulty:'',equipment:'Banco'};assert.equal(filterExercises(exercises,base).length,4);assert.deepEqual(Array.from(filterExercises(exercises,{...base,equipment:'Barra fija'}),ex=>ex.id),['ex-12']);assert.ok(!filterExercises(exercises,{...base,equipment:'Barra'}).some(ex=>ex.id==='ex-12'));const result=findExercises({query:'barra fija',muscle:'',equipment:'',difficulty:''},exercises);assert.deepEqual(Array.from(result.matches,m=>m.exerciseId),['ex-12']);assert.match(equipmentSummary(byId('ex-09')),/Barra de pesas \+ Banco \+ Soportes/);});
