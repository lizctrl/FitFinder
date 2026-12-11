import { createRepSideControl } from './rep-side-control';
import { isUnilateralExercise, setRepCount, copyCompletedSet, validSetDetails, type CompletedSet } from '../types/training';
import { loadFromKg, loadToKg } from '../state/live-workout';
import './series-record-editor.css';

interface EditorRow { element: HTMLFieldSetElement; legend: HTMLLegendElement; read: () => CompletedSet; load: HTMLInputElement; changeUnit: (kg: number) => void; remove: HTMLButtonElement; removeTitle: HTMLElement }
const element = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '') => { const value = document.createElement(tag); value.textContent = text; return value; };
export function createSeriesRecordEditor(host: HTMLElement, onSave: (details: CompletedSet[]) => void, onCancel: () => void) {
  const form = element('form'); form.className = 'series-record-editor'; form.noValidate = true; form.setAttribute('aria-label', 'Corregir series individuales');
  const title = element('h3'); title.tabIndex = -1;
  const hint = element('p', 'Corrige lo que realizaste. Los cambios se guardan solo al confirmar; las demás sesiones y las notas del ejercicio se conservan.');
  const unitLabel = element('label', 'Unidad de las cargas del editor');
  const unitSelect = element('select'); unitSelect.setAttribute('aria-label', 'Unidad de las cargas del editor');
  for (const unit of ['kg', 'lb']) { const option = element('option', unit); option.value = unit; unitSelect.append(option); } unitLabel.append(unitSelect);
  const list = element('div'); list.className = 'series-record-list';
  const add = element('button', 'Añadir serie realizada'); add.type = 'button'; add.className = 'secondary-button';
  const preview = element('p'); preview.className = 'series-record-preview';
  const feedback = element('p'); feedback.className = 'series-record-feedback'; feedback.setAttribute('role', 'status'); feedback.tabIndex = -1;
  const actions = element('div'); actions.className = 'series-record-actions';
  const save = element('button', 'Guardar cambios de series'); save.type = 'submit'; save.className = 'primary-button';
  const cancel = element('button', 'Cancelar cambios de series'); cancel.type = 'button'; cancel.className = 'secondary-button';
  actions.append(save, cancel); form.append(title, hint, unitLabel, list, add, preview, feedback, actions); host.replaceChildren(form);
  let unilateral=false;let timed=false;let unit: 'kg' | 'lb' = 'kg'; let rows: EditorRow[] = [];
  function numberField(label: string, value: number | undefined, min: number, max: number, step: string, required = false) {
    const wrapper = element('label', label); const input = element('input'); input.type = 'number'; input.value = value === undefined ? '' : String(value); input.min = String(min); input.max = String(max); input.step = step; input.required = required; input.inputMode = step === '1' ? 'numeric' : 'decimal'; wrapper.append(input); return { wrapper, input };
  }
  function collect(report = false): CompletedSet[] | null {
    const invalid = [...form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>('input,textarea')].find(input => !input.checkValidity());
    const details = invalid ? null : rows.map(row => row.read());
    if (!details || !validSetDetails(details, details.length)) {
      if (report) { feedback.textContent = 'Revisa las repeticiones, cargas y valores opcionales. Debe quedar al menos una serie válida.'; if (invalid) { invalid.setAttribute('aria-invalid', 'true'); const disclosure = invalid.closest('details'); if (disclosure) disclosure.open = true; invalid.focus(); invalid.reportValidity(); } else feedback.focus(); }
      return null;
    }
    return details;
  }
  function updatePreview() {
    const details = collect();
    preview.textContent = details ? `${details.length} series${timed?` · ${details.reduce((sum,set)=>sum+(set.durationSeconds??0),0)} s de isometría`:''} · ${details.reduce((sum, set) => sum + setRepCount(set), 0)} repeticiones · ${new Intl.NumberFormat('es', { maximumFractionDigits: 2 }).format(details.reduce((sum, set) => sum + setRepCount(set) * set.loadKg, 0))} kg·rep de volumen. Calentamientos incluidos; los récords usan series efectivas.` : 'Completa los valores de cada serie antes de guardar.';
    add.disabled = rows.length >= 50;
    rows.forEach((row, index) => { row.legend.textContent = `Serie ${index + 1}`; row.remove.disabled = rows.length <= 1; row.removeTitle.textContent = `Quitar serie ${index + 1}`; });
  }
  function appendRow(set: CompletedSet) {
    const row = element('fieldset'); row.className = 'series-editor-row'; const legend = element('legend'); row.append(legend);
    const fields = element('div'); fields.className = 'series-editor-fields';
    const reps = numberField(timed?'Duración realizada (segundos)':'Repeticiones realizadas', timed?set.durationSeconds:set.reps||undefined, 1, timed?3600:100, '1', true);
    const load = numberField(`Carga realizada (${unit})`, 0, 0, loadFromKg(1000, unit), 'any', true);
    load.input.setAttribute('aria-label', 'Carga realizada');
    let canonicalKg = set.loadKg; let displayed = '';
    const presentLoad = (kg: number) => { canonicalKg = kg; displayed = String(Number(loadFromKg(kg, unit).toFixed(4))); load.input.value = displayed; load.wrapper.firstChild!.textContent = `Carga realizada (${unit})`; load.input.max = String(loadFromKg(1000, unit)); };
    presentLoad(set.loadKg);
    const kindLabel = element('label', 'Tipo de serie'); const kind = element('select'); kind.setAttribute('aria-label', 'Tipo de serie');
    for (const [value, label] of [['work', 'Efectiva'], ['warmup', 'Calentamiento']]) { const option = element('option', label); option.value = value; kind.append(option); } kind.value = set.kind; kindLabel.append(kind);
    let repSide=set.repSide;if(unilateral&&!timed)fields.append(createRepSideControl(repSide,value=>{repSide=value;updatePreview();}));
    fields.append(reps.wrapper, load.wrapper, kindLabel); row.append(fields);
    const options = element('details'); const optionsTitle = element('summary', 'Esfuerzo y nota de la serie');
    const effort = element('div'); effort.className = 'series-editor-fields';
    const rpe = numberField('RPE (opcional)', set.rpe, 1, 10, 'any'); const rir = numberField('RIR (opcional)', set.rir, 0, 10, '1'); effort.append(rpe.wrapper, rir.wrapper);
    const noteLabel = element('label', 'Nota de la serie (opcional)'); const note = element('textarea'); note.rows = 2; note.maxLength = 300; note.value = set.note ?? ''; noteLabel.append(note); options.append(optionsTitle, effort, noteLabel); row.append(options);
    const removal = element('details'); removal.className = 'series-editor-removal'; const removeTitle = element('summary');
    const remove = element('button', 'Confirmar quitar serie'); remove.type = 'button'; remove.className = 'secondary-button'; removal.append(removeTitle, element('p', 'La serie se quitará solo si guardas estos cambios. Cancelar recupera el registro original.'), remove); row.append(removal);
    const entry: EditorRow = { element: row, legend, load: load.input, changeUnit: presentLoad, remove, removeTitle, read: () => ({ ...(repSide!==undefined&&{repSide}), reps: timed?0:Number(reps.input.value), ...(timed&&{durationSeconds:Number(reps.input.value)}), loadKg: load.input.value === displayed ? canonicalKg : loadToKg(Number(load.input.value), unit), kind: kind.value as CompletedSet['kind'], ...(rpe.input.value !== '' && { rpe: Number(rpe.input.value) }), ...(rir.input.value !== '' && { rir: Number(rir.input.value) }), ...(note.value !== '' && { note: note.value }) }) };
    remove.addEventListener('click', () => { if (rows.length <= 1) return; const index = rows.indexOf(entry); rows.splice(index, 1); row.remove(); updatePreview(); (rows[Math.min(index, rows.length - 1)].element.querySelector('input') as HTMLInputElement).focus(); });
    row.addEventListener('input', event => { (event.target as HTMLElement).removeAttribute('aria-invalid'); feedback.textContent = ''; updatePreview(); }); row.addEventListener('change', updatePreview);
    rows.push(entry); list.append(row); updatePreview(); return reps.input;
  }
  unitSelect.addEventListener('change', () => {
    const invalid = rows.find(row => !row.load.checkValidity());
    if (invalid) { unitSelect.value = unit; feedback.textContent = 'Revisa la carga antes de cambiar de unidad.'; invalid.load.focus(); return; }
    const kg = rows.map(row => row.read().loadKg);
    if (kg.some(value => !Number.isFinite(value) || value < 0 || value > 1000)) { unitSelect.value = unit; feedback.textContent = 'Revisa la carga antes de cambiar de unidad.'; feedback.focus(); return; }
    unit = unitSelect.value as 'kg' | 'lb'; rows.forEach((row, index) => row.changeUnit(kg[index])); updatePreview();
  });
  add.addEventListener('click', () => { if (rows.length < 50) appendRow({ reps: 0, ...(timed&&{durationSeconds:30}), loadKg: 0, kind: 'work' }).focus(); });
  cancel.addEventListener('click', onCancel);
  form.addEventListener('submit', event => { event.preventDefault(); const details = collect(true); if (details) onSave(details.map(copyCompletedSet)); });
  return { open(details: readonly CompletedSet[], heading: string, exerciseId='') { unilateral=isUnilateralExercise(exerciseId); timed=details[0]?.durationSeconds!==undefined;unit = 'kg'; unitSelect.value = unit; rows = []; list.replaceChildren(); title.textContent = heading; feedback.textContent = ''; for (const set of details) appendRow(copyCompletedSet(set)); updatePreview(); host.hidden = false; title.focus(); } };
}
