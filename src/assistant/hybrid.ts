import { createWorkout, validateProposal, semanticSearch, estimateMinutes, normalize } from './workout-agents';
import type { ExerciseSummary } from '../types/exercise';
import type { Preferences, WorkoutProposal } from '../types/training';

export async function generateWorkout(query: string, catalogue: readonly ExerciseSummary[], preferences: Preferences | null, remote: { enabled: boolean; token: string }, signal?: AbortSignal): Promise<{ proposal: WorkoutProposal; message: string }> {
  if (signal?.aborted) throw new Error('Preparación cancelada');
  if (preferences?.precaution || /(dolor|lesion|rehabilit|diagnos|embaraz|cirug)/.test(normalize(query))) {
    return { proposal: { name: 'Revisión profesional', items: [], source: 'local' }, message: 'Esta solicitud necesita revisión profesional. La generación automática se ha detenido.' };
  }
  const fallback = () => createWorkout(query, catalogue, preferences);
  if (!remote.enabled) return { proposal: fallback(), message: 'Propuesta local del catálogo.' };
  const controller = new AbortController();
  const cancel = () => controller.abort();
  signal?.addEventListener('abort', cancel, { once: true });
  const timeout = setTimeout(cancel, 20000);
  try {
    if (signal?.aborted) throw new Error('Preparación cancelada');
    const response = await fetch('/api/workout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${remote.token}` },
      body: JSON.stringify({ query, preferences }),
      signal: controller.signal,
    });
    if (signal?.aborted) throw new Error('Preparación cancelada');
    if (!response.ok) throw new Error('Proveedor no disponible');
    const value: unknown = await response.json();
    if (signal?.aborted) throw new Error('Preparación cancelada');
    if (!validateProposal(value, catalogue.map(exercise => exercise.id))) throw new Error('Propuesta no válida');
    const proposal = value;
    const eligible = new Set(semanticSearch('', catalogue, preferences).map(exercise => exercise.id));
    if (proposal.items.some(item => item.repSide!==undefined || !eligible.has(item.exerciseId))) throw new Error('La propuesta no respeta el perfil.');
    if (preferences && estimateMinutes(proposal.items) > preferences.minutes) throw new Error('Duración incompatible.');
    return { proposal, message: 'Propuesta generada por el proveedor configurado. Revisa los ejercicios y ajustes.' };
  } catch {
    if (signal?.aborted) throw new Error('Preparación cancelada');
    return { proposal: fallback(), message: 'El proveedor no respondió con una propuesta válida. Usamos el motor local.' };
  } finally { clearTimeout(timeout); signal?.removeEventListener('abort', cancel); }
}
