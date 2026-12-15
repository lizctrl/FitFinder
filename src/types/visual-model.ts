/** A drawing preference, never a declaration of sex/gender or a training constraint. */
export type VisualModel = 'neutral' | 'male' | 'female';
export const isVisualModel = (value: unknown): value is VisualModel => value === 'neutral' || value === 'male' || value === 'female';
