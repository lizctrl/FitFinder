import { blocksOfflineMaintenance } from '../offline/session-guard';
import './offline-panel.css';

interface OfflineStatus { version: string; bytes: number; ready: boolean; resources: number; windows: number }
function message(worker: ServiceWorker, type: string): Promise<OfflineStatus & { error?: string; activating?: boolean }> {
  return new Promise((resolve, reject) => {
    const channel = new MessageChannel();
    const timeout = window.setTimeout(() => { channel.port1.close(); reject(Error('worker timeout')); }, 15000);
    channel.port1.onmessage = event => { window.clearTimeout(timeout);channel.port1.close();resolve(event.data); };
    worker.postMessage({type},[channel.port2]);
  });
}
const ours = (reg: ServiceWorkerRegistration) => reg.scope===new URL('/',location.origin).href && [reg.active,reg.waiting,reg.installing].some(worker=>worker && new URL(worker.scriptURL).pathname==='/sw.js');
export function createOfflinePanel(container: HTMLElement, hasPendingChanges: () => boolean = () => false) {
  const protectedData = () => blocksOfflineMaintenance(hasPendingChanges());
  container.innerHTML=`<p>Prepara la biblioteca, tus rutinas, Mi espacio, el mapa, Progress y Live Workout para abrirlos y recargarlos sin red.</p>
    <p>La descarga guarda solo archivos de la app e ilustraciones. No envía tu perfil ni tus sesiones. El PDF ilustrado y el proveedor de IA requieren conexión; las fuentes externas usan una alternativa del dispositivo.</p>
    <p class="offline-connection"></p><p class="offline-state" role="status" aria-live="polite">Comprobando la descarga…</p>
    <div class="offline-actions"><button type="button" class="primary-button offline-prepare">Preparar uso sin conexión</button><button type="button" class="secondary-button offline-check">Buscar actualizaciones</button><button type="button" class="secondary-button offline-update" hidden>Actualizar y recargar FitFinder</button></div>
    <p class="offline-protection"></p><p class="offline-install-note">Si el navegador ofrece «Instalar» o «Añadir a pantalla de inicio», puedes usar esa opción. La disponibilidad depende del navegador. Preparar sin conexión funciona también en una pestaña.</p>
    <p>El navegador puede liberar esta descarga. Conserva tus <a href="#backups">respaldos de entrenamiento</a>: descargar la app no sustituye una copia de tus datos.</p>
    <details class="offline-remove"><summary>Eliminar descarga sin conexión</summary><p>Se quitarán los archivos descargados y el modo sin conexión. Tu perfil, rutinas y sesiones guardados en este navegador se conservan.</p><button type="button" class="secondary-button offline-delete">Confirmar eliminación de la descarga</button></details>`;
  const status=container.querySelector<HTMLElement>('.offline-state')!;
  const prepare=container.querySelector<HTMLButtonElement>('.offline-prepare')!;
  const check=container.querySelector<HTMLButtonElement>('.offline-check')!;
  const update=container.querySelector<HTMLButtonElement>('.offline-update')!;
  const remove=container.querySelector<HTMLButtonElement>('.offline-delete')!;
  const supported='serviceWorker' in navigator && 'caches' in window && window.isSecureContext;
  let registration:ServiceWorkerRegistration|undefined;let ready=false;let busy=false;let inspection=0;
  function refresh(){
    const protectedSession=protectedData();
    container.querySelector('.offline-connection')!.textContent=navigator.onLine?'Conexión disponible según el navegador.':'Sin conexión detectada.';
    container.querySelector('.offline-protection')!.textContent=protectedSession?'Hay cambios sin guardar, una sesión activa, una restauración pendiente, otra pestaña editora o datos protegidos. Resuelve su guardado antes de actualizar o eliminar la descarga. Puedes preparar la descarga, buscar actualizaciones y respaldar tus datos.':'Las actualizaciones se aplican solo cuando las confirmas. Se recargará esta pestaña; guarda cualquier formulario que estés editando.';
    prepare.disabled=busy||!supported||!navigator.onLine;check.disabled=busy||!supported||!navigator.onLine||!registration;
    update.hidden=!registration?.waiting;update.disabled=busy||protectedSession;
    remove.disabled=busy||!supported||protectedSession||!registration;
    prepare.textContent=busy?'Preparando…':ready?'Revisar descarga sin conexión':'Preparar uso sin conexión';
  }
  async function inspect(){
    if(!registration?.active)return;
    const sequence=++inspection;const value=await message(registration.active,'STATUS');
    if(sequence!==inspection)return;
    if(value.error)throw Error(value.error);
    ready=value.ready;
    status.textContent=ready?`Disponible sin conexión · ${value.resources} archivos · ${(value.bytes/1_000_000).toLocaleString('es',{maximumFractionDigits:1})} MB aproximadamente. Versión ${value.version}.`:'La descarga está incompleta. Conéctate y vuelve a prepararla; si hay una nueva versión, busca actualizaciones.';
    if(registration.waiting)status.textContent+=' Hay una actualización preparada; aplícala al terminar de entrenar.';
    refresh();
  }
  function watch(reg:ServiceWorkerRegistration){
    registration=reg;const observe=()=>{
      const installing=reg.installing;installing?.addEventListener('statechange',()=>{if(installing.state==='installed'||installing.state==='activated'){void inspect().catch(()=>{});refresh();}});
    };reg.addEventListener('updatefound',observe);observe();
  }
  async function installed(reg:ServiceWorkerRegistration){
    if(reg.waiting||reg.active&&!reg.installing)return;
    const installing=reg.installing;if(!installing)throw Error('missing installer');
    await new Promise<void>((resolve,reject)=>{
      const timeout=window.setTimeout(()=>{installing.removeEventListener('statechange',change);reject(Error('install timeout'));},45000);
      const change=()=>{if(installing.state==='activated'||installing.state==='installed'&&reg.active){window.clearTimeout(timeout);installing.removeEventListener('statechange',change);resolve();}else if(installing.state==='redundant'){window.clearTimeout(timeout);installing.removeEventListener('statechange',change);reject(Error('install failed'));}};
      installing.addEventListener('statechange',change);change();
    });
  }
  prepare.addEventListener('click',async()=>{
    busy=true;status.textContent='Descargando las pantallas e ilustraciones. Mantén esta pestaña abierta.';refresh();
    try{
      if(!registration?.active){watch(await navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}));await installed(registration!);}
      else if(registration.active){const value=await message(registration.active,'PREPARE');if(value.error)throw Error(value.error);}
      await inspect();
    }catch{status.textContent='No pudimos completar la descarga. Comprueba la conexión y el espacio disponible. Tus entrenamientos se conservan. Si hay una versión nueva, busca actualizaciones.';}
    finally{busy=false;refresh();}
  });
  check.addEventListener('click',async()=>{
    busy=true;refresh();status.textContent='Buscando una versión nueva…';
    try{await registration!.update();await installed(registration!);await inspect();if(!registration!.waiting)status.textContent+=' No hay una actualización pendiente.';}
    catch{status.textContent='No pudimos comprobar las actualizaciones. Puedes continuar con la versión actual.';}
    finally{busy=false;refresh();}
  });
  update.addEventListener('click',async()=>{
    if(protectedData()){refresh();return;}
    const waiting=registration?.waiting;if(!waiting)return;
    busy=true;refresh();
    try{
      const value=await message(waiting,'STATUS');
      if(!value.ready)throw Error('incomplete');
      if(value.windows>1){status.textContent='Cierra las otras pestañas de FitFinder antes de actualizar. No se recargó ninguna sesión.';return;}
      if(protectedData()){status.textContent='Los datos protegidos se conservan. Resuelve el guardado antes de actualizar.';return;}
      const activated=await message(waiting,'ACTIVATE');if(activated.error)throw Error(activated.error);
      await new Promise<void>((resolve,reject)=>{
        const timeout=window.setTimeout(()=>{waiting.removeEventListener('statechange',changed);reject(Error('activate timeout'));},15000);
        const changed=()=>{if(waiting.state==='activated'){window.clearTimeout(timeout);waiting.removeEventListener('statechange',changed);resolve();}else if(waiting.state==='redundant'){window.clearTimeout(timeout);waiting.removeEventListener('statechange',changed);reject(Error('redundant'));}};
        waiting.addEventListener('statechange',changed);changed();
      });
      if(protectedData()){status.textContent='La actualización se activó, pero no recargamos la página porque hay datos protegidos. Conserva esta visita y resuelve su guardado antes de recargar.';return;}
      location.reload();
    }catch{status.textContent='No se pudo aplicar la actualización. Conservamos la versión actual; cierra otras pestañas y vuelve a intentarlo.';}
    finally{busy=false;refresh();}
  });
  remove.addEventListener('click',async()=>{
    if(protectedData()){refresh();return;}
    busy=true;refresh();
    try{
      const all=await navigator.serviceWorker.getRegistrations();const regs=all.filter(ours);
      for(const reg of regs){if(protectedData())throw Error('active');await reg.unregister();}
      for(const key of await caches.keys())if(key.startsWith('fitfinder-offline-')){if(protectedData())throw Error('pending');await caches.delete(key);}
      registration=undefined;ready=false;status.textContent='Descarga eliminada. Tu perfil, rutinas y sesiones se conservan. Si estabas sin red, vuelve a conectarte antes de recargar.';
    }catch{status.textContent='No pudimos eliminar toda la descarga. Tus entrenamientos se conservan.';}
    finally{busy=false;refresh();}
  });
  const verify=()=>{refresh();if(registration?.active&&!busy)void inspect().catch(()=>{status.textContent='No pudimos verificar la descarga. Conéctate y vuelve a comprobarla.';});};
  window.addEventListener('online',verify);window.addEventListener('offline',verify);window.addEventListener('focus',verify);window.addEventListener('storage',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)verify();});
  if(!supported)status.textContent='Este navegador no permite preparar el uso sin conexión. Usa HTTPS o localhost y un navegador compatible.';
  else void navigator.serviceWorker.getRegistration('/').then(async reg=>{if(reg&&ours(reg)){watch(reg);await inspect();}else status.textContent='Todavía no has preparado este navegador para usar FitFinder sin conexión.';}).catch(()=>{status.textContent='No pudimos comprobar la descarga. Puedes seguir usando FitFinder con conexión.';}).finally(refresh);
  refresh();return{refresh,verify};
}
