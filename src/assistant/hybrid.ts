import { createWorkout, validateProposal, semanticSearch, estimateMinutes, normalize } from './workout-agents';
import type { Exercise } from '../types/exercise';
import type { Preferences, WorkoutProposal } from '../types/training';

export async function generateWorkout(query: string, catalogue: readonly Exercise[], preferences: Preferences | null, remote: { enabled: boolean; token: string }): Promise<{ proposal: WorkoutProposal; message: string }> {
  if (preferences?.precaution || /(dolor|lesion|rehabilit|diagnos|embaraz|cirug)/.test(normalize(query))) {
    return { proposal: { name: 'Revisión profesional', items: [], source: 'local' }, message: 'Esta solicitud necesita revisión profesional. La generación automática se ha detenido.' };
  }
  const fallback = () => createWorkout(query, catalogue, preferences);
  if (!remote.enabled) return { proposal: fallback(), message: 'Propuesta local del catálogo.' };
  try {
    const response = await fetch('/api/workout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${remote.token}` },
      body: JSON.stringify({ query, preferences }),
      signal: AbortSignal.timeout(20000),
    });
    if (!response.ok) throw new Error('Proveedor no disponible');
    const value: unknown = await response.json();
    if (!validateProposal(value, catalogue.map(exercise => exercise.id))) throw new Error('Propuesta no válida');
    const proposal = value;
    const eligible = new Set(semanticSearch('', catalogue, preferences).map(exercise => exercise.id));
    if (proposal.items.some(item => item.repSide!==undefined || !eligible.has(item.exerciseId))) throw new Error('La propuesta no respeta el perfil.');
    if (preferences && estimateMinutes(proposal.items) > preferences.minutes) throw new Error('Duración incompatible.');
    return { proposal, message: 'Propuesta generada por el proveedor configurado. Revisa los ejercicios y ajustes.' };
  } catch {
    return { proposal: fallback(), message: 'El proveedor no respondió con una propuesta válida. Usamos el motor local.' };
  }
}
