import type { LiveWorkoutStore } from '../state/live-workout';
import type { LiveSet } from '../types/live-workout';

const node = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '') => { const el=document.createElement(tag);el.textContent=text;return el; };
/** Measurement stays a draft until explicitly applied; completion is a separate action. */
export function createLiveSetTimer(store: LiveWorkoutStore, exerciseId: string, set: LiveSet, perform: (action: () => boolean, message: string) => void): HTMLElement {
  const panel=node('section');panel.className='live-set-clock';panel.setAttribute('aria-label','Cronómetro de esta serie');
  const data=store.data!;const active=data.setTimer?.setId===set.id;
  const button=(text:string,action:()=>boolean,message:string)=>{const b=node('button',text);b.type='button';b.className='secondary-button';b.addEventListener('click',()=>perform(action,message));return b;};
  if(!active){const start=button('Iniciar cronómetro',()=>store.startSetTimer(exerciseId,set.id),'Cronómetro iniciado. La duración realizada todavía no cambió.');start.disabled=data.status!=='running'||!!data.setTimer||set.completed;panel.append(start);
    const setup=node('details');setup.dataset.countdownConfig='';setup.append(node('summary','Cuenta atrás con aviso'));
    const label=node('label','Objetivo de cuenta atrás (segundos)');const input=node('input');input.type='number';input.min='1';input.max='3600';input.step='1';input.required=true;input.inputMode='numeric';input.value=String(set.durationSeconds??30);label.append(input);
    const status=node('p');status.setAttribute('role','status');input.addEventListener('input',()=>{input.removeAttribute('aria-invalid');status.textContent='';});const countdown=node('button','Iniciar cuenta atrás');countdown.type='button';countdown.className='secondary-button';countdown.disabled=start.disabled;
    countdown.addEventListener('click',()=>{if(!input.checkValidity()){status.textContent='Elige un objetivo entero entre 1 y 3600 segundos.';input.setAttribute('aria-invalid','true');input.focus();input.reportValidity();return;}perform(()=>store.startSetTimer(exerciseId,set.id,Number(input.value)),'Cuenta atrás iniciada. La duración realizada todavía no cambió.');});
    setup.append(label,node('p','Aviso visual al llegar a cero. El sonido se activa en Aviso de fin de serie. El objetivo no modifica tu duración realizada.'),countdown,status);panel.append(setup);return panel;}
  const countdown=data.setTimer!.targetSeconds!==undefined;const ended=countdown&&store.setRemainingMs()===0;
  const label=node('p',countdown?(ended?'CUENTA ATRÁS TERMINADA · SIN APLICAR':data.setTimer!.runningSince===null?'CUENTA ATRÁS PAUSADA · SIN APLICAR':'CUENTA ATRÁS EN CURSO · SIN APLICAR'):data.setTimer!.runningSince===null?'CRONÓMETRO PAUSADO · SIN APLICAR':'CRONÓMETRO EN CURSO · SIN APLICAR');
  if(countdown){label.dataset.countdownState='';panel.dataset.countdownPanel='';panel.classList.toggle('is-countdown-ended',ended);}
  const endNote=node('p','Cuenta atrás terminada. Revisa la duración realizada: la serie sigue sin completar ni guardar.');endNote.dataset.countdownEnd='';endNote.hidden=!ended;
  const counter=node('span');counter.dataset.setClock='';counter.setAttribute('role','timer');counter.setAttribute('aria-live','off');counter.setAttribute('aria-label',countdown?'Tiempo restante de esta serie':'Tiempo medido en esta serie');counter.tabIndex=-1;
  const actions=node('div');actions.className='live-actions';
  const toggle=data.setTimer!.runningSince===null?button(countdown?'Continuar cuenta atrás':'Continuar cronómetro',()=>store.resumeSetTimer(),'Cronómetro de serie reanudado.'):button(countdown?'Pausar cuenta atrás':'Pausar cronómetro',()=>store.pauseSetTimer(),'Cronómetro de serie pausado.');toggle.disabled=data.status!=='running'||ended;if(countdown){toggle.dataset.countdownToggle='';if(ended)toggle.textContent='Cuenta atrás finalizada';}
  if(data.status!=='running')panel.append(node('p','Reanuda el entrenamiento para continuar el cronómetro. Puedes aplicar o descartar el tiempo pausado.'));
  const apply=button('Usar tiempo medido',()=>store.applySetTimer(),'Tiempo medido aplicado a esta serie. Revisa el valor y pulsa Completar serie si la realizaste.');apply.className='primary-button';actions.append(toggle,apply);
  const tools=node('details');const summary=node('summary','Reiniciar o descartar el cronómetro');tools.append(summary,node('p','Estas acciones eliminan el tiempo medido sin aplicar. La duración de la serie y tu historial no cambian.'),button('Confirmar reinicio a cero',()=>store.resetSetTimer(),'Cronómetro reiniciado y pausado. La duración de la serie se conserva.'),button('Descartar tiempo medido',()=>store.discardSetTimer(),'Cronómetro descartado. La duración manual de la serie se conserva.'));
  panel.append(label,counter,...(countdown?[node('p',`Objetivo: ${data.setTimer!.targetSeconds} s · Transcurrido:`),Object.assign(node('span'),{className:'countdown-elapsed'}),endNote]:[]),node('p',data.status==='interrupted'?'Tiempo recuperado: puede incluir el intervalo hasta reabrir. Revísalo antes de aplicar.':'Segundos enteros · máximo 60 min. Aplica o descarta el tiempo antes de completar la serie.'),actions,tools);return panel;
}
