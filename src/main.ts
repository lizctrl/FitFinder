import { configureVisualModel, VISUAL_MODEL_EVENT } from './services/visual-model';
import { createVisualModelSelector } from './components/visual-model-selector';
import { loadExerciseContent } from './services/exercise-content';
import { movementPatterns } from './data/exercise-metadata';
import { protectPendingExit } from './services/pending-exit';
import type { LivePreparation } from './types/live-workout';
import { createMuscleMap } from './components/muscle-map';
import { createTrainingHub } from './components/training-hub';
import { createTraining } from './state/training';
import { createIcons, Dumbbell, ArrowUpRight, Search, LayoutGrid, Focus, SlidersHorizontal, RotateCcw, MoveUpRight, Leaf, Heart, House, Layers, Sparkles, ArrowRight, List, Settings2 } from 'lucide';
import { isSearchShortcut } from './keyboard';
import { initializeWriteAccess, writeAccessReady } from './services/write-access';
import { createWriteAccessPanel } from './components/write-access-panel';
import { createRoutines } from './state/routines';
import { createFavorites } from './state/favorites';
import { exercises } from './data/catalog-index';
import { exerciseCard } from './components/exercise-card';
import { filtersMarkup } from './components/filters';
import { filterExercises } from './filter-exercises';
import type { ExerciseFilters, MuscleGroup } from './types/exercise';
import './styles/main.css';
import './styles/premium.css';
import './styles/progress.css';
import './styles/body.css';

