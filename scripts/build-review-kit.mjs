import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve, relative, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';
import ts from 'typescript';

const root = fileURLToPath(new URL('../', import.meta.url));
const destination = resolve(root, 'docs/review-kit');
export const digest = value => createHash('sha256').update(value).digest('hex');
export const html = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const csv = value => `"${String(value).replace(/^[=+@-]/, "'$&").replaceAll('"', '""')}"`;
export function catalogue(source) {
  const start = source.indexOf('= [');
  if (start < 0) throw new Error('Formato del catálogo no reconocido');
  const exercises = JSON.parse(source.slice(start + 2).trim().replace(/;$/, ''));
  if (!exercises.length || new Set(exercises.map(e => e.id)).size !== exercises.length) throw new Error('Catálogo vacío o IDs duplicados');
  return exercises;
}
export async function inputs(base = root) {
  const files = ['src/data/exercises.ts', 'src/data/catalog-index.ts', 'src/data/illustration-widths.ts', 'src/data/catalog-content.ts', 'src/services/exercise-content.ts', 'scripts/build-catalog-runtime.mjs', 'scripts/build-offline.mjs', 'src/data/exercise-metadata.ts', 'src/types/visual-model.ts', 'src/services/visual-model.ts', 'src/data/muscle-map.ts', 'src/main.ts', 'src/components/training-delete-review.ts', 'src/services/training-export.ts', 'src/components/training-import-review.ts', 'src/components/write-access-panel.ts', 'src/components/write-access-dialog.ts', 'src/offline/session-guard.ts', 'src/components/offline-panel.ts', 'src/services/pending-exit.ts', 'src/components/assistant-panel.ts', 'src/types/exercise.ts', 'src/types/training.ts', 'src/types/routine.ts', 'src/types/superset.ts',
    'src/state/live-workout.ts', 'src/state/training.ts', 'src/state/routines.ts',
    'src/components/live-review-coverage.ts','src/components/live-set-removal.ts','src/components/live-duration-correction.ts','src/components/live-exercise-replacement.ts','src/components/live-cancellation.ts','src/components/live-backup.ts','src/services/live-backup.ts','src/services/recovery-originals.ts','src/components/backup-panel.ts','src/components/support-diagnostics.ts','src/services/support-diagnostics.ts','src/components/backup-conflicts.ts','src/components/pending-data-saves.ts', 'src/components/exercise-detail.ts', 'docs/EXERCISE-CONTENT-REVIEW-MR3.12.md', 'src/components/live-workout.ts', 'src/components/training-hub.ts', 'src/assistant/hybrid.ts', 'src/components/proposal-undo.ts', 'docs/DURATION-PER-SET.md',
    'docs/REPETITIONS-BY-SIDE.md', 'docs/LOAD-MODE-ANALYTICS.md',
    'scripts/build-review-kit.mjs', 'docs/review-kit/README.md', 'docs/BETA-LAUNCH-PLAN.md'];
  const exercises = catalogue(await readFile(resolve(base, files[0]), 'utf8'));
  for (let i=0;i<exercises.length;i+=10) files.push(`src/data/catalog-content/batch-${String(i/10+1).padStart(2,'0')}.ts`);
  for (const e of exercises) {
    if(e.image==='/images/exercise-pending.svg'&&!e.illustration){files.push('public/images/exercise-pending.svg');continue;}
    if (!/^\/images\/anatomia\/[a-z0-9-]+\.png$/.test(e.image)) throw new Error('Imagen fuera de la lista pública permitida');
    files.push(`public${e.image}`);
    files.push(`public/images/anatomia/responsive/${e.image.split('/').at(-1).replace('.png','-480.webp')}`);
  }
  for(const name of ['sentadilla-masculina-v1','plancha-masculina-v1'])files.push(`public/images/anatomia/${name}.png`,`public/images/anatomia/responsive/${name}-480.webp`);
  const sources = {};
  for (const file of files.sort()) sources[file] = digest(await readFile(resolve(base, file)));
  return { exercises, sources, fingerprint: digest(JSON.stringify(sources)) };
}
export function stale(expected, current) {
  return expected.fingerprint !== current.fingerprint || JSON.stringify(expected.sources) !== JSON.stringify(current.sources);
}
export async function build(base = root, out = destination) {
  const data = await inputs(base);
  const cache=new Map();
  function load(file){if(cache.has(file))return cache.get(file);const exports={};cache.set(file,exports);vm.runInNewContext(ts.transpileModule(readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports,require:p=>load(resolve(dirname(file),p+'.ts'))});return exports;}
  const exports=load(resolve(base,'src/types/training.ts'));
  const {metadataFor}=load(resolve(base,'src/data/exercise-metadata.ts'));
  let cards = '';
  for (const e of data.exercises) {
    const path = `public/images/anatomia/responsive/${e.image.split('/').at(-1).replace('.png','-480.webp')}`;
    const image = e.illustration?(await readFile(resolve(base,path))).toString('base64'):null;
    const refs=metadataFor(e.id)?.professionalSources??[];for(const url of refs)if(!/^https:\/\/www\.strengthlog\.com\/[a-z-]+\/$/.test(url))throw Error('Unrecognized source');
    const sourceLinks=refs.map(url=>`<p>Fuente consultada: <a href="${html(url)}" rel="noreferrer noopener">${html(url)}</a>. Revisión profesional pendiente; nivel editorial.</p>`).join('');
    const maleName=e.id==='ex-01'?'sentadilla-masculina-v1':e.id==='ex-18'?'plancha-masculina-v1':null;
    const maleImage=maleName?(await readFile(resolve(base,`public/images/anatomia/responsive/${maleName}-480.webp`))).toString('base64'):null;
    const measurement = exports.isTimedExercise(e.id) ? 'Segundos por serie. Registros anteriores en repeticiones se conservan; no se convierten al leer. Plancha lateral: lado en nota, sin duplicar segundos.' : exports.isUnilateralExercise(e.id) ? 'Repeticiones: sin lado, por cada lado, izquierdo o derecho. Por cada lado suma el doble de repeticiones, conserva kg y cuenta una serie. Revisar qué constituye una repetición de esta variante.' : 'Repeticiones sin modalidad lateral. Revisar la unidad y la variante representada.';
    cards += `<article id="${html(e.id)}"><div><p class="eyebrow">${html(e.id)} · Pendiente de revisión</p><h2>${html(e.name)}</h2><p>${html(e.description)}</p><dl><dt>Grupo y músculos declarados</dt><dd>${html(e.muscleGroup)} · ${html(e.primaryMuscles.join(', '))}</dd><dt>Dificultad declarada</dt><dd>${html(e.difficulty)}</dd><dt>Material declarado</dt><dd>${html([e.equipment,...e.additionalEquipment??[]].map(x=>x==='Barra'?'Barra de pesas':x).join(' + '))}</dd><dt>Medición implementada</dt><dd>${html(measurement)}</dd></dl>${sourceLinks}<h3>Instrucciones actuales</h3><ol>${e.instructions.map(x=>`<li>${html(x)}</li>`).join('')}</ol><p class="note">Evaluar técnica, material, músculos, dificultad, ilustración, conteo y prescripción por separado. Esta ficha reproduce el producto; no acredita su corrección ni prescribe una rutina.</p></div><figure>${image?`<img width="480" height="320" src="data:image/webp;base64,${image}" alt="${html(e.illustration?.alt??e.name)}">`: '<p>Ilustraciones masculina y femenina pendientes. No hay demostración visual de esta variante.</p>'}<figcaption>${image?'Ilustración actual generada con IA':'Recurso ausente'} · sin aprobación profesional. Revisar posiciones, anatomía y correspondencia con la variante. ${html(e.illustration?.note??'')}</figcaption>${maleImage?`<img width="480" height="320" src="data:image/webp;base64,${maleImage}" alt="Piloto masculino del mismo ejercicio, pendiente de revisión"><figcaption>Variante masculina piloto IA: revisar anatomía, técnica y correspondencia con este ejercicio. Sin aprobación.</figcaption>`:'<p>Variante masculina pendiente.</p>'}</figure></article>`;
  }
  const page = `<!doctype html><html lang="es"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data:; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'"><title>FitFinder · Revisión del contenido</title><style>*{box-sizing:border-box}body{margin:0;background:#10140e;color:#f3f6ef;font:17px/1.6 system-ui,sans-serif}a{color:#c4f887}a:focus-visible{outline:3px solid #c4f887;outline-offset:5px}header,main,footer{max-width:1120px;margin:auto;padding:32px 24px}h1{font-size:clamp(2rem,6vw,3.5rem);line-height:1.15}h2{font-size:1.8rem;margin:0}h3{font-size:1rem}nav ul{display:flex;flex-wrap:wrap;gap:12px 24px;padding-left:20px}article{background:#1a2016;border:1px solid #58614f;border-radius:20px;padding:28px;margin:24px 0;display:grid;grid-template-columns:3fr 2fr;gap:24px;scroll-margin-top:16px}.eyebrow{color:#c4f887;font-size:.85rem;letter-spacing:.05em}dt{font-weight:700}dd{margin:0 0 12px;color:#d7dfcf}figure{margin:0}img{width:100%;height:auto;background:white;border-radius:12px}figcaption,.note{font-size:.9rem;color:#cbd5c1}.notice{border-left:4px solid #c4f887;padding-left:18px}.hash{overflow-wrap:anywhere;font:13px/1.6 monospace}li{margin-bottom:8px}@media(max-width:650px){article{grid-template-columns:1fr;padding:20px}header,main,footer{padding:24px 16px}}@media print{body{background:white;color:black;font-size:11pt}article{break-before:page;background:white;color:black;box-shadow:none;border:0;padding:0}dd,figcaption,.note,.eyebrow,a{color:black}nav{display:none}header,main,footer{padding:0}a{text-decoration:none}}</style><a href="#contenido">Saltar al contenido</a><header><p class="eyebrow">FITFINDER / MR3.10 / VALIDACIÓN PENDIENTE</p><h1>Revisar antes de recomendar.</h1><p class="notice">${data.exercises.length} fichas reales, ninguna aprobación registrada. Paquete local para revisión profesional; no es una biblioteca certificada ni una sesión recomendada.</p><p>Completar la matriz CSV con identidad profesional verificable, fecha, evidencia y correcciones. Las decisiones humanas se documentan aparte; este archivo no las guarda. Consulta README.md y observacion.csv para el circuito de primera sesión.</p><p class="hash">Huella de fuentes SHA-256: ${data.fingerprint}</p><nav aria-label="Ejercicios"><ul>${data.exercises.map(e=>`<li><a href="#${html(e.id)}">${html(e.name)}</a></li>`).join('')}</ul></nav></header><main id="contenido">${cards}</main><footer>Sin datos personales, conexiones externas ni almacenamiento del navegador. Formato imprimible. La huella detecta cambios de fuentes; no equivale a aprobación humana.</footer></html>`;
  const header = ['exercise_id','ejercicio','area','estado','revisor','credencial_verificable','fecha','evidencia','correccion','verificacion_posterior'];
  const rows = data.exercises.flatMap(e => ['tecnica','material','musculos','dificultad','ilustracion','conteo','prescripcion'].map(area => [e.id,e.name,area,'pendiente','','','','','','']));
  const outputs = {'index.html':page, 'revision.csv':[header,...rows].map(row=>row.map(csv).join(',')).join('\r\n')+'\r\n',
    'observacion.csv':['participante_seudonimo,consentimiento,fecha,zona_horaria,version,escenario,resultado,ayuda_moderador,duracion_segundos,incidencia,comprension_datos,notas_minimas\r\n'].join('')};
  await mkdir(out,{recursive:true});
  for(const [name,content] of Object.entries(outputs)) await writeFile(resolve(out,name),content);
  await writeFile(resolve(out,'manifest.json'),JSON.stringify({format:1,status:'pending-human-review',...{sources:data.sources,fingerprint:data.fingerprint},exerciseIds:data.exercises.map(e=>e.id),artifacts:Object.fromEntries(Object.entries(outputs).map(([name,value])=>[name,digest(value)]))},null,2)+'\n');
  return data;
}
export async function check(base = root, out = destination) {
  const expected = JSON.parse(await readFile(resolve(out,'manifest.json'),'utf8'));
  if (expected.format !== 1 || expected.status !== 'pending-human-review' ||
    JSON.stringify(Object.keys(expected.artifacts ?? {}).sort()) !== JSON.stringify(['index.html','observacion.csv','revision.csv'])) throw new Error('Manifiesto incompleto o formato inesperado');
  const current = await inputs(base);
  if (JSON.stringify(expected.exerciseIds) !== JSON.stringify(current.exercises.map(e=>e.id))) throw new Error('Cobertura del catálogo alterada');
  if (stale(expected,current)) throw new Error('Fuentes cambiadas: regenerar y volver a revisar el contenido afectado');
  for(const [name,hash] of Object.entries(expected.artifacts)) {
    if(!['index.html','revision.csv','observacion.csv'].includes(name)) throw new Error('Artefacto inesperado');
    if(digest(await readFile(resolve(out,name)))!==hash) throw new Error(`Plantilla alterada: ${name}. Guardar resultados humanos en una copia separada.`);
  }
  return expected;
}
if(process.argv[1] && resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
  if(process.argv.includes('--check')) { await check(); console.log('Paquete vigente e íntegro; validación humana pendiente.'); }
  else { const data=await build(); console.log(`${data.exercises.length} fichas preparadas en ${relative(root,destination)}; revisión humana pendiente.`); }
}
