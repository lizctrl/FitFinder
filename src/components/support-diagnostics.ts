import { supportDiagnostics, type DiagnosticInput } from '../services/support-diagnostics';
export function createSupportDiagnostics(host: HTMLElement, control: HTMLButtonElement, snapshot: () => DiagnosticInput) {
  const root = document.createElement('section'); root.hidden = true; root.id = 'support-diagnostics-review';
  root.setAttribute('aria-labelledby', 'support-diagnostics-title');
  root.innerHTML = '<h3 id="support-diagnostics-title" tabindex="-1">Revisa tu informe técnico</h3><p>Incluye el archivo de arranque, compatibilidad y estados de lectura y guardado de esta visita. No incluye nombres, ejercicios, notas, cargas, perfil, búsquedas, credenciales ni direcciones web. Live no se inspecciona: null significa no comprobado, nunca vacío o guardado. No es un respaldo y no permite recuperar entrenamientos.</p><p>No se envía automáticamente. Revisa el archivo antes de compartirlo por un canal de confianza. No adjuntes tus originales o respaldos privados por defecto. Aún no hay un canal de soporte operativo definido.</p><pre style="white-space:pre-wrap;overflow-wrap:anywhere" aria-label="Contenido del informe técnico"></pre><p>Es una captura del momento en que abriste esta revisión. Vuelve a abrirla para actualizarla. El archivo de arranque no acredita la versión publicada.</p><div class="backup-actions"><button type="button" class="secondary-button support-close">Cerrar sin descargar</button><button type="button" class="secondary-button support-download">Descargar informe revisado</button></div><p class="support-status" role="status" aria-live="polite"></p>';
  host.append(root); control.setAttribute('aria-controls', root.id); control.setAttribute('aria-expanded', 'false');
  let reviewed = '';
  const status = root.querySelector<HTMLElement>('.support-status')!;
  function close() { root.hidden = true; reviewed = ''; root.querySelector('pre')!.textContent = ''; status.textContent = ''; control.setAttribute('aria-expanded', 'false'); control.focus(); }
  root.querySelector('.support-close')!.addEventListener('click', close);
  root.addEventListener('keydown', event => { if (event.key === 'Escape') { event.preventDefault(); close(); } });
  root.querySelector('.support-download')!.addEventListener('click', () => {
    if (!reviewed) return;
    let url: string | undefined;
    const link = document.createElement('a');
    try {
      url = URL.createObjectURL(new Blob([reviewed], { type: 'application/json' }));
      link.href = url; link.download = 'fitfinder-informe-tecnico.json'; document.body.append(link); link.click();
      status.textContent = 'Descarga del informe iniciada. No se envió ni cambió ningún dato. Comprueba que el archivo se haya guardado.';
    } catch { status.textContent = 'No se pudo iniciar la descarga. Conserva esta revisión e inténtalo de nuevo.'; }
    finally { link.remove(); if (url) { const completed = url; window.setTimeout(() => URL.revokeObjectURL(completed), 1000); } }
  });
  return { open() {
    reviewed = JSON.stringify(supportDiagnostics(snapshot()), null, 2);
    root.querySelector('pre')!.textContent = reviewed; status.textContent = ''; root.hidden = false;
    control.setAttribute('aria-expanded', 'true'); root.querySelector<HTMLElement>('h3')!.focus();
  } };
}