const icons = { Dumbbell, ArrowUpRight, Search, LayoutGrid, Focus, SlidersHorizontal, RotateCcw, MoveUpRight, Leaf, Heart, House, Layers, Sparkles, ArrowRight, List, Settings2 };
const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('No se encontró el contenedor de FitFinder.');
app.innerHTML = `
  <a class="skip-link" href="#main-content">Saltar al contenido principal</a>
  <header class="site-header"><div class="header-inner">
    <a href="#catalog" class="brand" aria-label="FitFinder, inicio"><span class="brand-symbol"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 30V10h13v5h-8v4h7v5h-7v6zM24 30V10h9v5h-4v4h4v5h-4v6z" fill="currentColor"/></svg></span>Fit<span>Finder</span><span class="brand-dot">.</span></a>
    <p class="sidebar-caption">TU ESPACIO DE MOVIMIENTO</p>
    <nav aria-label="Navegación principal">
      <a class="nav-link current" href="#catalog" data-view="exercises" aria-current="page"><i data-lucide="search" aria-hidden="true"></i><span>Explorar</span></a>
      <a class="nav-link" href="#routines" data-view="routines"><i data-lucide="layers" aria-hidden="true"></i><span>Mis rutinas</span></a>
      <a class="nav-link" href="#assistant" data-view="assistant"><i data-lucide="sparkles" aria-hidden="true"></i><span>Asistente</span></a>
      <a class="nav-link" href="#favorites" data-view="favorites"><i data-lucide="heart" aria-hidden="true"></i><span>Favoritos</span><span id="favorite-count" class="favorite-count">0</span></a>
      <a class="nav-link" href="#home" data-view="home"><i data-lucide="house" aria-hidden="true"></i><span>Mi espacio</span></a>
    </nav>
    <div class="sidebar-bottom"><span class="sidebar-mark">F<span>F</span></span><p>Tu ritmo.<br><strong>Tu progreso.</strong></p><a href="#backups"><i data-lucide="settings-2" aria-hidden="true"></i> Datos y respaldo</a></div>
  </div></header>
  <div class="workspace-header"><div class="workspace-path"><span>FITFINDER</span><span aria-hidden="true">/</span><strong id="workspace-location">Explorar</strong></div><div class="workspace-actions"><span class="local-status"><span></span>Tu entrenamiento, a tu ritmo</span><a href="#home" class="workspace-profile" aria-label="Abrir mi espacio"><i data-lucide="house" aria-hidden="true"></i></a></div></div>
  <main id="main-content" tabindex="-1">
    <section class="hero hero-editorial" aria-labelledby="hero-title">
      <div class="hero-copy"><span class="eyebrow"><span></span> HECHO PARA TU FORMA DE ENTRENAR</span>
      <h1 id="hero-title">Tu siguiente<br><em>movimiento.</em></h1>
      <p>Entrena con intención.<br>Encuentra tu enfoque y hazlo tuyo.</p>
      <div class="hero-actions"><a href="#catalog" class="primary-button">Buscar un ejercicio <i data-lucide="arrow-right" aria-hidden="true"></i></a><a href="#home" class="hero-link">Mi entrenamiento <i data-lucide="arrow-up-right" aria-hidden="true"></i></a></div>
      <div class="hero-footnote"><span>${exercises.filter(exercise=>exercise.illustration).length}</span><p>movimientos<br>ilustrados</p><span class="hero-footnote-divider"></span><span>${String(new Set(exercises.map(exercise=>exercise.muscleGroup)).size).padStart(2,'0')}</span><p>grupos<br>musculares</p></div></div>
      <figure class="hero-visual"><div class="hero-image-top"><span>LA FUERZA EMPIEZA AQUÍ</span><span class="hero-index">01 — ${exercises.length}</span></div><picture><img src="/images/brand/training-editorial.webp" alt="" width="1280" height="854" fetchpriority="high" /></picture><figcaption class="hero-image-caption"><span><small>CONOCE EL MOVIMIENTO</small><strong>Sentadilla</strong></span><button type="button" class="hero-exercise-open" aria-label="Ver ejercicio destacado: Sentadilla">Ver ejercicio <i data-lucide="arrow-up-right" aria-hidden="true"></i></button></figcaption></figure>
    </section>
    <p id="save-warning" class="save-warning" role="status" aria-live="polite" hidden></p>
    <p id="favorite-feedback" class="sr-only" role="status" aria-live="polite"></p>
    <section id="live-workout" aria-labelledby="live-title" hidden></section>
    <section id="home" aria-labelledby="hub-title" hidden></section>
    <section id="assistant" aria-labelledby="assistant-page-title" hidden><div class="section-heading"><div><span class="eyebrow muted">UN POCO DE CONTEXTO. UN PLAN MÁS TUYO.</span><h1 id="assistant-page-title" tabindex="-1">Encuentra tu enfoque<span>.</span></h1><p class="section-subtitle">Cuéntanos qué quieres trabajar y elige los movimientos que van contigo.</p></div></div><div id="assistant-content"></div></section>
    <section id="catalog" tabindex="-1" class="catalog" aria-labelledby="catalog-title">
      <div class="section-heading explore-intro"><div><span class="eyebrow muted">TU BIBLIOTECA DE MOVIMIENTO</span><h2 id="catalog-title">Elige dónde empezar<span>.</span></h2><p class="section-subtitle" id="catalog-subtitle">Explora por grupo muscular o encuentra tu próximo ejercicio.</p></div><span class="catalog-total"><span>LA TÉCNICA EMPIEZA POR CONOCERLA</span><i data-lucide="move-up-right" aria-hidden="true"></i></span></div>
      ${filtersMarkup(exercises)}
      <div id="muscle-map-container"></div>
      <div class="results-bar"><p id="result-count" role="status" aria-live="polite" aria-atomic="true"></p><button id="reset" type="button" class="reset-button" hidden><i data-lucide="rotate-ccw" aria-hidden="true"></i> Limpiar filtros</button><div class="catalog-controls"><span class="results-note" id="active-filter-count">Catálogo completo</span><div class="view-toggle" role="group" aria-label="Presentación de ejercicios"><button type="button" data-layout="grid" aria-label="Vista en cuadrícula" aria-pressed="true"><i data-lucide="layout-grid" aria-hidden="true"></i></button><button type="button" data-layout="list" aria-label="Vista en lista" aria-pressed="false"><i data-lucide="list" aria-hidden="true"></i></button></div></div></div>
      <div id="exercise-grid" class="exercise-grid"></div>
      <div id="empty-state" class="empty-state" hidden><i data-lucide="search" aria-hidden="true"></i><h3 id="empty-state-title">No encontramos ese movimiento</h3><p>Prueba otro nombre o cambia los filtros para seguir explorando.</p><button id="empty-reset" class="primary-button" type="button">Ver todos los ejercicios</button></div>
    </section>
    <section id="routines" class="routines-section" aria-labelledby="routines-title" hidden></section>
    <section id="backups" aria-label="Copias de seguridad"></section>
    <aside class="bottom-note"><span class="note-icon"><i data-lucide="leaf" aria-hidden="true"></i></span><div><strong>El mejor entrenamiento empieza con un movimiento.</strong><p>Explora a tu ritmo y encuentra lo que funciona para ti.</p></div><span class="note-number">01 / EXPLORA</span></aside>
  </main>
  <footer><span class="footer-brand">FitFinder<span>.</span></span><span>Muévete con intención.</span><span>Explora. Entrena. Evoluciona.</span></footer>`;

