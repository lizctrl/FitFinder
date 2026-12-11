import type { LiveWorkoutStore } from '../state/live-workout';
import type { LiveSet } from '../types/live-workout';

const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '') => { const el=document.createElement(tag);el.textContent=text;return el; };
/** Measurement stays a draft until explicitly applied; completion is a separate action. */
export function createLiveSetTimer(store: LiveWorkoutStore, exerciseId: string, set: LiveSet, perform: (action: () => boolean, message: string) => void): HTMLElement {
  const panel=node('section');panel.className='live-set-clock';panel.setAttribute('aria-label','Cronómetro de esta serie');
  const data=store.data!;const active=data.setTimer?.setId===set.id;
  const button=(text:string,action:()=>boolean,message:string)=>{const b=node('button',text);b.type='button';b.className='secondary-button';b.addEventListener('click',()=>perform(action,message));return b;};
  if(!active){const start=button('Iniciar cronómetro',()=>store.startSetTimer(exerciseId,set.id),'Cronómetro iniciado. La duración realizada todavía no cambió.');start.disabled=data.status!=='running'||!!data.setTimer||set.completed;panel.append(start);return panel;}
  const label=node('p',data.setTimer!.runningSince===null?'CRONÓMETRO PAUSADO · SIN APLICAR':'CRONÓMETRO EN CURSO · SIN APLICAR');
  const counter=node('span');counter.dataset.setClock='';counter.setAttribute('role','timer');counter.setAttribute('aria-live','off');counter.setAttribute('aria-label','Tiempo medido en esta serie');counter.tabIndex=-1;
  const actions=node('div');actions.className='live-actions';
  const toggle=data.setTimer!.runningSince===null?button('Continuar cronómetro',()=>store.resumeSetTimer(),'Cronómetro de serie reanudado.'):button('Pausar cronómetro',()=>store.pauseSetTimer(),'Cronómetro de serie pausado.');toggle.disabled=data.status!=='running';
  if(data.status!=='running')panel.append(node('p','Reanuda el entrenamiento para continuar el cronómetro. Puedes aplicar o descartar el tiempo pausado.'));
  const apply=button('Usar tiempo medido',()=>store.applySetTimer(),'Tiempo medido aplicado a esta serie. Revisa el valor y pulsa Completar serie si la realizaste.');apply.className='primary-button';actions.append(toggle,apply);
  const tools=node('details');const summary=node('summary','Reiniciar o descartar el cronómetro');tools.append(summary,node('p','Estas acciones eliminan el tiempo medido sin aplicar. La duración de la serie y tu historial no cambian.'),button('Confirmar reinicio a cero',()=>store.resetSetTimer(),'Cronómetro reiniciado y pausado. La duración de la serie se conserva.'),button('Descartar tiempo medido',()=>store.discardSetTimer(),'Cronómetro descartado. La duración manual de la serie se conserva.'));
  panel.append(label,counter,node('p',data.status==='interrupted'?'Tiempo recuperado: puede incluir el intervalo hasta reabrir. Revísalo antes de aplicar.':'Segundos enteros · máximo 60 min. Aplica o descarta el tiempo antes de completar la serie.'),actions,tools);return panel;
}
