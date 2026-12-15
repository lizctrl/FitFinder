import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { catalogue } from '../scripts/build-review-kit.mjs';

test('la revisión editorial conserva identidad, agrupación y material de los ejercicios anteriores',async()=>{
 const exercises=catalogue(await readFile(new URL('../src/data/exercises.ts',import.meta.url),'utf8'));
 const before=JSON.parse(await readFile(new URL('./fixtures/catalogue-identity.json',import.meta.url),'utf8'));
 assert.deepEqual(exercises.slice(0,before.length).map(e=>Object.fromEntries(['id','name','muscleGroup','difficulty','equipment','additionalEquipment','primaryMuscles','image'].filter(k=>k in e).map(k=>[k,e[k]]))),before);
});