document.querySelector<HTMLAnchorElement>('.skip-link')!.addEventListener('click', event => {
  event.preventDefault();
  const content = document.querySelector<HTMLElement>('#main-content')!;
  content.focus({ preventScroll: true });
  content.scrollIntoView({ block: 'start' });
});

initializeWriteAccess();
createWriteAccessPanel(() => hasPendingData());
const favorites = createFavorites(exercises.map(exercise => exercise.id));
const routines = createRoutines(exercises.map(exercise => exercise.id));
const training = createTraining(exercises.map(exercise => exercise.id));
configureVisualModel(()=>training.visualModel,value=>training.saveVisualModel(value));
const viewFromHash = (): string => location.hash === '#live-workout' ? 'live' : location.hash === '#assistant' ? 'assistant' : location.hash === '#backups' ? 'home' : location.hash === '#home' ? 'home' : location.hash === '#routines' ? 'routines' : location.hash === '#favorites' ? 'favorites' : 'exercises';
let currentView = viewFromHash();
let detailChanged = false;
type DetailPanel = ReturnType<typeof import('./components/exercise-detail')['createExerciseDetail']>;
let detailPanel: DetailPanel | undefined;
let detailLoading: Promise<DetailPanel> | undefined;
let detailRequest = 0;
const detail = {
  get isOpen() { return detailPanel?.isOpen ?? false; },
  close() { detailRequest++; document.querySelector<HTMLElement>('#favorite-feedback')!.textContent=''; detailPanel?.close(); },
  open(exercise: typeof exercises[number], opener: HTMLButtonElement) {
    const request = ++detailRequest;
    const status = document.querySelector<HTMLElement>('#favorite-feedback')!;
    status.textContent = `Cargando ficha de ${exercise.name}…`;
    void Promise.all([loadDetail(), loadExerciseContent(exercise.id)]).then(([panel, content]) => { if(request === detailRequest && opener.isConnected){ status.textContent=''; const warning=document.querySelector<HTMLElement>('#save-warning')!; if(warning.textContent?.startsWith('No se pudo cargar el detalle.')) { warning.hidden=true; warning.textContent=''; showWarning(); } panel.open(content,opener); } }).catch(() => {
      if(request!==detailRequest)return;
      status.textContent='';
      const feedback=document.querySelector<HTMLParagraphElement>('#save-warning')!;
      feedback.textContent='No se pudo cargar el detalle. Revisa la conexión y vuelve a pulsar el ejercicio para reintentar.';feedback.hidden=false;
      if(opener.isConnected)opener.focus();
    });
  },
};
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!detail.isOpen)detail.close();});
function loadDetail(): Promise<DetailPanel> {
  return detailLoading ??= import('./components/exercise-detail').then(({createExerciseDetail}) => {
detailPanel = createExerciseDetail(app!, {
  has: favorites.has,
  toggle: toggleFavorite,
  warning: () => favorites.warning,
  onClose: (id, opener) => {
    const fromBody = !!opener?.closest('.body-intelligence');
    if (detailChanged) { render(); detailChanged = false; }
    if (currentView === 'live' && opener?.isConnected) return opener;
    if (fromBody && currentView === 'home') {
      const replacement = document.querySelector<HTMLButtonElement>(`.body-intelligence button[data-body-detail="${id}"]`);
      if (!replacement) document.querySelector<HTMLHeadingElement>('#body-title')!.focus({ preventScroll: true });
      return replacement;
    }
    if (opener?.classList.contains('hero-exercise-open') && !document.querySelector<HTMLElement>('.hero')!.hidden) return opener;
    if (currentView === 'routines') {
      routineView.render();
      const replacement = [...document.querySelectorAll<HTMLButtonElement>('[data-routine-exercise-id]')].find(button => button.dataset.routineExerciseId === opener?.dataset.routineExerciseId);
      if (!replacement) document.querySelector<HTMLHeadingElement>('#routines-title')!.focus({ preventScroll: true });
      return replacement ?? null;
    }
    const selector = opener?.dataset.addExerciseId ? `[data-add-exercise-id="${id}"]` : `[data-detail-id="${id}"]`;
    const replacement = grid.querySelector<HTMLButtonElement>(selector);
    if (!replacement) document.querySelector<HTMLHeadingElement>('#catalog-title')!.focus({ preventScroll: true });
    return replacement;
  },
}, routines, () => {
  showWarning();
});
return detailPanel!;
  }).catch(error => { detailLoading=undefined;throw error; });
}
const highlightedExercise = document.querySelector<HTMLButtonElement>('.hero-exercise-open')!;
highlightedExercise.addEventListener('click', () => detail.open(exercises[0], highlightedExercise));
const routineSection = document.querySelector<HTMLElement>('#routines')!;
let loadedRoutines: ReturnType<typeof import('./components/routines-view')['createRoutinesView']> | undefined;
let routinesLoading: Promise<NonNullable<typeof loadedRoutines>> | undefined;
function loadRoutines() {
  return routinesLoading ??= import('./components/routines-view').then(({createRoutinesView}) => {
    loadedRoutines = createRoutinesView(routineSection,routines,exercises,showWarning,detail.open,prepareLive,()=>training.data.sessions); return loadedRoutines;
  }).catch(error=>{routinesLoading=undefined;routineSection.textContent='No pudimos abrir tus rutinas. Vuelve a entrar para reintentar.';throw error;});
}
const routineView = { render: (...args: Parameters<NonNullable<typeof loadedRoutines>['render']>) => {
  if(loadedRoutines)loadedRoutines.render(...args);else void loadRoutines().then(view=>view.render(...args)).catch(()=>{});
} };

