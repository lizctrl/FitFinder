import { spawn } from 'node:child_process';
import { execFileSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { createWriteStream } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { verifyBuild } from './check-build-artifacts.mjs';
export function assertNode22(version) { if (!/^22\.\d+\.\d+$/.test(version)) throw Error('Validation requires Node 22; current: ' + version); }
export function assertSameCommit(expected, actual) { if (expected !== actual) throw Error('Commit changed during validation'); }
export function stepsFor(scope) {
  if (!['build','release'].includes(scope)) throw Error('Unknown validation scope');
  const steps = [['review-before','run','review:check'],['dependencies','ls','--all'],['security','run','check:security'],['unit','test'],['build','run','build'],['resources','run','check:resources']];
  if (scope === 'release') steps.push(['e2e','exec','--no','--','playwright','test'],['performance','exec','--no','--','playwright','test','--config=playwright.performance.config.ts']);
  steps.push(['review-after','run','review:check']); return steps;
}
export async function runSteps(steps, execute) { for (const step of steps) await execute(step); }
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
async function sourceSnapshot(gitAvailable = true) {
  let names;
  if(gitAvailable) names = execFileSync('git',['ls-files','--cached','--others','--exclude-standard','-z'],{encoding:'utf8'}).split('\0').filter(Boolean).filter(name => !/^docs\/.*\.(png|jpe?g|pdf)$/.test(name));
  else {
    names = [];
    const {readdir} = await import('node:fs/promises');
    async function walk(path) { for(const entry of await readdir(path,{withFileTypes:true})) { const name=path+'/'+entry.name; if(entry.isSymbolicLink())throw Error('Symlink in source inputs'); if(entry.isDirectory())await walk(name);else names.push(name); } }
    for(const root of ['src','server','api','scripts','public','docs/review-kit']) await walk(root);
    names.push('package.json','package-lock.json','vercel.json','vite.config.mjs','tsconfig.json');
  }
  names.sort();
  return sha(JSON.stringify(await Promise.all(names.map(async name => [name, sha(await readFile(name))]))));
}
async function main() {
  const scope = process.argv.includes('--build') ? 'build' : 'release';
  const output = resolve('validation-results', scope); await mkdir(output,{recursive:true});
  await writeFile(resolve(output,'report.json'),JSON.stringify({format:1,scope,node:process.version,result:'failed',phase:'preflight',startedAt:new Date().toISOString()},null,2)+'\n');
  if (process.argv.slice(2).some(arg => arg !== '--build')) throw Error('Only --build is supported; default is full release validation');
  assertNode22(process.versions.node);
  const npm = process.env.npm_execpath;
  if (!npm) throw Error('Use npm run validate:release or npm run validate:build');
  let commit = null; let gitAvailable = true;
  try { commit = execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8',stdio:['ignore','pipe','ignore']}).trim(); }
  catch { gitAvailable = false; if(scope==='release') throw Error('Full release gate requires a Git checkout and exact commit'); commit = /^[a-f0-9]{40}$/.test(process.env.VERCEL_GIT_COMMIT_SHA??'') ? process.env.VERCEL_GIT_COMMIT_SHA : null; }
  const worktreeDirty = gitAvailable ? !!execFileSync('git',['status','--porcelain'],{encoding:'utf8'}).trim() : null;
  if(scope==='release' && worktreeDirty) throw Error('Full release gate requires a clean candidate; commit changes and retain private data outside the checkout');
  const initialSource = await sourceSnapshot(gitAvailable);
  const report = {format:1,scope,commit,worktreeDirty,commitProvenance:gitAvailable?'git-checkout':'hosting-environment-unverified',node:process.version,npm:execFileSync(process.execPath,[npm,'--version'],{encoding:'utf8'}).trim(),startedAt:new Date().toISOString(),sourceFingerprint:initialSource,lockSha256:sha(await readFile('package-lock.json')),result:'running',steps:[]};
  let artifacts;
  const save = () => writeFile(resolve(output,'report.json'),JSON.stringify(report,null,2)+'\n'); await save();
  async function execute([name,...args]) {
    const step={name,command:['node',relative(process.cwd(),npm),...args],result:'running'}; report.steps.push(step); await save();
    console.log(`\n[${scope}] ${name}: npm ${args.join(' ')}`);
    const log = createWriteStream(resolve(output,name+'.log'));
    const status = await new Promise((resolveStatus,reject) => {
      const child = spawn(process.execPath,[npm,...args],{env:{...process.env,PATH:dirname(process.execPath)+':'+process.env.PATH},stdio:['ignore','pipe','pipe']});
      child.stdout.on('data',data=>{process.stdout.write(data);log.write(data);}); child.stderr.on('data',data=>{process.stderr.write(data);log.write(data);});
      child.on('error',reject); child.on('close',code=>resolveStatus(code));
    }).finally(()=>log.end());
    step.exitCode=status; step.result=status===0?'passed':'failed'; await save();
    if(status!==0)throw Error('Validation failed: '+name);
    if(name==='resources') { console.log('[artifacts] Verifying manifest, offline policy and all build files'); artifacts=await verifyBuild(); await writeFile(resolve(output,'artifacts.json'),JSON.stringify(artifacts,null,2)+'\n'); }
  }
  try {
    await runSteps(stepsFor(scope),execute);
    const final=await verifyBuild(); if(!artifacts || artifacts.fingerprint!==final.fingerprint)throw Error('Build changed during validation');
    if(gitAvailable) assertSameCommit(commit, execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim());
    if(initialSource!==await sourceSnapshot(gitAvailable))throw Error('Tracked sources changed during validation');
    report.artifactFingerprint=final.fingerprint; report.offline=final.offline; report.result='passed';
  } catch(error) { report.result='failed'; report.error=error.message; throw error; }
  finally { report.finishedAt=new Date().toISOString(); await save(); }
  console.log(`\n${scope.toUpperCase()} validation PASSED for ${commit ?? 'unavailable (hosting build scope)'}; ${scope==='build'?'build scope only: E2E and performance approval remain separate':'full technical gate, not human approval or publication'}`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href)main().catch(error=>{console.error(error.message);process.exitCode=1;});
