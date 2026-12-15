import type { VisualModel } from '../types/visual-model';
import { isVisualModel } from '../types/visual-model';
let read = (): VisualModel => 'neutral';
let save = (_value: VisualModel): boolean => false;
export const VISUAL_MODEL_EVENT = 'fitfinder:visual-model';
export function configureVisualModel(get: () => VisualModel, set: (value: VisualModel) => boolean): void { read=get;save=set; }
export const visualModel = (): VisualModel => read();
export function selectVisualModel(value: unknown): boolean {
  if(!isVisualModel(value))return false;
  const ok=save(value);
  // Even a quota failure may retain the accepted choice in memory, as other training edits do.
  window.dispatchEvent(new Event(VISUAL_MODEL_EVENT));return ok;
}
const pilot: Record<string,string> = {
 '/images/anatomia/sentadilla-v1.png':'/images/anatomia/sentadilla-masculina-v1.png',
 '/images/anatomia/plancha-v1.png':'/images/anatomia/plancha-masculina-v1.png',
};
export function visualIllustration(source: string): {source:string; note:string; male:boolean} {
  if(source==='/images/exercise-pending.svg')return {source,note:'Ilustración pendiente · ambos modelos',male:false};
  const male=visualModel()==='male' && !!pilot[source];
  return {source:male?pilot[source]:source,male,note:male?'Modelo masculino · piloto IA sin revisión profesional':visualModel()==='male'?'Variante masculina pendiente · ilustración femenina del mismo ejercicio':'Ilustración femenina · IA sin revisión profesional'};
}