document.querySelector('.filter-panel')!.before(createVisualModelSelector('Biblioteca'));
const pattern=document.createElement('select');pattern.id='movement-pattern';pattern.setAttribute('aria-label','Patrón de movimiento');pattern.add(new Option('Todos los patrones',''));for(const value of movementPatterns)pattern.add(new Option(value,value));const patternLabel=document.createElement('label');patternLabel.textContent='Patrón de movimiento';patternLabel.append(pattern);document.querySelector('.filter-selects')!.append(patternLabel);pattern.addEventListener('change',render);
const search = document.querySelector<HTMLInputElement>('#search')!;
const muscle = document.querySelector<HTMLSelectElement>('#muscle')!;
const difficulty = document.querySelector<HTMLSelectElement>('#difficulty')!;
const equipment = document.querySelector<HTMLSelectElement>('#equipment')!;
const reset = document.querySelector<HTMLButtonElement>('#reset')!;
const grid = document.querySelector<HTMLDivElement>('#exercise-grid')!;
const empty = document.querySelector<HTMLDivElement>('#empty-state')!;
const count = document.querySelector<HTMLParagraphElement>('#result-count')!;
const categories = document.querySelectorAll<HTMLButtonElement>('[data-group]');
const selectedMuscles = new Set<MuscleGroup>();
const muscleMap = createMuscleMap(exercises, toggleMuscle);
document.querySelector('#muscle-map-container')!.append(muscleMap.panel);
const transfer = document.createElement('div');
document.querySelector('#backups')!.append(transfer);
transfer.innerHTML = '<details class="backup-panel"><summary><span>Tu progreso, contigo</span><span class="backup-summary-action">Copias de seguridad</span></summary><p role="status">Abre para gestionar tus respaldos.</p></details>';
let backupLoading = false;
let backupPanel: ReturnType<typeof import('./components/backup-panel')['createBackupPanel']> | undefined;
const openBackup = () => {
  if (backupLoading || !transfer.querySelector('details')?.open) return;
  backupLoading = true;
  transfer.querySelector('p')!.textContent = 'Cargando respaldos…';
  void import('./components/backup-panel').then(({ createBackupPanel }) => {
    const open = transfer.querySelector('details')!.open;
    const focused = transfer.contains(document.activeElement);
    backupPanel = createBackupPanel(transfer, favorites, routines, exercises.map(exercise => exercise.id), render, training);
    transfer.querySelector('details')!.open = open;
    if (focused) transfer.querySelector<HTMLElement>('summary')!.focus();
  }).catch(() => { backupLoading = false; transfer.querySelector('p')!.textContent = 'No pudimos abrir los respaldos. Cierra y vuelve a abrir para reintentar.'; });
};
transfer.querySelector('details')!.addEventListener('toggle', openBackup);

