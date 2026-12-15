import { createVisualModelSelector } from './visual-model-selector';
import { isUnilateralExercise, setMeasurement } from '../types/training';
import { goals, isTimedExercise, type Preferences, type Session, type WorkoutProposal } from '../types/training';
import { equipmentLabel, equipmentSummary, hasEquipment, difficulties, equipmentOptions, muscleGroups, type ExerciseSummary } from '../types/exercise';
import { weekdays, routineDateLabel, type RoutineItem } from '../types/routine';
import { weeklySchedule } from '../assistant/training-schedule';
import { createExerciseHistory } from './exercise-history';
import type { BodyActions } from './body-intelligence';
import type { MuscleGroup } from '../types/exercise';
import type { ProgressPeriod } from '../assistant/progress-analytics';
import type { createRecordReference } from './record-reference';
import type { TrainingStore } from '../state/training';
import { localDate } from '../state/training';
import type { RoutinesStore } from '../state/routines';
import { analyzeProgress, coachMessage, createTrainingPlan, estimateMinutes, findAlternatives, reviewRecovery, validateProposal } from '../assistant/workout-agents';

export function createTrainingHub(container: HTMLElement, catalogue: ExerciseSummary[], training: TrainingStore, routines: RoutinesStore, favoriteCount: () => number, onChange: () => void, bodyNavigation: Pick<BodyActions, 'navigate' | 'detail'>, repeatSession: (id: string) => void) {
  container.innerHTML = `<div class="section-heading"><div><span class="eyebrow muted">TU ENTRENAMIENTO, CON CONTEXTO</span><h1 id="hub-title" tabindex="-1">Cada sesión cuenta<span>.</span></h1><p class="section-subtitle">Tu plan, tu actividad y tu siguiente paso. Todo en un mismo lugar.</p></div></div>
    <div class="hub-metrics" aria-label="Resumen de actividad"></div>
    <p class="hub-feedback" role="status" aria-live="polite"></p>
    <div class="hub-shortcuts" aria-label="Accesos a tu entrenamiento"><a class="secondary-button" href="#routines">Abrir mi plan ↗</a></div>
    <section class="hub-card hub-next"><span class="eyebrow muted">HOY ES UN BUEN DÍA</span><h2>Tu siguiente paso</h2><p class="hub-coach"></p><p class="hub-today"></p><p class="ff-progress-note">Tus datos se guardan en este navegador. <a href="#backups">Protege tu progreso con un respaldo</a>.</p></section>
    <section class="hub-week" aria-label="Distribución semanal guardada"></section>
    <details class="hub-card"><summary><span class="hub-section-number" aria-hidden="true">03</span><span>Tu perfil de entrenamiento<small>Tu punto de partida · Opcional</small></span></summary>
      <p>Se guarda solo al confirmar. Puedes usar el resto de FitFinder sin completar este perfil.</p>
      <form class="hub-profile"><div class="hub-fields"></div>
      <fieldset class="hub-days"><legend>Días disponibles</legend></fieldset>
      <fieldset class="hub-equipment"><legend>Equipamiento disponible</legend></fieldset><p>Marca también banco y soportes si los tienes. Las propuestas comprueban todo el material de la variante; barra de pesas y barra fija son distintas. Tu selección anterior se conserva.</p>
      <label class="hub-check"><input type="checkbox" name="precaution" /> Tengo una limitación que requiere revisión profesional</label>
      <p>Esta preferencia es opcional. Se guarda como una marca local y bloquea la generación automática. Evita introducir diagnósticos en las búsquedas.</p>
      <label class="hub-check"><input type="checkbox" name="consent" required /> Acepto guardar este perfil en este navegador</label>
      <button type="submit" class="primary-button">Guardar perfil</button></form></details>
    <details class="hub-card"><summary><span class="hub-section-number" aria-hidden="true">02</span><span>Diseña un entrenamiento<small>Una propuesta que puedes hacer tuya</small></span></summary>
      <form class="hub-generate"><label>Qué quieres trabajar<input name="query" maxlength="300" placeholder="Ej. abdomen sin equipo" /></label>
      <label class="hub-check"><input type="checkbox" name="remote" /> Usar el proveedor de IA configurado y enviar esta búsqueda y mis preferencias</label>
      <label>Acceso al servidor de IA<input name="token" type="password" autocomplete="off" maxlength="200" /></label>
      <p>El modo local funciona sin credenciales. El acceso al servidor se utiliza solo durante esta visita. La clave del proveedor se configura exclusivamente en el servidor.</p>
      <button type="submit" class="primary-button">Preparar entrenamiento</button><button type="button" class="secondary-button hub-cancel-generation" hidden>Cancelar preparación</button></form>
      <p class="hub-generation-status" role="status" aria-live="polite"></p>
      <form class="hub-proposal" hidden><label>Nombre del plan<input name="name" maxlength="60" required /></label>
      <fieldset class="hub-plan-days"><legend>Días del plan semanal</legend></fieldset>
      <div class="hub-proposal-items"></div><p class="hub-proposal-summary"></p><p class="hub-recovery"></p>
      <button type="submit" class="secondary-button">Confirmar y guardar plan</button></form></details>
    <details class="hub-card"><summary><span class="hub-section-number" aria-hidden="true">01</span><span>Registrar entrenamiento realizado<small>Guarda lo que hiciste. Observa cómo avanzas.</small></span></summary>
      <form class="hub-log"><div class="hub-fields">
      <label>Sesión guardada<select name="workout" required></select></label>
      <label>Fecha<input name="date" type="date" required /></label>
      <label>Duración real en minutos<input name="minutes" type="number" min="1" max="300" step="1" value="30" required /></label>
      </div><p class="hub-log-plan" role="status"></p><p>Revisa los ejercicios que completaste y sus valores reales. Carga en kg corresponde al peso que registras para ese ejercicio.</p>
      <div class="hub-log-items"></div><div class="hub-log-actions"><button type="submit" class="primary-button">Confirmar registro</button><p class="hub-log-status" role="status" tabindex="-1"></p></div></form></details>
    <section class="hub-card"><h2>Tu progreso registrado</h2><div class="hub-progress"></div></section>
    <details class="hub-card"><summary>Privacidad y datos de entrenamiento</summary>
      <p>Tu perfil y tu historial se guardan en este navegador, sin cuenta ni sincronización entre dispositivos. Borrar los datos del navegador puede eliminarlos. Descarga un respaldo antes de cambiar de dispositivo o recargar si hay cambios sin guardar.</p><p>Puedes exportar perfil y sesiones solos aquí, o incluirlos en la copia integral de Datos y respaldo. Importar añade sesiones nuevas y conserva el perfil existente.</p>
      <button type="button" class="secondary-button hub-export" aria-describedby="hub-export-status">Exportar perfil y sesiones</button><p class="hub-export-status" id="hub-export-status" role="status" tabindex="-1"></p><p>La exportación incluye los datos de esta visita, incluso cambios aceptados pendientes de guardar. No incluye campos sin confirmar ni cambios recientes de otra pestaña. Si no cabe en un archivo importable, usa el <a href="#backups">respaldo integral o los originales</a>.</p>
      <label>Importar perfil y sesiones<input class="hub-import" aria-describedby="hub-import-status" type="file" accept=".json,application/json" /></label><p class="hub-import-status" id="hub-import-status" role="status"></p>
      <details><summary>Borrar perfil y sesiones</summary><p>Esta acción borra el perfil y el registro de sesiones de este navegador.</p>
      <button type="button" class="secondary-button hub-delete" aria-describedby="hub-delete-status" aria-expanded="false">Revisar borrado de perfil y sesiones</button><p class="hub-delete-status" id="hub-delete-status" role="status" tabindex="-1"></p><div class="hub-delete-review-host"></div></details></details>`;
  const feedback = container.querySelector<HTMLElement>('.hub-feedback')!;
  const metricsNote = document.createElement('p'); metricsNote.className = 'ff-progress-note'; metricsNote.textContent = 'Resumen de todo tu historial';
  container.querySelector('.hub-metrics')!.before(metricsNote);
  const shortcuts = container.querySelector('.hub-shortcuts')!;
  function jump(text: string, selector: string, open = false): void {
    const control = document.createElement('button'); control.type = 'button'; control.className = 'secondary-button'; control.textContent = text;
    control.addEventListener('click', () => {
      const target = container.querySelector<HTMLElement>(selector)!;
      if (open) { const details = target.closest('details'); if (details) details.open = true; }
      target.scrollIntoView({ block: 'start', behavior: 'auto' });
      const focus = target.querySelector<HTMLElement>('summary, h2, input, select') ?? target;
      focus.tabIndex = focus.tabIndex < 0 ? -1 : focus.tabIndex; focus.focus({ preventScroll: true });
    }); shortcuts.append(control);
  }
  jump('Ver mi semana', '.hub-week');
  jump('Registrar sesión', '.hub-log', true);
  shortcuts.querySelector('button:last-child')!.className = 'primary-button';
  const diary = document.createElement('details'); diary.className = 'hub-card session-diary';
  diary.innerHTML = '<summary>Diario de entrenamientos</summary><div class="diary-content"></div>';
  container.querySelector('.hub-progress')!.closest('section')!.before(diary);
  jump('Ver mi diario', '.session-diary', true);
  let diaryPanel: ReturnType<typeof import('./session-diary')['createSessionDiary']> | undefined;
  let diaryLoading = false;
  diary.addEventListener('toggle', () => {
    if (!diary.open || diaryLoading) return;
    if (diaryPanel) { diaryPanel.render(training.data.sessions, training.warning); return; }
    diaryLoading = true;
    void import('./session-diary').then(({ createSessionDiary }) => {
      diaryPanel = createSessionDiary(diary.querySelector('.diary-content')!, catalogue, openHistory, repeatSession, (id, values, expected) => {
        const ok = training.updateSessionDetails(id, values, expected);
        if (ok) { refresh(); onChange(); }
        return { ok, message: training.warning || (ok ? 'Datos de la sesión actualizados.' : 'No pudimos corregir esta sesión. Revisa los valores.'), persisted: ok && !training.warning };
      });
      diaryPanel.render(training.data.sessions, training.warning);
    }).catch(() => { diary.querySelector('.diary-content')!.textContent = 'No pudimos abrir el diario. Cierra y vuelve a abrir este panel para reintentar.'; }).finally(() => { diaryLoading = false; });
  });
  const progressHost = document.createElement('section');
  progressHost.className = 'ff-progress-loading';
  progressHost.setAttribute('aria-label', 'FitFinder Progress');
  progressHost.innerHTML = '<p role="status">Preparando tu centro de progreso…</p>';
  container.querySelector('.hub-progress')!.closest('section')!.before(progressHost);
  const bodyHost = document.createElement('section'); bodyHost.className = 'body-loading';
  bodyHost.innerHTML = '<p role="status">Preparando tu mapa muscular…</p>';
  progressHost.before(bodyHost);
  let bodyCenter: { render(values: readonly Session[], warning?: string): void; select(group: MuscleGroup, period?: ProgressPeriod): void } | undefined;
  let bodyLoading = false;
  let pendingBodyGroup: MuscleGroup | undefined;
  function openHistory(exerciseId?: string, sessionId?: string) {
    const target = container.querySelector<HTMLElement>('.hub-progress')!;
    const select = target.querySelector<HTMLSelectElement>('select')!;
    if (exerciseId && [...select.options].some(option => option.value === exerciseId)) { select.value = exerciseId; select.dispatchEvent(new Event('change')); }
    target.scrollIntoView({ block: 'start' });
    if (sessionId) history.openRecord(sessionId);
    else if (!select.parentElement!.hidden) select.focus({ preventScroll: true });
    else { const heading = target.closest('section')!.querySelector('h2')!; heading.tabIndex = -1; heading.focus({ preventScroll: true }); }
  }
  function refreshBody() {
    if (bodyCenter) { bodyCenter.render(training.data.sessions, training.warning); return; }
    if (bodyLoading) return; bodyLoading = true;
    void import('./body-intelligence').then(({ createBodyIntelligence }) => {
      bodyCenter = createBodyIntelligence(bodyHost, catalogue, { ...bodyNavigation, history: openHistory, progress: () => {
        const target = progressHost.querySelector<HTMLElement>('h2') ?? progressHost; target.tabIndex = -1; target.scrollIntoView({ block: 'start' }); target.focus({ preventScroll: true });
      } }); bodyCenter.render(training.data.sessions, training.warning);
      if (pendingBodyGroup) { bodyCenter.select(pendingBodyGroup, '30'); pendingBodyGroup = undefined; }
    }).catch(() => { bodyLoading = false; bodyHost.replaceChildren(); const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'secondary-button'; retry.textContent = 'Reintentar mapa muscular'; retry.addEventListener('click', refreshBody); bodyHost.append(retry); });
  }
  const bodyShortcut = document.createElement('button'); bodyShortcut.type = 'button'; bodyShortcut.className = 'secondary-button'; bodyShortcut.textContent = 'Mapa y actividad'; bodyShortcut.addEventListener('click', () => bodyCenter?.select('Piernas', '30')); shortcuts.append(bodyShortcut);
  let progress: { render(sessions: readonly Session[], warning?: string): void } | undefined;
  let progressLoading = false;
  let progressRefreshScheduled = false;
  function refreshProgress(): void {
    if (progress) {
      if (!progressRefreshScheduled) {
        progressRefreshScheduled = true;
        queueMicrotask(() => { progressRefreshScheduled = false; progress?.render(training.data.sessions, training.warning); });
      }
      return;
    }
    if (progressLoading) return;
    progressLoading = true;
    void import('./progress-center').then(({ createProgressCenter }) => {
      progress = createProgressCenter(progressHost, catalogue, openHistory, (group, period) => bodyCenter?.select(group, period));
      progress.render(training.data.sessions, training.warning);
    }).catch(() => {
      progressLoading = false;
      progressHost.replaceChildren();
      const message = document.createElement('p'); message.textContent = 'No pudimos cargar Progress. Tu historial sigue disponible más abajo.';
      const retry = document.createElement('button'); retry.type = 'button'; retry.className = 'secondary-button'; retry.textContent = 'Reintentar Progress'; retry.addEventListener('click', refreshProgress);
      progressHost.append(message, retry);
    });
  }
  const history = createExerciseHistory(container.querySelector<HTMLElement>('.hub-progress')!, catalogue, record => {
    const ok = record.mode === 'series'
      ? training.updateDetailedRecord(record.sessionId, record.exerciseId, record.setDetails, record.expected)
      : training.updateRecord(record.sessionId, record.exerciseId, record.sets, record.reps, record.loadKg, record.setDetails, record.expected);
    if (ok) { refresh(); onChange(); }
    return { ok, message: training.warning || (ok ? 'Registro corregido.' : 'No pudimos corregir el registro. Revisa sus valores.'), persisted: ok && !training.warning };
  });
  const profile = container.querySelector<HTMLFormElement>('.hub-profile')!;
  profile.before(createVisualModelSelector('Perfil'));
  const generate = container.querySelector<HTMLFormElement>('.hub-generate')!;
  const proposalForm = container.querySelector<HTMLFormElement>('.hub-proposal')!;
  const generationStatus = container.querySelector<HTMLElement>('.hub-generation-status')!;
  const log = container.querySelector<HTMLFormElement>('.hub-log')!;
  const logStatus = log.querySelector<HTMLElement>('.hub-log-status')!;
  const field = (form: HTMLFormElement, name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
  const button = (text: string, handler: () => void) => {
    const element = document.createElement('button');
    element.type = 'button'; element.className = 'secondary-button'; element.textContent = text;
    element.addEventListener('click', handler); return element;
  };
  const selectField = (name: string, title: string, values: readonly string[]) => {
    const label = document.createElement('label'); label.textContent = title;
    const select = document.createElement('select'); select.name = name;
    select.append(...values.map(value => new Option(value || 'Todos', value)));
    label.append(select); return label;
  };
  profile.querySelector('.hub-fields')!.append(selectField('goal', 'Objetivo', goals), selectField('level', 'Experiencia', difficulties), selectField('focus', 'Preferencia muscular', ['', ...muscleGroups]));
  const timeLabel = document.createElement('label'); timeLabel.textContent = 'Minutos por sesión';
  const minutes = document.createElement('input'); minutes.type = 'number'; minutes.name = 'minutes'; minutes.min = '10'; minutes.max = '120'; minutes.value = '30'; minutes.required = true;
  timeLabel.append(minutes); profile.querySelector('.hub-fields')!.append(timeLabel);
  function addChecks(target: Element, name: string, values: readonly string[]): void {
    target.append(...values.map(value => {
      const label = document.createElement('label'); label.className = 'hub-check';
      const check = document.createElement('input'); check.type = 'checkbox'; check.name = name; check.value = value;
      label.append(check, document.createTextNode(name==='equipment'?equipmentLabel(value):value)); return label;
    }));
  }
  addChecks(profile.querySelector('.hub-days')!, 'days', weekdays);
  addChecks(profile.querySelector('.hub-equipment')!, 'equipment', equipmentOptions);
  addChecks(proposalForm.querySelector('.hub-plan-days')!, 'days', weekdays);
  function fillProfile(): void {
    profile.reset();
    const preferences = training.data.preferences;
    if (!preferences) return;
    for (const key of ['goal', 'level', 'focus', 'minutes'] as const) field(profile, key).value = String(preferences[key]);
    for (const key of ['days', 'equipment'] as const) profile.querySelectorAll<HTMLInputElement>(`input[name="${key}"]`).forEach(check => { check.checked = preferences[key].some(value => value === check.value); });
    (field(profile, 'precaution') as HTMLInputElement).checked = preferences.precaution;
    (field(profile, 'consent') as HTMLInputElement).checked = true;
  }
  fillProfile();
  let renderedPreferences = JSON.stringify(training.data.preferences);
  profile.addEventListener('submit', event => {
    event.preventDefault(); const data = new FormData(profile);
    const preferences = { goal: data.get('goal'), level: data.get('level'), focus: data.get('focus'), minutes: Number(data.get('minutes')), days: data.getAll('days'), equipment: data.getAll('equipment'), precaution: data.has('precaution') };
    if (!data.has('consent')) { feedback.textContent = 'Confirma si deseas guardar el perfil en este navegador.'; return; }
    if (!training.savePreferences(preferences)) { feedback.textContent = training.warning || 'Elige al menos un día y un equipo y revisa los datos del perfil.'; return; }
    feedback.textContent = training.warning || 'Perfil guardado en este navegador.';
    refresh();
  });
  let proposal: WorkoutProposal | null = null;
  let reviewedContext = '';
  // Compare only proposal inputs, never history, credentials or unconfirmed profile fields.
  const proposalContext = () => JSON.stringify([field(generate, 'query').value, (field(generate, 'remote') as HTMLInputElement).checked, training.data.preferences]);
  const staleProposal = () => { generationStatus.textContent = 'Tu búsqueda o perfil cambió. Prepara otra propuesta con los criterios actuales antes de guardar. Tus planes existentes no cambiaron.'; };

  let saving = false;
  let proposalUndo: ReturnType<typeof import('./proposal-undo')['createProposalUndo']> | undefined;
  const draftRows = container.querySelector<HTMLElement>('.hub-proposal-items')!;
  const summary = container.querySelector<HTMLElement>('.hub-proposal-summary')!;
  const recovery = container.querySelector<HTMLElement>('.hub-recovery')!;
  function renderProposal(focusIndex?: number): void {
    if (!proposal) return;
    draftRows.replaceChildren(...proposal.items.map((item, index) => {
      const exercise = catalogue.find(value => value.id === item.exerciseId)!;
      const row = document.createElement('div'); row.className = 'hub-draft-row';
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', `Editar ${exercise.name}`);
      const title = document.createElement('strong'); title.textContent = exercise.name; title.tabIndex = -1; row.append(title);const material=document.createElement('p');material.className='hub-equipment-note';material.textContent=`Necesitas: ${equipmentSummary(exercise)}`;row.append(material);if(isUnilateralExercise(exercise.id))void import('./rep-side-control').then(({createRepSideControl})=>{if(row.isConnected)row.append(createRepSideControl(item.repSide,value=>{proposalUndo?.clear();item.repSide=value;updateSummary();}));}).catch(()=>{generationStatus.textContent='Conteo por lado no disponible. Reintenta antes de guardar.';});
      const number = (key: 'sets' | 'reps' | 'durationSeconds' | 'restSeconds', title: string, max: number, min: number) => {
        const label = document.createElement('label'); label.textContent = title;
        const input = document.createElement('input'); input.type = 'number'; input.min = String(min); input.max = String(max); input.step = '1'; input.required = true; input.value = String(item[key] ?? 60);
        input.addEventListener('input', () => { proposalUndo?.clear(); item[key] = input.valueAsNumber; updateSummary(); });
        label.append(input); row.append(label);
      };
      number('sets', 'Series', 6, 1); if(item.durationSeconds!==undefined)number('durationSeconds','Duración por serie (segundos)',3600,1);else number('reps', 'Repeticiones', 30, 1); number('restSeconds', 'Descanso (seg)', 300, 0);
      const moveUp = button('↑', () => {
        if (index > 0 && proposal) { proposalUndo?.clear(); [proposal.items[index - 1], proposal.items[index]] = [proposal.items[index], proposal.items[index - 1]]; renderProposal(index - 1); }
      });
      moveUp.disabled = index === 0;
      moveUp.setAttribute('aria-label', `Subir ${exercise.name}`);
      const remove = button('Quitar', () => proposalUndo?.change(index, `${exercise.name}: quitado de la propuesta.`, () => { proposal?.items.splice(index, 1); renderProposal(index); }));
      remove.setAttribute('aria-label', `Quitar ${exercise.name} de la propuesta`);
      row.append(moveUp, remove);
      const alternativeLabel = document.createElement('label'); alternativeLabel.textContent = 'Sustituir por';
      const alternatives = document.createElement('select');
      const options = findAlternatives(exercise.id, catalogue, training.data.preferences).filter(value => !proposal!.items.some(item => item.exerciseId === value.id));
      alternatives.disabled = !options.length;
      alternatives.append(new Option(options.length ? 'Elige un sustituto' : 'Sin alternativas compatibles', ''), ...options.map(value => new Option(value.name, value.id)));
      alternatives.addEventListener('change', () => { if (alternatives.value) proposalUndo?.change(index, `${exercise.name}: sustituido en la propuesta.`, () => { item.exerciseId = alternatives.value; delete item.durationSeconds; delete item.repSide; item.reps=12;if(isTimedExercise(item.exerciseId)){item.reps=0;item.durationSeconds=30;} renderProposal(index); }); });
      alternativeLabel.append(alternatives); row.append(alternativeLabel);
      return row;
    }));
    updateSummary();
    if (focusIndex !== undefined) {
      const row = draftRows.children[Math.min(focusIndex, draftRows.children.length - 1)];
      (row?.querySelector<HTMLElement>('strong') ?? field(proposalForm, 'name')).focus();
    }
  }
  function updateSummary(): void {
    if (!proposal) return;
    const distribution = new Map<string, number>();
    for (const item of proposal.items) {
      const muscle = catalogue.find(exercise => exercise.id === item.exerciseId)!.muscleGroup;
      distribution.set(muscle, (distribution.get(muscle) ?? 0) + item.sets);
    }
    if (!proposal.items.length) { summary.textContent = 'No quedan ejercicios en esta propuesta. Deshaz el último cambio o prepara otra propuesta. No se puede guardar un plan vacío.'; recovery.textContent = ''; return; }
    summary.textContent = `Estimación de trabajo y pausas entre series: ${estimateMinutes(proposal.items)} min. No incluye calentamiento ni transiciones. Distribución por grupo principal: ${[...distribution].map(([muscle, sets]) => `${muscle} ${sets} series`).join(' · ')}`;
    const days = new FormData(proposalForm).getAll('days').map(String) as Preferences['days'];
    recovery.textContent = reviewRecovery(days, training.data.preferences?.precaution ?? false).join(' ');
  }
  proposalForm.addEventListener('change', updateSummary);
  const prepareButton = generate.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const cancelPreparation = generate.querySelector<HTMLButtonElement>('.hub-cancel-generation')!;
  let preparation: AbortController | null = null;
  cancelPreparation.addEventListener('click', () => {
    if (!preparation) return;
    const previous = preparation; preparation = null; previous.abort();
    proposalUndo?.clear(); proposal = null; reviewedContext = ''; proposalForm.hidden = true;
    prepareButton.disabled = false; cancelPreparation.hidden = true;
    generationStatus.textContent = 'Preparación cancelada. Tus planes no cambiaron. Puedes preparar otra propuesta.';
    prepareButton.focus(); prepareButton.scrollIntoView({ block: 'center' });
  });
  generate.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = prepareButton;
    if (submit.disabled) return;
    if (training.data.preferences?.precaution) { generationStatus.textContent = reviewRecovery([], true)[0]; return; }
    const data = new FormData(generate);
    const preferences = training.data.preferences;
    const requestedContext = proposalContext();
    const job = new AbortController(); preparation = job; cancelPreparation.hidden = false;
    proposalUndo?.clear(); proposal = null; reviewedContext = '';
    submit.disabled = true; proposalForm.hidden = true; generationStatus.textContent = 'Preparando una propuesta del catálogo…';
    try {
      const [{ generateWorkout }, { createProposalUndo }] = await Promise.all([import('../assistant/hybrid'), import('./proposal-undo')]);
      if (preparation !== job) return;
      proposalUndo ??= createProposalUndo(draftRows, () => proposal?.items ?? null, () => reviewedContext === proposalContext(), (items, index) => { if (proposal) { proposal.items = items; renderProposal(index); } });
      const result = await generateWorkout(String(data.get('query') ?? ''), catalogue, preferences, { enabled: data.has('remote'), token: String(data.get('token') ?? '') }, job.signal);
      if (preparation !== job) return;
      if (requestedContext !== proposalContext()) { staleProposal(); return; }
      proposal = result.proposal; reviewedContext = requestedContext;
      if (!proposal.items.length) { generationStatus.textContent = result.message.includes('profesional') ? result.message : 'No hay ejercicios compatibles. Prueba otro criterio o revisa tu perfil.'; return; }
      generationStatus.textContent = result.message;
      field(proposalForm, 'name').value = proposal.name;
      proposalForm.querySelectorAll<HTMLInputElement>('input[name="days"]').forEach(check => { check.checked = training.data.preferences?.days.some(day => day === check.value) ?? check.value === 'Lunes'; });
      renderProposal(); proposalForm.hidden = false;
    } catch { if (preparation === job) generationStatus.textContent = 'No se pudo preparar el entrenamiento. Inténtalo de nuevo.'; }
    finally { if (preparation === job) { preparation = null; submit.disabled = false; cancelPreparation.hidden = true; } }
  });
  proposalForm.addEventListener('submit', event => {
    event.preventDefault(); if (!proposal || saving) return;
    const data = new FormData(proposalForm);
    const days = data.getAll('days').map(String) as Preferences['days'];
    if (!days.length || !validateProposal(proposal, catalogue.map(exercise => exercise.id)) || training.data.preferences?.precaution) { generationStatus.textContent = 'Revisa los días, ejercicios y prescripciones antes de guardar.'; return; }
    if(training.data.preferences&&proposal.items.some(item=>!hasEquipment(catalogue.find(ex=>ex.id===item.exerciseId)!,training.data.preferences!.equipment))){generationStatus.textContent='El material de tu perfil cambió. Prepara otra propuesta o revisa el equipamiento antes de guardar.';return;}
    if (reviewedContext !== proposalContext()) { staleProposal(); generationStatus.tabIndex = -1; generationStatus.focus(); return; }
    saving = true;
    const result = routines.saveWorkout(String(data.get('name')), createTrainingPlan(proposal, days));
    saving = false;
    if (!result.ok) { generationStatus.textContent = result.message; return; }
    proposalUndo?.clear(); proposal = null; reviewedContext = ''; proposalForm.hidden = true;
    generationStatus.textContent = routines.warning || 'Plan guardado. Puedes editarlo y descargarlo en Rutinas.';
    generationStatus.tabIndex = -1;
    generationStatus.focus();
    onChange();
  });

  let sessionChoices: { key: string; name: string; items: RoutineItem[]; scheduledDate?: string }[] = [];
  const workoutSelect = field(log, 'workout') as HTMLSelectElement;
  const date = field(log, 'date') as HTMLInputElement; date.value = localDate(); date.max = localDate();
  function updateLogPlan(): void {
    const choice = sessionChoices.find(choice => choice.key === workoutSelect.value);
    log.querySelector('.hub-log-plan')!.textContent = choice?.scheduledDate
      ? `Planificada para el ${routineDateLabel(choice.scheduledDate)}. Revisa la fecha real y registra solo lo que hayas realizado.` : '';
  }
  let recordReferences: ReturnType<typeof createRecordReference>[] = [];
  function renderLog(): void {
    recordReferences = [];
    const choice = sessionChoices.find(choice => choice.key === workoutSelect.value);
    updateLogPlan();
    const target = log.querySelector('.hub-log-items')!;
    target.replaceChildren(...(choice?.items ?? []).map(item => {
      const row = document.createElement('div'); row.className = 'hub-draft-row'; row.dataset.exerciseId = item.exerciseId;
      row.setAttribute('role', 'group'); row.setAttribute('aria-label', catalogue.find(value => value.id === item.exerciseId)!.name);row.dataset.repSide=item.repSide??'';if(item.repSide){const hint=document.createElement('p');hint.textContent=`Conteo del plan: ${setMeasurement(item)}. Revisa la cantidad y la modalidad realizadas antes de confirmar.`;row.append(hint);}
      const checkLabel = document.createElement('label'); checkLabel.className = 'hub-check';
      const check = document.createElement('input'); check.type = 'checkbox'; check.name = 'completed'; check.checked = false;
      checkLabel.append(check, document.createTextNode(catalogue.find(value => value.id === item.exerciseId)!.name)); row.append(checkLabel);
      for (const [key, title, value, max] of [['sets', 'Series realizadas', item.sets, 50], [item.durationSeconds!==undefined?'durationSeconds':'reps', item.durationSeconds!==undefined?'Duración realizada por serie (segundos)':'Repeticiones realizadas', item.durationSeconds??item.reps, item.durationSeconds!==undefined?3600:100], ['loadKg', 'Carga en kg', 0, 1000]] as const) {
        const label = document.createElement('label'); label.textContent = title;
        const input = document.createElement('input'); input.type = 'number'; input.name = key; input.value = String(value); input.min = key === 'loadKg' ? '0' : '1'; input.max = String(max); input.step = key === 'loadKg' ? 'any' : '1'; input.inputMode = key === 'loadKg' ? 'decimal' : 'numeric'; input.required = true;
        label.append(input); row.append(label);
      }
      if(isUnilateralExercise(item.exerciseId))void import('./rep-side-control').then(({createRepSideControl})=>{if(row.isConnected)row.append(createRepSideControl(item.repSide,value=>{row.dataset.repSide=value??'';recordReferences.forEach(ref=>{ref.invalidate();ref.refresh();});}));}).catch(()=>{row.title='No se pudo cargar el conteo por lado. Se conserva el conteo del plan.';});
      void import('./record-reference').then(({createRecordReference})=>{if(row.isConnected)recordReferences.push(createRecordReference(row,item.exerciseId,catalogue.find(value=>value.id===item.exerciseId)!.name,()=>training.data.sessions,()=>date.value,catalogue.map(exercise=>exercise.id)));}).catch(()=>{if(row.isConnected){const note=document.createElement('p');note.textContent='Valores anteriores no disponibles. Puedes registrar manualmente.';row.append(note);}});
      return row;
    }));
  }
  date.addEventListener('change', () => recordReferences.forEach(reference => { reference.invalidate(); reference.refresh(); }));
  workoutSelect.addEventListener('change', renderLog);
  log.addEventListener('submit', event => {
    event.preventDefault();
    const choice = sessionChoices.find(choice => choice.key === workoutSelect.value);
    if (!choice) return;
    const items = [...log.querySelectorAll<HTMLElement>('[data-exercise-id]')].filter(row => row.querySelector<HTMLInputElement>('input[type="checkbox"]')!.checked).map(row => ({
      exerciseId: row.dataset.exerciseId!,
      sets: row.querySelector<HTMLInputElement>('input[name="sets"]')!.valueAsNumber,
      reps: row.querySelector<HTMLInputElement>('input[name="reps"]')?.valueAsNumber??0,
      loadKg: row.querySelector<HTMLInputElement>('input[name="loadKg"]')!.valueAsNumber,
      ...(row.dataset.repSide&&{setDetails:Array.from({length:row.querySelector<HTMLInputElement>('input[name="sets"]')!.valueAsNumber},()=>({repSide:row.dataset.repSide as import('../types/training').RepSide,reps:row.querySelector<HTMLInputElement>('input[name="reps"]')!.valueAsNumber,loadKg:row.querySelector<HTMLInputElement>('input[name="loadKg"]')!.valueAsNumber,kind:'work' as const}))}),
      ...(row.querySelector<HTMLInputElement>('input[name="durationSeconds"]')&&{setDetails:Array.from({length:row.querySelector<HTMLInputElement>('input[name="sets"]')!.valueAsNumber},()=>({reps:0,durationSeconds:row.querySelector<HTMLInputElement>('input[name="durationSeconds"]')!.valueAsNumber,loadKg:row.querySelector<HTMLInputElement>('input[name="loadKg"]')!.valueAsNumber,kind:'work' as const}))}),
    }));
    const session: Session = { id: crypto.randomUUID(), date: date.value, name: choice.name.slice(0, 60), minutes: Number(field(log, 'minutes').value), items };
    if (!training.logWorkout(session)) { logStatus.textContent = training.warning || 'Marca al menos un ejercicio completado y revisa fecha, duración y valores.'; logStatus.focus(); return; }
    logStatus.textContent = training.warning || 'Entrenamiento registrado.';
    logStatus.focus();
    renderLog(); refresh();
  });
  let exporting = false;
  const exportButton = container.querySelector<HTMLButtonElement>('.hub-export')!;
  exportButton.addEventListener('click', async () => {
    if (exporting) return;
    exporting = true; exportButton.setAttribute('aria-busy', 'true');
    const status = container.querySelector<HTMLElement>('.hub-export-status')!;
    status.textContent = 'Preparando copia de perfil y sesiones…';
    let url: string | undefined;
    try {
      const { prepareTrainingExport } = await import('../services/training-export');
      const result = prepareTrainingExport(training.readable, training.data, catalogue.map(ex => ex.id));
      if (!result.ok) {
        status.textContent = result.reason === 'oversized' ? 'La copia supera los 16 MB admitidos al importar este formato. No se descargó ni truncó ningún dato. Usa Datos y respaldo para la copia integral por partes; si no cabe, conserva los originales.' : 'No se pudo leer o validar el perfil y el historial completos. No se descargó una copia vacía o parcial. Conserva esta visita y descarga los originales en Datos y respaldo.';
        return;
      }
      url = URL.createObjectURL(new Blob([result.text], { type: 'application/json' }));
      const link = document.createElement('a'); link.href = url; link.download = `fitfinder-entrenamiento-${localDate()}.json`;
      document.body.append(link); try { link.click(); } finally { link.remove(); }
      const objectUrl = url; setTimeout(() => URL.revokeObjectURL(objectUrl), 1000); url = undefined;
      status.textContent = `Descarga de perfil y sesiones iniciada: ${result.sessions} ${result.sessions === 1 ? 'sesión' : 'sesiones'}. Es una copia de esta visita; consérvala en un lugar privado.`;
    } catch {
      status.textContent = 'No pudimos preparar la copia completa. No se truncaron datos. Conserva esta visita y usa Datos y respaldo para recuperar los originales o reintentar.';
    } finally {
      if (url) URL.revokeObjectURL(url);
      exporting = false; exportButton.removeAttribute('aria-busy');
      if (document.activeElement === exportButton) { status.focus(); status.scrollIntoView({ block: 'center' }); }
    }
  });
  let importer: Promise<ReturnType<typeof import('./training-import-review')['createTrainingImportReview']>> | undefined;
  let importRequest = 0;
  container.querySelector<HTMLInputElement>('.hub-import')!.addEventListener('change', async event => {
    const input = event.target as HTMLInputElement, file = input.files?.[0], request = ++importRequest;
    const importStatus = container.querySelector<HTMLElement>('.hub-import-status')!;
    if (!file && !importer) return;
    importStatus.textContent = 'Abriendo revisión de importación…';
    try {
      importer ??= import('./training-import-review').then(({ createTrainingImportReview }) => {
        const host = document.createElement('div'); importStatus.after(host);
        return createTrainingImportReview(host, input, importStatus, training, catalogue.map(ex => ex.id), () => { fillProfile(); refresh(); });
      }).catch(error => { importer = undefined; throw error; });
      const panel = await importer; if (request !== importRequest) return;
      await panel.select(file);
    } catch { if (request === importRequest) { importStatus.textContent = 'No pudimos abrir la revisión. Vuelve a seleccionar el archivo para reintentar. No se añadió ningún dato.'; input.value = ''; } }
  });
  let deleteReview: Promise<ReturnType<typeof import('./training-delete-review')['createTrainingDeleteReview']>> | undefined;
  let openingDelete = false;
  const deleteControl = container.querySelector<HTMLButtonElement>('.hub-delete')!;
  deleteControl.addEventListener('click', async () => {
    if (openingDelete) return;
    openingDelete = true; deleteControl.setAttribute('aria-busy', 'true');
    const status = container.querySelector<HTMLElement>('.hub-delete-status')!;
    status.textContent = 'Abriendo revisión del borrado…';
    try {
      deleteReview ??= import('./training-delete-review').then(({ createTrainingDeleteReview }) => createTrainingDeleteReview(container.querySelector<HTMLElement>('.hub-delete-review-host')!, deleteControl, status, training, () => { fillProfile(); refresh(); })).catch(error => { deleteReview = undefined; throw error; });
      const panel = await deleteReview; panel.open(); status.textContent = 'Revisa el alcance. Todavía no se borró ningún dato.';
    } catch { status.textContent = 'No pudimos abrir la revisión. Vuelve a intentarlo. No se borró ningún dato.'; }
    finally { openingDelete = false; deleteControl.removeAttribute('aria-busy'); }
  });
  function refresh(): void {
    firstSession.hidden = !training.readable || training.data.sessions.length > 0;
    const first = !firstSession.hidden;
    recordButton.className = first ? 'secondary-button' : 'primary-button';
    const parent = first ? shortcuts : next;
    if (recordButton.parentElement !== parent) parent.append(recordButton);
    const preferencesKey = JSON.stringify(training.data.preferences);
    if (preferencesKey !== renderedPreferences) { fillProfile(); renderedPreferences = preferencesKey; }
    refreshProgress();
    refreshBody();
    const analysis = analyzeProgress(training.data.sessions);
    container.querySelector('.hub-coach')!.textContent = first && !training.data.preferences?.precaution ? 'Puedes empezar sin crear una rutina ni completar un perfil. Elige ejercicios que conozcas y revisa sus valores antes de entrenar.' : coachMessage(training.data.sessions, training.data.preferences);
    const routineCount = routines.list.length;
    const stats = [[routineCount, 'Rutinas guardadas'], [favoriteCount(), 'Tus favoritos'], [analysis.sessions, 'Sesiones registradas'], [analysis.minutes, 'Minutos de actividad']] as const;
    container.querySelector('.hub-metrics')!.replaceChildren(...stats.map(([value, label]) => {
      const card = document.createElement('p');
      const number = document.createElement('strong'); number.textContent = String(value);
      const caption = document.createElement('span'); caption.textContent = label;
      card.append(number, caption); return card;
    }));
    const week = container.querySelector('.hub-week')!;
    const todayDate = localDate();
    const schedule = weeklySchedule(routines.list, todayDate);
    const today = schedule.find(row => row.date === todayDate)!;
    const planned = today.groups;
    container.querySelector('.hub-today')!.textContent = planned.length
      ? `En tus planes para hoy, ${routineDateLabel(todayDate)}: ${planned.map(group => `${group.name} / ${group.routineName} · ${group.estimatedMinutes} min estimados`).join(' · ')}.`
      : first ? 'Preparar no inicia el reloj ni añade actividad al historial.' : 'Hoy no tienes una sesión planificada. Puedes preparar una propuesta o consultar tus rutinas.';
    week.replaceChildren(...schedule.map(({ day, date, groups }) => {
      const row = document.createElement('p');
      row.textContent = `${day} · ${routineDateLabel(date)} · ${groups.length ? groups.map(group => `${group.routineName} / ${group.name}${group.scheduledDate ? '' : ' (sin fecha, plan semanal)'}`).join(' · ') : 'Sin sesión planificada'}`; return row;
    }));
    history.render(training.data.sessions);
    if (diary.open) diaryPanel?.render(training.data.sessions, training.warning);
    recordReferences.forEach(reference => reference.refresh());
    const previous = workoutSelect.value;
    sessionChoices = routines.list.filter(routine => !routine.isTemplate).flatMap(routine => [
      ...(routine.items.length ? [{ key: JSON.stringify([routine.id]), name: routine.name, items: routine.items }] : []),
      ...(routine.groups ?? []).filter(group => group.items.length).map(group => ({ key: JSON.stringify([routine.id, group.id]), name: `${routine.name} / ${group.day} · ${group.name}${group.scheduledDate ? ` · ${routineDateLabel(group.scheduledDate)}` : ''}`, items: group.items, scheduledDate: group.scheduledDate })),
    ]);
    workoutSelect.replaceChildren(new Option('Elige una sesión', ''), ...sessionChoices.map(choice => new Option(choice.name, choice.key)));
    if (sessionChoices.some(choice => choice.key === previous)) workoutSelect.value = previous;
    date.max = todayDate;
    updateLogPlan();
    log.querySelector<HTMLButtonElement>('button[type="submit"]')!.disabled = !sessionChoices.length;
    if (!workoutSelect.value) { log.querySelector('.hub-log-items')!.replaceChildren(); recordReferences = []; }
    if (training.warning) feedback.textContent = training.warning;
  }
  const next = container.querySelector('.hub-next')!;
  const logPanel = log.closest('details')!; logPanel.classList.add('hub-record');
  const profilePanel = profile.closest('details')!;
  const generatorPanel = generate.closest('details')!;
  const historyPanel = container.querySelector('.hub-progress')!.closest('section')!; historyPanel.classList.add('hub-history');
  const week = container.querySelector('.hub-week')!;
  metricsNote.before(next);
  const recordButton = shortcuts.querySelector<HTMLButtonElement>('.primary-button')!;
  const firstSession = document.createElement('a'); firstSession.href = '#live-workout'; firstSession.className = 'primary-button'; firstSession.textContent = 'Preparar mi primera sesión'; next.append(firstSession, recordButton);
  shortcuts.after(logPanel); logPanel.after(week);
  generatorPanel.remove(); profilePanel.remove();
  historyPanel.after(generatorPanel); generatorPanel.after(profilePanel);
  const progressShortcut = document.createElement('button'); progressShortcut.type = 'button'; progressShortcut.className = 'secondary-button'; progressShortcut.textContent = 'Ver Progress';
  progressShortcut.addEventListener('click', () => { const heading = progressHost.querySelector<HTMLElement>('h2') ?? progressHost; heading.tabIndex = -1; heading.scrollIntoView({ block: 'start' }); heading.focus({ preventScroll: true }); }); shortcuts.append(progressShortcut);
  return { refresh, openHistory, openBody: (group: MuscleGroup) => { if (bodyCenter) bodyCenter.select(group, '30'); else { pendingBodyGroup = group; refreshBody(); } } };
}
