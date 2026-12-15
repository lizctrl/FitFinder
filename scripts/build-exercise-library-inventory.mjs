import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve,dirname} from 'node:path';
import vm from 'node:vm';
import ts from 'typescript';
const root=resolve(import.meta.dirname,'..');
const sha=content=>createHash('sha256').update(content).digest('hex');
async function source(path){return readFile(resolve(root,path),'utf8');}
async function module(path){const exports={};vm.runInNewContext(ts.transpileModule(await source(path),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports});return exports;}
async function asset(url){if(!/^\/images\/anatomia\/[a-z0-9/.-]+$/.test(url)||url.includes('..'))throw Error('Unsafe asset URL');const bytes=await readFile(resolve(root,'public'+url));return {url,bytes:bytes.length,sha256:sha(bytes)};}
const catalogueSource=await source('src/data/exercises.ts');
// Read the existing JSON literal, without executing arbitrary catalogue code.
const catalogue=JSON.parse(catalogueSource.slice(catalogueSource.indexOf('= [')+2).trim().replace(/;$/,''));
if(catalogue.length!==30)throw Error('Inventory scope changed: explicitly review catalogue count');
if(new Set(catalogue.map(x=>x.id)).size!==catalogue.length)throw Error('Duplicate exercise IDs');
const {exerciseMetadata}=await module('src/data/exercise-metadata.ts');
const {getBodyArtwork}=await module('src/data/muscle-map.ts');
const male={'ex-01':'/images/anatomia/sentadilla-masculina-v1.png','ex-18':'/images/anatomia/plancha-masculina-v1.png'};
const resolverSource=await source('src/services/visual-model.ts');
for(const [id,url] of Object.entries(male)){const original=catalogue.find(x=>x.id===id)?.image;if(!original||!resolverSource.includes(`'${original}':'${url}'`))throw Error('Visual resolver does not match inventory: '+id);}
const counts=values=>Object.fromEntries([...new Set(values)].sort().map(value=>[value,values.filter(x=>x===value).length]));
const resourcePolicy={origin:'original-ai-generated',generator:'OpenAI image generation',thirdPartyAssets:false,licenseStatus:'original-project-resource; no third-party license imported; no exclusivity or anatomical certification asserted',reviewStatus:'pending',professionallyValidated:false};
async function illustration(exerciseId,model,url){return {exerciseId,model,version:1,...resourcePolicy,original:await asset(url),responsive:await Promise.all((catalogue.find(e=>e.id===exerciseId)?.illustration?.responsiveWidths??[160,480,960,1536]).map(width=>asset(url.replace('/anatomia/','/anatomia/responsive/').replace('.png',`-${width}.webp`))))};}
const exercises=[];
for(const exercise of catalogue){if(!exerciseMetadata[exercise.id])throw Error('Missing metadata: '+exercise.id);exercises.push({id:exercise.id,name:exercise.name,group:exercise.muscleGroup,equipment:[exercise.equipment,...(exercise.additionalEquipment??[])],metadata:exerciseMetadata[exercise.id],illustrations:[...(exercise.illustration?[await illustration(exercise.id,'female',exercise.image)]:[]),...(male[exercise.id]?[await illustration(exercise.id,'male',male[exercise.id])]:[])],pendingVisualModels:male[exercise.id]?[]:exercise.illustration?['male']:['female','male']});}
const anatomySource=await source('src/data/muscle-map.ts');
const anatomyModels=['neutral','male','female'].map(model=>({model,origin:'original-repository-svg-paths',source:'src/data/muscle-map.ts',sourceSha256:sha(anatomySource),geometrySha256:sha(JSON.stringify(getBodyArtwork(model))),thirdPartyAssets:false,licenseStatus:'original-project-vector; no external asset license imported',reviewStatus:'pending',professionallyValidated:false,scope:'schematic functional groups; not clinical atlas'}));
const inventory={format:1,updatedAt:'2026-12-15',scope:'First expansion batch:30 exercises,32 illustration sets,10 source-checked entries; professional review pending',sourceHashes:{catalogue:sha(catalogueSource),metadata:sha(await source('src/data/exercise-metadata.ts')),visualResolver:sha(resolverSource)},missingMediaPlaceholder:{url:'/images/exercise-pending.svg',bytes:(await readFile(resolve(root,'public/images/exercise-pending.svg'))).length,sha256:sha(await readFile(resolve(root,'public/images/exercise-pending.svg'))),origin:'original-repository-svg',purpose:'Text-only placeholder, not a movement demonstration'},summary:{exerciseCount:catalogue.length,sourceVerifiedExercises:exercises.filter(x=>x.metadata.sourceStatus==='verified-source').length,groups:counts(catalogue.map(x=>x.muscleGroup)),primaryEquipment:counts(catalogue.map(x=>x.equipment)),requiredEquipment:counts(catalogue.flatMap(x=>[x.equipment,...(x.additionalEquipment??[])])),femaleIllustrations:catalogue.filter(e=>e.illustration).length,maleIllustrations:2,maleVariantsPending:28,femaleVariantsPending:catalogue.filter(e=>!e.illustration).length,professionalApprovals:0},anatomyModels,exercises,professionalObservationTemplate:{exerciseId:'',visualModel:'',reviewer:'',credentials:'',reviewDate:'',areas:{anatomy:'pending',technique:'pending',equipment:'pending',difficulty:'pending',illustrations:'pending',counting:'pending',instructionsAndPrescription:'pending'},observations:'',decision:'pending'}};
const output=resolve(root,'docs/exercise-library/inventory.json'),expected=JSON.stringify(inventory,null,2)+'\n';
if(process.argv.includes('--check')){if(await readFile(output,'utf8')!==expected)throw Error('Exercise library inventory is stale');console.log('Exercise library inventory current; professional review pending.');}else{await mkdir(dirname(output),{recursive:true});await writeFile(output,expected);console.log('Inventoried 30 exercises, 32 original illustration sets and 3 schematic models; no professional approvals.');}