document.querySelector('#backups')!.append(createVisualModelSelector('Configuración'));
const hub = createTrainingHub(document.querySelector<HTMLElement>('#home')!, exercises, training, routines, () => favorites.size, render, {
  detail: (exercise, opener) => detail.open(exercise, opener),
  navigate: (target, group, selectedEquipment, exerciseId) => {
    const apply = () => {
      if (target === 'catalog') {
        selectedMuscles.clear(); selectedMuscles.add(group); muscle.value = group;
        pattern.value=''; search.value = difficulty.value = ''; equipment.value = selectedEquipment; render();
        document.querySelector<HTMLElement>('#catalog-title')!.focus();
      } else if (target === 'assistant') {
        const request=++assistantRequest;
        void loadAssistant().then(panel=>{if(!panel||request!==assistantRequest||currentView!=='assistant')return;
        const form = document.querySelector<HTMLFormElement>('.assistant-search')!;
        (form.elements.namedItem('query') as HTMLInputElement).value = '';
        (form.elements.namedItem('muscle') as HTMLSelectElement).value = group;
        (form.elements.namedItem('equipment') as HTMLSelectElement).value = selectedEquipment;
        (form.elements.namedItem('difficulty') as HTMLSelectElement).value = '';
        form.requestSubmit(); form.querySelector<HTMLInputElement>('input')!.focus();
        });
      } else {
        void loadRoutines().then(()=>{if(currentView!=='routines')return;loadedRoutines!.render();
          const exercise = exercises.find(value => value.id === exerciseId);
        const palette = document.querySelector<HTMLInputElement>('#routine-exercise-search')!;
        palette.value = exercise?.name ?? ''; palette.dispatchEvent(new Event('input'));
        const control = [...document.querySelectorAll<HTMLButtonElement>('.routine-palette button[data-exercise]')].find(button => button.dataset.exercise === exerciseId);
        if (control) { if (control.getAttribute('aria-pressed') !== 'true') control.click(); control.focus(); }
        else palette.focus();
        }).catch(()=>{});
      }
    };
    const hash = '#' + target;
    if (location.hash === hash) { syncView(); apply(); }
    else { window.addEventListener('hashchange', apply, { once: true }); location.hash = hash; }
  },
}, async id => { location.hash = 'live-workout'; await loadLive(); livePanel?.openReplay(id); });

let livePanel: ReturnType<typeof import('./components/live-workout')['createLiveWorkoutPanel']> | undefined;
const hasPendingData = () => favorites.hasUnsavedChanges || routines.hasUnsavedChanges || training.hasUnsavedChanges || !!livePanel?.store.hasUnsavedChanges;
protectPendingExit(window, hasPendingData);
let liveLoading: Promise<void> | undefined;
function loadLive(): Promise<void> {
  if (livePanel) return Promise.resolve();
  if (liveLoading) return liveLoading;
  const host = document.querySelector<HTMLElement>('#live-workout')!;
  host.textContent = 'Cargando tu entrenamiento…';
  liveLoading = import('./components/live-workout').then(async ({ createLiveWorkoutPanel }) => {
    await writeAccessReady();
    host.replaceChildren();
    livePanel = createLiveWorkoutPanel(host, exercises, training, routines, render, detail.open, (exercise, mode) => {
      const explore = () => { if(mode === 'history') hub.openHistory(exercise.id); else hub.openBody(exercise.muscleGroup); };
      if(location.hash === '#home') explore();
      else { window.addEventListener('hashchange', explore, {once:true}); location.hash='home'; }
    });
  }).catch(() => {
    host.replaceChildren(); const text = document.createElement('p'); text.textContent = 'No pudimos abrir el entrenamiento. Revisa tu conexión para cargar esta pantalla.';
    const retry = document.createElement('button'); retry.textContent = 'Reintentar entrenamiento'; retry.className = 'secondary-button'; retry.addEventListener('click', () => { void loadLive(); }); host.append(text, retry);
  }).finally(() => { liveLoading = undefined; });
  return liveLoading;
}
async function prepareLive(value: LivePreparation): Promise<void> {
  location.hash = 'live-workout'; await loadLive(); livePanel?.prepare(value);
}
const liveShortcut = document.createElement('a'); liveShortcut.href = '#live-workout'; liveShortcut.className = 'secondary-button'; liveShortcut.textContent = 'Entrenar en vivo';
document.querySelector('.hub-shortcuts')!.prepend(liveShortcut);
const offlineSettings = document.createElement('details'); offlineSettings.className = 'offline-settings';
offlineSettings.innerHTML = '<summary>Uso sin conexión y actualizaciones</summary><div class="offline-content"><p>Abre este panel para preparar la app.</p></div>';
document.querySelector('#backups')!.append(offlineSettings);
let offlinePanel: ReturnType<typeof import('./components/offline-panel')['createOfflinePanel']> | undefined;
let offlineLoading = false;
offlineSettings.addEventListener('toggle', () => {
  if (!offlineSettings.open || offlineLoading) return;
  if (offlinePanel) { offlinePanel.verify(); return; }
  offlineLoading = true;
  void import('./components/offline-panel').then(({ createOfflinePanel }) => { offlinePanel = createOfflinePanel(offlineSettings.querySelector<HTMLElement>('.offline-content')!, hasPendingData); }).catch(() => {
    const note = offlineSettings.querySelector('p'); if (note) note.textContent = 'No pudimos abrir esta opción. Conéctate y vuelve a cerrar y abrir el panel.';
  }).finally(() => { offlineLoading = false; });
});
type AssistantPanel = ReturnType<typeof import('./components/assistant-panel')['createAssistantPanel']>;
let assistant: AssistantPanel | undefined;
let assistantLoading: Promise<AssistantPanel | undefined> | undefined;
let assistantRequest = 0;
function loadAssistant(): Promise<AssistantPanel | undefined> {
  if (assistant) return Promise.resolve(assistant);
  if (assistantLoading) return assistantLoading;
  const host = document.querySelector<HTMLElement>('#assistant-content')!;
  const note = document.createElement('p'); note.setAttribute('role','status'); note.textContent = 'Cargando el asistente…';
  host.replaceChildren(note); host.setAttribute('aria-busy','true');
  assistantLoading = import('./components/assistant-panel').then(({createAssistantPanel}) => {
    assistant = createAssistantPanel(host, exercises, routines, render);
    if (currentView === 'assistant') host.querySelector<HTMLDetailsElement>('details')!.open = true;
    return assistant;
  }).catch(() => {
    assistantLoading = undefined;
    note.textContent = 'No pudimos abrir el asistente. Revisa la conexión o la descarga sin conexión y vuelve a intentarlo. Tus datos no cambiaron.';
    const retry = document.createElement('button'); retry.type='button'; retry.className='secondary-button'; retry.textContent='Reintentar carga del asistente';
    retry.addEventListener('click',()=>{const request=++assistantRequest;void loadAssistant().then(panel=>{if(panel&&request===assistantRequest&&currentView==='assistant')host.querySelector<HTMLInputElement>('.assistant-search input')?.focus();});});
    host.replaceChildren(note,retry); return undefined;
  }).finally(()=>host.setAttribute('aria-busy','false'));
  return assistantLoading;
}

