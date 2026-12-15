import type { ExerciseSummary } from '../types/exercise';
import type { LiveWorkout } from '../types/live-workout';
const node=<K extends keyof HTMLElementTagNameMap>(tag:K,text='')=>{const element=document.createElement(tag);element.textContent=text;return element;};
/** Read-only projection: pending sets are never marked performed or added to history. */
export function createLiveReviewCoverage(workout:LiveWorkout,catalogue:readonly ExerciseSummary[],onReview?:(exerciseId:string,setId:string)=>void):HTMLElement {
 const section=node('section');section.className='live-review-coverage';section.setAttribute('aria-labelledby','live-coverage-title');
 const finished=workout.status==='completed';const total=workout.exercises.reduce((n,ex)=>n+ex.sets.length,0);const done=workout.exercises.reduce((n,ex)=>n+ex.sets.filter(set=>set.completed).length,0);const pending=total-done;
 const title=node('h3',finished?'Qué quedó en tu historial':'Qué pasará al guardar');title.id='live-coverage-title';
 const intro=node('p',`${finished?'Series guardadas':'Series que se guardarán'}: ${done} de ${total}.`);intro.className='live-review-count';intro.id='live-coverage-count';
 const note=node('p',pending?`${pending} ${pending===1?'serie pendiente':'series pendientes'} ${finished?(pending===1?'no se incluyó':'no se incluyeron'):(pending===1?'no se incluirá':'no se incluirán')} en el historial. No las completamos automáticamente.`:'No hay series pendientes.');
 note.id='live-coverage-note';
 const list=node('ul');
 for(const exercise of workout.exercises){const name=catalogue.find(item=>item.id===exercise.exerciseId)?.name??'Ejercicio';const completed=exercise.sets.filter(set=>set.completed).length;const missing=exercise.sets.length-completed;const item=node('li');
  item.append(node('strong',name),node('p',`${completed} de ${exercise.sets.length} series marcadas como completadas`),node('p',missing?(completed===0?`Este ejercicio ${finished?'quedó':'quedará'} fuera del historial.`:`${missing} ${missing===1?'serie pendiente':'series pendientes'} ${finished?'fuera del historial':'sin incluir'}.`):'Se incluyen todas sus series.'));
  if(onReview&&!finished){const first=exercise.sets.find(set=>!set.completed)??exercise.sets[0];const button=node('button',missing?`Revisar pendientes de ${name}`:`Revisar ${name}`);button.type='button';button.className='secondary-button';button.addEventListener('click',()=>onReview(exercise.exerciseId,first.id));item.append(button);}
  list.append(item);
 }
 section.append(title,intro,note);if(!finished)section.append(node('p',workout.status==='running'?'El reloj de entrenamiento sigue en marcha mientras revisas. Puedes pausarlo con Pausar entrenamiento.':'El reloj de entrenamiento está pausado.'));section.append(list);return section;
}
