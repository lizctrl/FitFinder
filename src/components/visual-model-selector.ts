import { visualModel, selectVisualModel, VISUAL_MODEL_EVENT } from '../services/visual-model';
/** Shared choice, separate from sex/gender, profile and training prescriptions. */
export function createVisualModelSelector(context: string): HTMLElement {
 const field=document.createElement('div');field.className='visual-model-control';
 const label=document.createElement('label');label.textContent='Modelo visual';
 const select=document.createElement('select');select.className='visual-model-select';select.setAttribute('aria-label',`Modelo visual · ${context}`);
 for(const [value,text]of [['neutral','Sin preferencia'],['male','Modelo masculino'],['female','Modelo femenino']])select.add(new Option(text,value));
 label.append(select);const note=document.createElement('p');note.textContent='Solo cambia los dibujos. Todos los ejercicios siguen disponibles. Piloto masculino: Sentadilla y Plancha. Cada ficha indica su modelo o sus ilustraciones pendientes.';
 const status=document.createElement('p');status.setAttribute('role','status');
 const sync=()=>{select.value=visualModel();};sync();
 select.addEventListener('change',()=>{const ok=selectVisualModel(select.value);sync();status.textContent=ok?'Preferencia visual guardada en este navegador.':'No se pudo guardar. La elección de esta visita puede perderse al recargar; revisa edición y respaldos.';});
 window.addEventListener(VISUAL_MODEL_EVENT,sync);field.append(label,note,status);return field;
}
