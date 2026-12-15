export const muscleGroups = ['Piernas', 'Glúteos', 'Pecho', 'Espalda', 'Brazos', 'Hombros', 'Core'] as const;
export const difficulties = ['Principiante', 'Intermedio', 'Avanzado'] as const;
export const equipmentOptions = ['Peso corporal', 'Mancuernas', 'Barra', 'Máquina', 'Banda elástica', 'Barra fija', 'Banco', 'Soportes de seguridad'] as const;
export type MuscleGroup = typeof muscleGroups[number];
export type Difficulty = typeof difficulties[number];
export type Equipment = typeof equipmentOptions[number];
export interface Exercise {
  id: string;
  name: string;
  description: string;
  muscleGroup: MuscleGroup;
  difficulty: Difficulty;
  equipment: Equipment;
  additionalEquipment?: Equipment[];
  primaryMuscles: string[];
  instructions: string[];
  image: string;
  illustration?: { kind: 'anatomical'; alt: string; note?: string };
}
export interface ExerciseFilters {
  query: string;
  muscleGroup: MuscleGroup | '';
  difficulty: Difficulty | '';
  equipment: Equipment | '';
  muscleGroups?: readonly MuscleGroup[];
  movementPattern?: import('../data/exercise-metadata').MovementPattern | '';
}

/** Stored legacy value “Barra” remains a barbell; display labels may be clearer. */
export const equipmentLabel = (value: string): string => value === 'Barra' ? 'Barra de pesas' : value;
export const requiredEquipment = (exercise: Exercise): Equipment[] => [exercise.equipment, ...(exercise.additionalEquipment ?? [])];
export const equipmentSummary = (exercise: Exercise): string => requiredEquipment(exercise).map(equipmentLabel).join(' + ');
export const usesEquipment = (exercise: Exercise, value: string): boolean => requiredEquipment(exercise).some(item => item === value);
export const hasEquipment = (exercise: Exercise, available: readonly Equipment[]): boolean => requiredEquipment(exercise).every(item => available.includes(item));
