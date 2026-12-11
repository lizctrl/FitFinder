import type { RepSide } from '../types/training';
export function createRepSideControl(value:RepSide|undefined,change:(side:RepSide|undefined)=>void):HTMLLabelElement {
 const label=document.createElement('label');label.className='rep-side-control';label.textContent='Conteo de repeticiones';
 const select=document.createElement('select');select.name='repSide';select.setAttribute('aria-label','Conteo de repeticiones');
 for(const [value,text] of [['','Sin lado especificado'],['each','Por cada lado (ambos iguales)'],['left','Solo lado izquierdo'],['right','Solo lado derecho']])select.append(new Option(text,value));
 select.value=value??'';select.addEventListener('change',()=>change(select.value as RepSide||undefined));label.append(select);return label;
}
