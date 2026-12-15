import './routines-view.css';
import { supersetLabel } from '../types/superset';
import { isUnilateralExercise, setMeasurement, isTimedExercise } from '../types/training';
import type { Session } from '../types/training';
import type { LivePreparation } from '../types/live-workout';
import { responsiveIllustration } from './responsive-illustration';
import { estimateMinutes } from '../assistant/workout-agents';
import { createRoutineExercisePalette } from './routine-exercise-palette';
import { createRoutinePdfExport } from './routine-pdf-export';
import { createRoutineCalendar } from './routine-calendar';
import type { ExerciseSummary } from '../types/exercise';
import type { RoutinesStore } from '../state/routines';
import { weekdays, isRoutineDate, routineDateDay, routineDateLabel, type Routine, type RoutineGroup, type RoutineResult } from '../types/routine';

export function createRoutinesView(container: HTMLElement, store: RoutinesStore, exercises: ExerciseSummary[], onChange: () => void, onOpen: (exercise: ExerciseSummary, trigger: HTMLButtonElement) => void, onTrain?: (value: LivePreparation) => void, sessions: () => readonly Session[] = () => []) {
  container.innerHTML = `
    <div class="section-heading"><div><span class="eyebrow muted">UN PLAN QUE SE ADAPTA A TI</span><h1 id="routines-title" tabindex="-1">Tu plan. Tus reglas<span>.</span></h1><p class="section-subtitle">Organiza tus meses, crea grupos por día y haz espacio para tu progreso.</p></div><span class="routine-kicker">TU ESPACIO PARA ENTRENAR</span></div>
    <form class="routine-create"><div><label for="routine-name">Crea tu próxima rutina</label><input id="routine-name" name="name" required maxlength="60" placeholder="Ej. Fuerza de cuerpo completo" /></div><button class="primary-button" type="submit">Crear rutina <span aria-hidden="true">↗</span></button></form>
    <p class="routine-status" role="status" aria-live="polite"></p><p class="routine-warning save-warning" role="status" hidden></p>
    <div class="routine-undo" hidden><div><p class="routine-undo-message" role="status" aria-live="polite"></p><p class="routine-undo-hint">Puedes recuperar la última rutina eliminada mientras esta página siga abierta.</p></div><button type="button" class="secondary-button" id="routine-undo-button">Deshacer eliminación</button></div>
    <div class="routine-builder"><div class="routines-list"></div></div>`;
  const list = container.querySelector<HTMLDivElement>('.routines-list')!;
  const builder = container.querySelector<HTMLDivElement>('.routine-builder')!;
  const palette = createRoutineExercisePalette(exercises, list);
  builder.prepend(palette.panel);
  const calendar = createRoutineCalendar(store, (routineId, groupId) => {
    const card = [...list.querySelectorAll<HTMLElement>('[data-routine-id]')].find(element => element.dataset.routineId === routineId);
    const group = [...(card?.querySelectorAll<HTMLElement>('[data-group-id]') ?? [])].find(element => element.dataset.groupId === groupId);
    group?.querySelector('h3')?.focus();
  }, sessions);
  builder.before(calendar.panel);
  const input = container.querySelector<HTMLInputElement>('#routine-name')!;
  const status = container.querySelector<HTMLParagraphElement>('.routine-status')!;
  const undoPanel = container.querySelector<HTMLDivElement>('.routine-undo')!;
  const undoButton = container.querySelector<HTMLButtonElement>('#routine-undo-button')!;
  let deleted: { routine: Routine; index: number } | null = null;
  undoButton.addEventListener('click', () => {
    if (!deleted) return;
    const result = store.restore(deleted.routine, deleted.index);
    report(result);
    if (!result.ok) return;
    deleted = null; undoPanel.hidden = true;
    render(result.routineId);
  });
  function report(result: RoutineResult, localStatus?: HTMLElement): void {
    (localStatus ?? status).textContent = result.message;
    onChange();
    const warning = container.querySelector<HTMLParagraphElement>('.routine-warning')!;
    warning.textContent = store.warning;
    warning.hidden = !store.warning;
  }
  const action = (text: string, handler: () => void, className = 'secondary-button'): HTMLButtonElement => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = className; button.textContent = text;
    button.addEventListener('click', handler);
    return button;
  };
  function groupForm(routine: Routine, group?: RoutineGroup): HTMLFormElement {
    const form = document.createElement('form');
    form.className = 'routine-group-form';
    // Validate the optional civil date in the store. WebKit can reject a cleared
    // date during automatic form validation despite reporting validity.valid.
    form.noValidate = true;
    form.setAttribute('aria-label', group ? 'Editar grupo' : 'Crear grupo');
    const dayLabel = document.createElement('label');
    dayLabel.textContent = 'Día';
    const day = document.createElement('select');
    day.required = true;
    day.append(new Option('Elige un día', ''), ...weekdays.map(value => new Option(value, value)));
    day.value = group?.day ?? '';
    day.dataset.draftKey = JSON.stringify([routine.id, group?.id ?? 'new', 'group-day']);
    for (const option of day.options) option.defaultSelected = option.value === day.value;
    dayLabel.append(day);
    const nameLabel = document.createElement('label');
    nameLabel.textContent = 'Nombre del grupo';
    const name = document.createElement('input');
    name.required = true;
    name.maxLength = 60;
    name.placeholder = 'Ej. Glúteos';
    name.defaultValue = group?.name ?? '';
    name.dataset.draftKey = JSON.stringify([routine.id, group?.id ?? 'new', 'group-name']);
    nameLabel.append(name);
    const dateLabel = document.createElement('label');
    dateLabel.textContent = 'Fecha (opcional)';
    const date = document.createElement('input');
    date.type = 'date'; date.min = '0001-01-01'; date.max = '9999-12-31';
    date.defaultValue = group?.scheduledDate ?? '';
    date.dataset.draftKey = JSON.stringify([routine.id, group?.id ?? 'new', 'group-date']);
    dateLabel.append(date);
    const clearDate = action('Quitar fecha', () => {
      date.value = '';
      date.removeAttribute('aria-invalid');
      feedback.textContent = '';
    });
    date.addEventListener('change', () => {
      if (isRoutineDate(date.value)) day.value = routineDateDay(date.value);
    });
    const feedback = document.createElement('p');
    feedback.setAttribute('role', 'status'); feedback.tabIndex = -1;
    feedback.id = `${routine.id}-${group?.id ?? 'new'}-group-feedback`;
    date.setAttribute('aria-describedby', feedback.id);
    day.setAttribute('aria-describedby', feedback.id);
    const save = document.createElement('button');
    save.type = 'submit';
    save.className = 'secondary-button';
    save.textContent = group ? 'Guardar grupo' : 'Crear grupo';
    form.append(dayLabel, nameLabel);
    if (!routine.isTemplate) form.append(dateLabel, clearDate);
    form.append(save, feedback);
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!day.reportValidity() || !name.reportValidity()) return;
      if (date.validity.badInput) { date.reportValidity(); return; }
      const result = store.saveGroup(routine.id, day.value, name.value, group?.id, routine.isTemplate ? '' : date.value);
      report(result, result.ok ? undefined : feedback);
      if (!result.ok) { date.setAttribute('aria-invalid', 'true'); feedback.focus(); }
      if (result.ok) {
        name.defaultValue = name.value.trim();
        name.value = name.defaultValue;
        date.defaultValue = date.value;
        for (const option of day.options) option.defaultSelected = option.value === day.value;
        render(routine.id, result.groupId);
      }
    });
    return form;
  }

  function render(focusId?: string, focusGroupId?: string): void {
    // Preserve only edited fields. Clean fields must reflect the latest saved state.
    const drafts = new Map<string, string>();
    list.querySelectorAll<HTMLSelectElement>('select[data-draft-key]').forEach(field => {
      if (field.value !== [...field.options].find(option => option.defaultSelected)?.value) drafts.set(field.dataset.draftKey!, field.value);
    });
    list.querySelectorAll<HTMLInputElement>('input[data-draft-key]').forEach(field => {
      if (field.value !== field.defaultValue) drafts.set(field.dataset.draftKey!, field.value);
    });
    list.replaceChildren();
    const routines = store.list;
    if (!routines.length) {
      const empty = document.createElement('div'); empty.className = 'empty-state routine-empty';
      empty.innerHTML = '<span class="empty-symbol" aria-hidden="true">＋</span><h3>Tu próximo entrenamiento empieza aquí</h3><p>Crea una rutina para empezar a organizar tus ejercicios.</p>';
      list.append(empty);
    }
    for (const routine of routines) {
      const card = document.createElement('article'); card.className = 'routine-card'; card.dataset.routineId = routine.id; card.setAttribute('aria-label', routine.name);
      const heading = document.createElement('h2'); heading.textContent = routine.name; heading.tabIndex = -1;
      const groups = routine.groups ?? [];
      const setMeta = (current: Routine) => {
        const items = [...current.items, ...(current.groups ?? []).flatMap(group => group.items)];
        meta.textContent = `${items.length} ${items.length === 1 ? 'ejercicio' : 'ejercicios'} · ${items.reduce((sum, item) => sum + item.sets, 0)} series en total`;
      };
      const meta = document.createElement('p'); meta.className = 'routine-meta'; setMeta(routine);
      const localStatus = document.createElement('p'); localStatus.className = 'routine-local-status'; localStatus.setAttribute('role', 'status');
      const rename = document.createElement('form'); rename.className = 'routine-rename'; rename.setAttribute('aria-label', `Renombrar ${routine.name}`);
      const nameLabel = document.createElement('label'); nameLabel.className = 'sr-only'; nameLabel.textContent = 'Nombre de la rutina';
      const name = document.createElement('input'); name.defaultValue = routine.name; name.dataset.draftKey = `${routine.id}:name`; name.required = true; name.maxLength = 60;
      nameLabel.append(name);
      const saveName = document.createElement('button'); saveName.type = 'submit'; saveName.className = 'secondary-button'; saveName.textContent = 'Guardar nombre';
      rename.append(nameLabel, saveName);
      // The label wraps its input while remaining visually present for editing.
      nameLabel.className = 'routine-name-label';
      rename.addEventListener('submit', event => {
        event.preventDefault(); const result = store.rename(routine.id, name.value); report(result, localStatus);
        if (result.ok) { name.value = name.value.trim(); name.defaultValue = name.value; render(routine.id); status.textContent = result.message; }
      });
      const cardHeader = document.createElement('div');
      cardHeader.className = 'routine-card-header';
      const label = document.createElement('span');
      label.className = 'eyebrow muted';
      label.textContent = routine.isTemplate ? 'PLANTILLA REUTILIZABLE' : 'TU PLAN DE ENTRENAMIENTO';
      const nameOptions = document.createElement('details');
      nameOptions.className = 'routine-name-options';
      const nameSummary = document.createElement('summary');
      nameSummary.textContent = 'Editar nombre';
      nameOptions.append(nameSummary, rename);
      cardHeader.append(label, heading, meta);
      card.append(cardHeader, nameOptions, localStatus);
      function addExercise(exercise: ExerciseSummary, group?: RoutineGroup): void {
        const result = store.add(routine.id, exercise.id, 3, isTimedExercise(exercise.id)?0:12, group?.id, isTimedExercise(exercise.id)?30:undefined);
        report(result);
        if (result.ok) render(routine.id, group?.id);
      }
      function renderItems(target: HTMLElement, items: Routine['items'], group: RoutineGroup | undefined): void {
        let pair: HTMLElement | undefined;
        for (const [index, item] of items.entries()) {
          if (item.superset === 'first') {
            pair = document.createElement('section'); pair.className = 'routine-group'; pair.setAttribute('role','group'); pair.setAttribute('aria-label',`Biserie ${supersetLabel(items,index)}`);
            const heading=document.createElement('h4'); heading.className='routine-group-title'; heading.textContent=`Biserie ${supersetLabel(items,index)} · ${item.sets} ${item.sets===1?'ronda':'rondas'}`;
            const note=document.createElement('p'); note.textContent=`Dos ejercicios seguidos sin descanso entre ellos. Descansa ${item.restSeconds ?? 60} s al terminar cada ronda. Las series se registran por ejercicio.`;
            pair.append(heading,note,action('Separar biserie',()=>{report(store.unlinkSuperset(routine.id,item.exerciseId,group?.id));render(routine.id,group?.id);}));target.append(pair);
          }
          const exercise = exercises.find(exercise => exercise.id === item.exerciseId)!;
          const row = document.createElement('div'); row.className = 'routine-exercise'; row.dataset.exerciseId = exercise.id;
          const title = action(exercise.name, () => onOpen(exercise, title), 'routine-exercise-title');
          title.dataset.routineExerciseId = JSON.stringify([routine.id, group?.id, exercise.id]);
          title.setAttribute('aria-haspopup', 'dialog');
          title.setAttribute('aria-controls', 'exercise-detail');
          const identity = document.createElement('div'); identity.className = 'routine-exercise-heading';
          const position = document.createElement('span'); position.className = 'routine-position';
          position.textContent = item.superset ? `${supersetLabel(items,index)}${item.superset==='first'?1:2}` : String(index + 1).padStart(2, '0');
          position.setAttribute('aria-label', item.superset?`Biserie ${supersetLabel(items,index)}, ejercicio ${item.superset==='first'?1:2} de 2`:`Posición ${index + 1} de ${items.length}`);
          const thumbnail = document.createElement('img');
          thumbnail.className = 'routine-exercise-thumbnail';
          thumbnail.alt = '';
          thumbnail.width = 60; thumbnail.height = 48; thumbnail.loading = 'lazy';
          identity.append(position, responsiveIllustration(thumbnail, exercise.image, '60px'), title);
          const order = document.createElement('div'); order.className = 'routine-order-controls';
          order.setAttribute('role', 'group'); order.setAttribute('aria-label', `Orden de ${exercise.name}`);
          const orderLabel = document.createElement('span'); orderLabel.textContent = 'Orden'; orderLabel.className = 'order-label'; order.append(orderLabel);
          for (const direction of [-1, 1] as const) {
            const label = `${direction === -1 ? 'Subir' : 'Bajar'} ${exercise.name}`;
            const move = action(direction === -1 ? '↑' : '↓', () => {
              const result = store.moveExercise(routine.id, exercise.id, direction, group?.id);
              report(result);
              if (!result.ok) return;
              render();
              status.textContent = `${exercise.name}: ${result.message}`;
              const updatedTitle = [...list.querySelectorAll<HTMLButtonElement>('[data-routine-exercise-id]')].find(button => button.dataset.routineExerciseId === title.dataset.routineExerciseId);
              const updatedRow = updatedTitle?.closest('.routine-exercise');
              const sameControl = [...(updatedRow?.querySelectorAll<HTMLButtonElement>('[data-move]') ?? [])].find(button => button.dataset.move === String(direction));
              if (sameControl && !sameControl.disabled) sameControl.focus();
              else updatedRow?.querySelector<HTMLButtonElement>('.routine-exercise-title')?.focus();
            }, 'order-button secondary-button');
            move.dataset.move = String(direction);
            move.setAttribute('aria-label', label); move.title = label;
            const start=item.superset==='second'?index-1:index;move.disabled = direction === -1 ? start === 0 : start+(item.superset?1:0) === items.length - 1;
            order.append(move);
          }
          const form = document.createElement('form'); form.className = 'routine-prescription'; form.setAttribute('aria-label', `Series y ${item.durationSeconds!==undefined?'segundos':'repeticiones'} de ${exercise.name} en ${routine.name}`);
          const numberField = (label: string, value: number, max: number, min = 1) => {
            const field = document.createElement('label'); field.textContent = label;
            const number = document.createElement('input'); number.type = 'number'; number.required = true; number.min = String(min); number.max = String(max); number.step = '1'; number.defaultValue = String(value); number.dataset.draftKey = `${title.dataset.routineExerciseId}:${label}`;
            number.setAttribute('aria-label', `${label} de ${exercise.name}`); field.append(number); form.append(field); return number;
          };
          const sets = numberField(item.superset?'Rondas':'Series', item.sets, 50); const reps = numberField(item.durationSeconds!==undefined?'Duración por serie (segundos)':'Repeticiones', item.durationSeconds??item.reps, item.durationSeconds!==undefined?3600:100);
          let repSide=item.repSide;
          const rest = numberField(item.superset?'Descanso tras ronda (seg)':'Descanso (seg)', item.restSeconds ?? 60, 300, 0);
          const save = document.createElement('button'); save.type = 'submit'; save.className = 'secondary-button'; save.textContent = 'Guardar'; save.setAttribute('aria-label', `Guardar series y ${item.durationSeconds!==undefined?'segundos':'repeticiones'} de ${exercise.name}`); form.append(save);
          form.addEventListener('submit', event => {
            event.preventDefault(); const result = store.update(routine.id, exercise.id, sets.valueAsNumber, item.durationSeconds!==undefined?0:reps.valueAsNumber, group?.id, rest.valueAsNumber, item.durationSeconds!==undefined?reps.valueAsNumber:undefined,repSide??null); report(result, localStatus);
            if (result.ok) { sets.defaultValue = sets.value; reps.defaultValue = reps.value; rest.defaultValue = rest.value; setMeta(store.list.find(item => item.id === routine.id)!); if(item.superset)render(routine.id,group?.id); }
          });
          if(isUnilateralExercise(exercise.id)){const mode=action(`Conteo: ${setMeasurement(item)} · Cambiar lado`,()=>{mode.disabled=true;void import('./rep-side-control').then(({createRepSideControl})=>{const field=createRepSideControl(repSide,value=>{repSide=value;});form.insertBefore(field,save);field.querySelector('select')!.focus();}).catch(()=>{mode.disabled=false;localStatus.textContent='No se pudo abrir el conteo. Reintenta con conexión o prepara la app sin conexión.';});},'secondary-button');form.append(mode);}
          if(isTimedExercise(exercise.id)&&item.durationSeconds===undefined){const convert=action('Preparar en segundos (30 s editables)',()=>{report(store.update(routine.id,exercise.id,item.sets,0,group?.id,item.restSeconds,30),localStatus);render(routine.id,group?.id);},'secondary-button');form.append(convert);}
          const remove = action('Quitar', () => { report(store.removeExercise(routine.id, exercise.id, group?.id)); render(routine.id, group?.id); }, 'text-button danger-button');
          remove.setAttribute('aria-label', `Quitar ${exercise.name} de ${routine.name}`);
          row.append(identity, order, form, remove);
          const destinations = groups.filter(entry => entry.id !== group?.id && !entry.items.some(item => item.exerciseId === exercise.id));
          const canUngroup = group && !routine.items.some(item => item.exerciseId === exercise.id);
          if (destinations.length || canUngroup) {
            const movePanel = document.createElement('details');
            movePanel.className = 'routine-group-move';
            const summary = document.createElement('summary');
            summary.textContent = 'Mover ejercicio';
            const moveForm = document.createElement('form');
            moveForm.className = 'routine-group-form';
            const label = document.createElement('label');
            label.textContent = 'Destino';
            const destination = document.createElement('select');
            destination.append(...destinations.map(entry => new Option(`${entry.day} · ${entry.name}`, entry.id)));
            if (canUngroup) destination.append(new Option('Sin grupo', ''));
            label.append(destination);
            const move = document.createElement('button');
            move.type = 'submit';
            move.className = 'secondary-button';
            move.textContent = 'Mover';
            moveForm.append(label, move);
            moveForm.addEventListener('submit', event => {
              event.preventDefault();
              const targetId = destination.value || undefined;
              const result = store.moveBetweenGroups(routine.id, exercise.id, group?.id, targetId);
              report(result);
              if (result.ok) render(routine.id, targetId);
            });
            movePanel.append(summary, moveForm);
            row.append(movePanel);
          }
          (item.superset ? pair! : target).append(row);
          if(item.superset==='second')pair=undefined;
        }
        const free=items.filter(item=>!item.superset);
        if(free.length>1){
          const editor=document.createElement('details');editor.className='superset-editor';const summary=document.createElement('summary');summary.textContent='Crear biserie';summary.className='secondary-button';const form=document.createElement('form');form.className='routine-group-form';
          const select=(title:string,initial:number)=>{const label=document.createElement('label');label.textContent=title;const input=document.createElement('select');input.append(...free.map(item=>new Option(exercises.find(ex=>ex.id===item.exerciseId)!.name,item.exerciseId)));input.selectedIndex=initial;label.append(input);form.append(label);return input;};
          const first=select('Primer ejercicio',0),second=select('Segundo ejercicio',1);
          const number=(title:string,value:number,min:number,max:number)=>{const label=document.createElement('label');label.textContent=title;const input=document.createElement('input');input.type='number';input.required=true;input.min=String(min);input.max=String(max);input.step='1';input.value=String(value);label.append(input);form.append(label);return input;};
          const rounds=number('Rondas de la biserie',free[0].sets,1,50),rest=number('Descanso al terminar ambos (segundos)',free[0].restSeconds??60,0,300);
          const note=document.createElement('p');note.textContent='Los dos ejercicios usarán estas rondas y este descanso final. Sus repeticiones o segundos se conservan.';
          const save=document.createElement('button');save.type='submit';save.className='secondary-button';save.textContent='Guardar biserie';
          form.append(save);form.addEventListener('submit',event=>{event.preventDefault();const result=store.linkSuperset(routine.id,first.value,second.value,rounds.valueAsNumber,rest.valueAsNumber,group?.id);report(result);if(result.ok)render(routine.id,group?.id);});editor.append(summary,note,form);target.append(editor);
        }
      }
      const ungrouped = document.createElement(groups.length ? 'details' : 'section');
      ungrouped.className = 'routine-ungrouped';
      if (groups.length) ungrouped.toggleAttribute('open', routine.items.length > 0);
      const ungroupedTitle = document.createElement(groups.length ? 'summary' : 'h3');
      ungroupedTitle.className = 'routine-group-title';
      ungroupedTitle.textContent = groups.length ? 'Ejercicios sin grupo' : 'Ejercicios de la rutina';
      const ungroupedDestination = groups.length ? `ejercicios sin grupo de ${routine.name}` : routine.name;
      ungrouped.append(ungroupedTitle, palette.addTarget(ungrouped, ungroupedDestination, addExercise));
      if (routine.items.length && onTrain) ungrouped.append(action('Entrenar esta rutina', () => onTrain({name:routine.name,items:routine.items,source:routine.id}), 'primary-button'));
      renderItems(ungrouped, routine.items, undefined);
      card.append(ungrouped);
      for (const group of groups) {
        const section = document.createElement('section');
        section.className = 'routine-group';
        section.dataset.groupId = group.id;
        const heading = document.createElement('h3');
        heading.className = 'routine-group-title';
        heading.tabIndex = -1;
        heading.textContent = `${group.day} · ${group.name}`;
        const options = document.createElement('details');
        const summary = document.createElement('summary');
        summary.textContent = 'Editar grupo';
        const confirm = document.createElement('details');
        const confirmSummary = document.createElement('summary');
        confirmSummary.textContent = 'Eliminar grupo';
        const warning = document.createElement('p');
        warning.textContent = 'Se eliminará el grupo y los ejercicios que contiene.';
        confirm.append(confirmSummary, warning, action('Confirmar eliminación', () => {
          const result = store.removeGroup(routine.id, group.id);
          report(result);
          if (result.ok) render(routine.id);
        }, 'secondary-button danger-button'));
        options.append(summary, groupForm(routine, group), confirm);
        const destination = `${heading.textContent} en ${routine.name}`;
        const groupMeta = document.createElement('p');
        groupMeta.className = 'routine-group-meta';
        groupMeta.textContent = `${group.scheduledDate ? `${routineDateLabel(group.scheduledDate)} · ` : ''}${group.items.length} ${group.items.length === 1 ? 'ejercicio' : 'ejercicios'} · ${estimateMinutes(group.items)} min estimados`;
        section.append(heading, groupMeta, palette.addTarget(section, destination, exercise => addExercise(exercise, group)), options);
        if (group.items.length && onTrain) section.append(action('Entrenar este grupo', () => onTrain({name: `${group.day} · ${group.name}`.slice(0,60),items:group.items,source:`${routine.id}/${group.id}`}), 'primary-button'));
        renderItems(section, group.items, group);
        card.append(section);
      }
      const createGroup = document.createElement('details');
      createGroup.className = 'routine-group-create';
      const groupSummary = document.createElement('summary');
      groupSummary.className = 'secondary-button';
      groupSummary.textContent = '＋ Crear grupo';
      createGroup.append(groupSummary, groupForm(routine));
      card.append(createGroup);
      const hasGroupedExercises = groups.some(group => group.items.length);
      if (routine.items.length || hasGroupedExercises) {
        card.append(createRoutinePdfExport(() => store.list.find(item => item.id === routine.id), exercises, hasGroupedExercises));
      }
      const footer = document.createElement('div'); footer.className = 'routine-card-footer';
      const browse = document.createElement('a'); browse.href = '#catalog'; browse.className = 'secondary-button'; browse.textContent = 'Ver catálogo ↗';
      const copyButton = action(routine.isTemplate ? 'Usar plantilla' : 'Duplicar rutina', () => {
        const result = store.duplicate(routine.id); report(result);
        if (result.ok) render(result.routineId);
      });
      copyButton.setAttribute('aria-label', `Duplicar ${routine.name}`);
      copyButton.title = 'Crea una copia de los cambios guardados';
      const cardActions = document.createElement('div'); cardActions.className = 'routine-card-actions';
      if (!routine.isTemplate) cardActions.append(action('Guardar plantilla', () => {
        const result = store.saveTemplate(routine.id);
        report(result);
        if (result.ok) render(result.routineId);
      }));
      const confirmation = document.createElement('div'); confirmation.className = 'routine-delete-confirm'; confirmation.hidden = true;
      const prompt = document.createElement('p'); prompt.textContent = `¿Eliminar “${routine.name}” y sus ejercicios?`;
      const deleteButton = action('Eliminar rutina', () => { confirmation.hidden = false; deleteButton.setAttribute('aria-expanded', 'true'); confirm.focus(); }, 'text-button danger-button');
      deleteButton.setAttribute('aria-expanded', 'false');
      confirmation.setAttribute('role', 'group');
      confirmation.setAttribute('aria-label', `Confirmar eliminación de ${routine.name}`);
      const confirm = action('Sí, eliminar', () => {
        // Read the latest saved data: this card's snapshot may predate a prescription edit.
        const current = store.list;
        const index = current.findIndex(item => item.id === routine.id);
        const snapshot = current[index];
        const result = store.remove(routine.id); report(result);
        if (!result.ok || !snapshot) return;
        deleted = { routine: snapshot, index };
        undoPanel.querySelector('.routine-undo-message')!.textContent = `“${snapshot.name}” se eliminó. Puedes deshacer esta acción.`;
        undoPanel.hidden = false;
        render(); undoButton.focus();
      }, 'secondary-button danger-button');
      const cancel = action('Conservar rutina', () => { confirmation.hidden = true; deleteButton.setAttribute('aria-expanded', 'false'); deleteButton.focus(); });
      confirmation.append(prompt, confirm, cancel); cardActions.append(copyButton, deleteButton); footer.append(browse, cardActions); card.append(footer, confirmation); list.append(card);
    }
    list.querySelectorAll<HTMLInputElement | HTMLSelectElement>('[data-draft-key]').forEach(field => {
      const draft = drafts.get(field.dataset.draftKey!);
      if (draft !== undefined) field.value = draft;
    });
    const warning = container.querySelector<HTMLParagraphElement>('.routine-warning')!;
    warning.textContent = store.warning; warning.hidden = !store.warning;
    palette.updateSelection();
    calendar.render();
    if (focusId) {
      const card = [...list.querySelectorAll<HTMLElement>('[data-routine-id]')].find(card => card.dataset.routineId === focusId);
      const group = [...(card?.querySelectorAll<HTMLElement>('[data-group-id]') ?? [])].find(section => section.dataset.groupId === focusGroupId);
      (group?.querySelector('h3') ?? card?.querySelector('.routine-card-header h2'))?.focus();
    }
  }
  container.querySelector('.routine-create')!.addEventListener('submit', event => {
    event.preventDefault(); const result = store.create(input.value); report(result);
    if (result.ok) { input.value = ''; render(result.routineId); }
  });
  return { render };
}
