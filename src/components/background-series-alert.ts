/** Best effort only: no background scheduler, push subscription or personal data. */
export function createBackgroundSeriesAlert(changed:()=>void=()=>{}) {
 let enabled=false, generation=0;
 let registration:ServiceWorkerRegistration|undefined;
 let message='Desactivado. Requiere permiso de notificaciones y un navegador compatible.';
 const supported=()=>typeof Notification!=='undefined'&&'serviceWorker' in navigator&&isSecureContext;
 const update=(text:string)=>{message=text;changed();};
 async function close(){try{for(const notification of await registration?.getNotifications({tag:'fitfinder-series'})??[])notification.close();}catch{/* optional platform API */}}
 return {
  get enabled(){return enabled;},get message(){return message;},get supported(){return supported();},
  clear(){generation++;void close();},
  disable(){enabled=false;generation++;void close();update('Avisos del sistema desactivados para esta visita. El aviso visual se conserva.');},
  async enable(){
   const token=++generation;
   if(!supported()){update('Este navegador no admite estos avisos. En iPhone, la compatibilidad requiere abrir la app desde la pantalla de inicio. Mantén FitFinder visible para seguir la cuenta atrás.');return;}
   try{
    // Invoke from the button gesture, before awaiting registration.
    const permission=Notification.permission==='default'?await Notification.requestPermission():Notification.permission;
    if(token!==generation)return;
    if(permission!=='granted'){update('Permiso no concedido. No volveremos a solicitarlo automáticamente. El aviso visual sigue disponible.');return;}
    update('Preparando avisos del sistema…');
    const worker=await navigator.serviceWorker.register('/series-alerts/worker.js',{scope:'/series-alerts/'});
    // A separate, narrow scope never controls the app or downloads its offline cache.
    if(worker.active?.state!=='activated')await new Promise<void>((resolve,reject)=>{
     const candidate=worker.installing??worker.waiting??worker.active;
     if(!candidate){reject(Error('worker unavailable'));return;}
     const timeout=setTimeout(()=>{candidate.removeEventListener('statechange',check);reject(Error('activation timeout'));},8000);
     function check(){if(candidate!.state==='activated'||candidate!.state==='redundant'){clearTimeout(timeout);candidate!.removeEventListener('statechange',check);candidate!.state==='activated'?resolve():reject(Error('worker rejected'));}}
     candidate.addEventListener('statechange',check);check();
    });
    if(token!==generation)return;
    registration=worker;enabled=true;
    update('Activados para esta visita. Solo si el navegador mantiene la página ejecutándose; no garantizados con la app cerrada o el teléfono bloqueado.');
   }catch{if(token===generation){enabled=false;update('No se pudieron activar los avisos. Puedes reintentar; la cuenta atrás y el aviso visual se conservan.');}}
  },
  async signal(isCurrent:()=>boolean){
   const token=generation;
   if(!enabled||!registration||!supported()||Notification.permission!=='granted'||!isCurrent())return;
   try{
    await close();
    if(token!==generation||!enabled||!isCurrent())return;
    await registration.showNotification('FitFinder · Cuenta atrás terminada',{body:'Revisa el tiempo realizado antes de completar tu serie.',tag:'fitfinder-series',silent:false});
   }catch{update('El sistema no pudo mostrar el aviso. Revisa la cuenta atrás en FitFinder.');}
  },
 };
}
/** Suppress stale notifications after throttling or clock changes. */
export function freshSeriesDeadline(timer:{elapsedMs:number;runningSince:number|null;targetSeconds?:number},now=Date.now()):number|null {
 if(timer.runningSince===null||timer.targetSeconds===undefined)return null;
 const deadline=timer.runningSince+timer.targetSeconds*1000-timer.elapsedMs;
 return now>=deadline&&now-deadline<=5000?deadline:null;
}