function render(): void {
  backupPanel?.refresh();
  assistant?.refresh();
  muscleMap.sync(selectedMuscles);
  const inLive = currentView === 'live';
  document.querySelector<HTMLElement>('#live-workout')!.hidden = !inLive;
  if (inLive) void loadLive();
  const inHome = currentView === 'home';
  if (inHome) { hub.refresh(); offlinePanel?.refresh(); }
  document.querySelector<HTMLElement>('#home')!.hidden = !inHome;
  document.querySelector<HTMLElement>('.hero')!.hidden = currentView !== 'exercises';
  const inAssistant = currentView === 'assistant';
  document.querySelector<HTMLElement>('#assistant')!.hidden = !inAssistant;
  if (inAssistant) { if (assistant) document.querySelector<HTMLDetailsElement>('.assistant-panel')!.open = true; else void loadAssistant(); }
  document.querySelector<HTMLElement>('#backups')!.hidden = !inHome && currentView !== 'routines';
  const inRoutines = currentView === 'routines';
  document.title = `${inLive ? 'Entrenamiento en vivo' : inAssistant ? 'Asistente' : inHome ? 'Mi espacio' : inRoutines ? 'Rutinas' : currentView === 'favorites' ? 'Favoritos' : 'Ejercicios'} · FitFinder`;
  document.querySelector<HTMLElement>('#catalog')!.hidden = inRoutines || inHome || inAssistant || inLive;
  routineSection.hidden = !inRoutines;
  if (inRoutines) routineView.render();
  const filters: ExerciseFilters = {
    movementPattern:pattern.value as ExerciseFilters['movementPattern'],
    query: search.value,
    muscleGroup: muscle.value as ExerciseFilters['muscleGroup'],
    difficulty: difficulty.value as ExerciseFilters['difficulty'],
    equipment: equipment.value as ExerciseFilters['equipment'],
    muscleGroups: [...selectedMuscles],
  };
  const source = currentView === 'favorites' ? exercises.filter(exercise => favorites.has(exercise.id)) : exercises;
  const results = filterExercises(source, filters);
  grid.replaceChildren(...results.map(exercise => exerciseCard(exercise, exercises.indexOf(exercise), detail.open, favorites.has(exercise.id), () => toggleFavorite(exercise))));
  document.querySelector('#favorite-count')!.textContent = String(favorites.size);
  document.querySelector('#catalog-title')!.textContent = currentView === 'favorites' ? 'Los que van contigo.' : 'Elige dónde empezar.';
  document.querySelector('#catalog-subtitle')!.textContent = currentView === 'favorites' ? 'Tu selección de movimientos, siempre a mano.' : 'Explora por grupo muscular o encuentra tu próximo ejercicio.';
  document.querySelector('#workspace-location')!.textContent = ({ exercises: 'Explorar', routines: 'Mis rutinas', assistant: 'Asistente', favorites: 'Favoritos', home: 'Mi espacio', live: 'Entrenamiento en vivo' } as Record<string, string>)[currentView];
  document.querySelector('#catalog-title')!.setAttribute('tabindex', '-1');

  document.querySelectorAll<HTMLAnchorElement>('[data-view]').forEach(link => {
    const active = link.dataset.view === (currentView === 'live' ? 'home' : currentView);
    link.classList.toggle('current', active);
    if (active) link.setAttribute('aria-current', currentView === 'live' ? 'location' : 'page'); else link.removeAttribute('aria-current');
  });
  const noFavorites = currentView === 'favorites' && favorites.size === 0;
  empty.querySelector('#empty-state-title')!.textContent = noFavorites ? 'Tu selección empieza aquí' : 'No encontramos ese movimiento';
  empty.querySelector('p')!.textContent = noFavorites ? 'Guarda los ejercicios que te gusten con el corazón y vuelve a encontrarlos aquí.' : 'Prueba otro nombre o cambia los filtros para seguir explorando.';
  empty.querySelector('button')!.textContent = noFavorites ? 'Explorar ejercicios' : 'Limpiar filtros';
  setHeadingLevel(document.querySelector<HTMLHeadingElement>('#catalog-title')!, currentView === 'favorites' ? 1 : 2);
  document.querySelectorAll<HTMLHeadingElement>('#catalog h3, #catalog h2:not(#catalog-title)').forEach(heading => setHeadingLevel(heading, currentView === 'favorites' ? 2 : 3));
  muscle.options[0].textContent = selectedMuscles.size > 1 ? `${selectedMuscles.size} grupos seleccionados` : 'Todos los músculos';
  showWarning();
  count.textContent = `${results.length} ${results.length === 1 ? 'ejercicio disponible' : 'ejercicios disponibles'}`;
  empty.hidden = results.length > 0;
  const activeFilters = [filters.query, selectedMuscles.size > 0, filters.difficulty, filters.equipment, filters.movementPattern].filter(Boolean).length;
  reset.hidden = !activeFilters;
  document.querySelector('#active-filter-count')!.textContent = activeFilters ? `${activeFilters} ${activeFilters === 1 ? 'filtro activo' : 'filtros activos'}` : 'Catálogo completo';
  document.querySelector('#filter-toggle-label')!.textContent = activeFilters ? `Filtros · ${activeFilters}` : 'Filtros';
  categories.forEach(button => {
    const active = button.dataset.group ? selectedMuscles.has(button.dataset.group as MuscleGroup) : selectedMuscles.size === 0;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  window.dispatchEvent(new Event(VISUAL_MODEL_EVENT));
  createIcons({ icons });
}
function setHeadingLevel(heading: HTMLHeadingElement, level: 1 | 2 | 3): void {
  const tag = 'h' + level;
  if (heading.tagName.toLowerCase() === tag) return;
  const replacement = document.createElement(tag);
  for (const attribute of heading.attributes) replacement.setAttribute(attribute.name, attribute.value);
  replacement.append(...heading.childNodes);
  heading.replaceWith(replacement);
}
function showWarning(): void {
  const warning = document.querySelector<HTMLParagraphElement>('#save-warning')!;
  warning.textContent = [favorites.warning, routines.warning].filter(Boolean).join(' ');
  warning.hidden = !warning.textContent;
}
function toggleFavorite(exercise: typeof exercises[number]): void {
  const focused = document.activeElement;
  const index = focused instanceof HTMLButtonElement ? [...grid.querySelectorAll('[data-favorite-id]')].indexOf(focused) : -1;
  favorites.toggle(exercise.id);
  document.querySelector('#favorite-feedback')!.textContent = favorites.warning || `${exercise.name}: ${favorites.has(exercise.id) ? 'guardado en' : 'eliminado de'} favoritos.`;
  if (detail.isOpen) {
    detailChanged = true;
    showWarning();
    return;
  }
  render();
  if (index >= 0) {
    const buttons = grid.querySelectorAll<HTMLButtonElement>('[data-favorite-id]');
    const replacement = grid.querySelector<HTMLButtonElement>(`[data-favorite-id="${exercise.id}"]`) ?? buttons[Math.min(index, buttons.length - 1)];
    if (replacement) replacement.focus({ preventScroll: true });
    else document.querySelector<HTMLHeadingElement>('#catalog-title')!.focus({ preventScroll: true });
  }
}
function syncView(): void {
  const assistantEntry = ++assistantRequest;
  detail.close();
  currentView = viewFromHash();
  render();
  if (location.hash === '#live-workout') { void loadLive().then(() => { document.querySelector<HTMLElement>('#live-title')?.focus(); document.querySelector('#live-workout')!.scrollIntoView({block:'start'}); }); return; }
  if(currentView==='routines'){void loadRoutines().then(()=>{if(currentView==='routines')document.querySelector<HTMLElement>('#routines-title')?.focus({preventScroll:true});}).catch(()=>{});routineSection.scrollIntoView({block:'start'});return;}
  if (location.hash === '#assistant') {
    document.querySelector<HTMLElement>('#assistant')!.scrollIntoView({ block: 'start' });
    const heading = document.querySelector<HTMLElement>('#assistant-page-title')!; heading.focus({preventScroll:true});
    void loadAssistant().then(panel=>{if(panel&&assistantEntry===assistantRequest&&currentView==='assistant'&&document.activeElement===heading)document.querySelector<HTMLInputElement>('.assistant-search input')?.focus({preventScroll:true});});
    return;
  }
  if (location.hash === '#backups') { document.querySelector<HTMLDetailsElement>('#backups .backup-panel')!.open = true; document.querySelector('#backups')!.scrollIntoView({ block: 'start' }); return; }
  document.querySelector(currentView === 'home' ? '#home' : currentView === 'routines' ? '#routines' : '#catalog')!.scrollIntoView({ block: 'start' });
  document.querySelector<HTMLHeadingElement>(currentView === 'home' ? '#hub-title' : currentView === 'routines' ? '#routines-title' : '#catalog-title')!.focus({ preventScroll: true });
}
window.addEventListener('hashchange', syncView);
function clearFilters(): void {
  selectedMuscles.clear();
  pattern.value=''; search.value = muscle.value = difficulty.value = equipment.value = '';
  render();
  search.focus();
}
document.querySelectorAll<HTMLButtonElement>('[data-layout]').forEach(button => button.addEventListener('click', () => {
  const inList = button.dataset.layout === 'list';
  grid.classList.toggle('is-list', inList);
  document.querySelectorAll<HTMLButtonElement>('[data-layout]').forEach(control => control.setAttribute('aria-pressed', String(control === button)));
}));
document.querySelector<HTMLAnchorElement>('.hero-actions .primary-button')!.addEventListener('click', event => { event.preventDefault(); search.scrollIntoView({ block: 'center' }); search.focus({ preventScroll: true }); });
search.addEventListener('input', render);
muscle.addEventListener('change', () => {
  selectedMuscles.clear();
  if (muscle.value) selectedMuscles.add(muscle.value as MuscleGroup);
  render();
});
[difficulty, equipment].forEach(select => select.addEventListener('change', render));
function toggleMuscle(group: MuscleGroup | ''): void {
  if (!group) selectedMuscles.clear();
  else if (selectedMuscles.has(group)) selectedMuscles.delete(group);
  else selectedMuscles.add(group);
  muscle.value = selectedMuscles.size === 1 ? [...selectedMuscles][0] : '';
  render();
}
categories.forEach(button => button.addEventListener('click', () => toggleMuscle(button.dataset.group as MuscleGroup | '')));
reset.addEventListener('click', clearFilters);
document.querySelector('#empty-reset')!.addEventListener('click', () => {
  if (currentView === 'favorites' && favorites.size === 0) {
    selectedMuscles.clear();
    pattern.value=''; search.value = muscle.value = difficulty.value = equipment.value = '';
    location.hash = 'catalog';
  } else clearFilters();
});
document.addEventListener('keydown', event => {
  if (['exercises', 'favorites'].includes(currentView) && !detail.isOpen && isSearchShortcut(event) && !(event.target instanceof HTMLInputElement) && !(event.target instanceof HTMLSelectElement) && !(event.target instanceof HTMLTextAreaElement)) {
    event.preventDefault();
    search.focus();
  }
});
if (location.hash === '#backups' || location.hash === '#assistant') syncView();
else render();
