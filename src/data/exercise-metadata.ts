/** Editorial classification of the existing variants; not professional approval. */
export const movementPatterns = ['Sentadilla', 'Bisagra de cadera', 'Zancada', 'Flexión plantar', 'Extensión de cadera', 'Abducción de cadera', 'Empuje horizontal', 'Aducción horizontal', 'Tracción horizontal', 'Tracción vertical', 'Flexión de codo', 'Extensión de codo', 'Empuje vertical', 'Abducción de hombro', 'Estabilización'] as const;
export type MovementPattern = typeof movementPatterns[number];
/** Fields remain absent until source-backed content or a corresponding asset exists. */
export interface ExerciseContentExtension {
 startingPosition?: string; finalPosition?: string; commonMistakes?: readonly string[];
 technicalConsiderations?: readonly string[]; alternativeIds?: readonly string[]; variantIds?: readonly string[];
 animation?: {url:string;source:string;license:string;reviewStatus:'pending'|'reviewed'};
 maleIllustration?: {url:string;version:string;origin:string;license:string;reviewStatus:'pending'|'reviewed'};
 femaleIllustration?: {url:string;version:string;origin:string;license:string;reviewStatus:'pending'|'reviewed'};
}
export interface ExerciseMetadata extends ExerciseContentExtension {
  englishName: string; aliases: readonly string[]; movementPattern: MovementPattern;
  type: 'strength' | 'isometric'; measurement: 'repetitions' | 'seconds';
  laterality: 'bilateral' | 'unilateral'; reviewStatus: 'pending'; updatedAt: string;
  secondaryMuscles: null; professionalSources: readonly string[];
  editorialSource: string; sourceStatus: 'pending-verification';
}
const definitions: readonly [string, string, readonly string[], MovementPattern][] = [
 ['ex-01','Bodyweight squat',['Squat','Sentadilla con peso corporal'],'Sentadilla'],
 ['ex-02','Dumbbell Romanian deadlift',['Romanian deadlift','RDL'],'Bisagra de cadera'],
 ['ex-03','Forward lunge',['Lunge','Estocada'],'Zancada'],
 ['ex-04','Standing calf raise',['Calf raise','Elevación de pantorrillas'],'Flexión plantar'],
 ['ex-05','Glute bridge',['Puente de cadera'],'Extensión de cadera'],
 ['ex-06','Barbell hip thrust',['Hip thrust con barra'],'Extensión de cadera'],
 ['ex-07','Standing band hip abduction',['Abducción de cadera con banda'],'Abducción de cadera'],
 ['ex-08','Push-up',['Push up','Lagartija'],'Empuje horizontal'],
 ['ex-09','Barbell bench press',['Bench press','Press de pecho con barra'],'Empuje horizontal'],
 ['ex-10','Incline dumbbell fly',['Dumbbell fly','Aperturas en banco inclinado'],'Aducción horizontal'],
 ['ex-11','One-arm dumbbell row',['Dumbbell row','Remo unilateral'],'Tracción horizontal'],
 ['ex-12','Pull-up',['Pull up'],'Tracción vertical'],
 ['ex-13','Lat pulldown',['Pulldown','Jalón en polea'],'Tracción vertical'],
 ['ex-14','Dumbbell biceps curl',['Biceps curl'],'Flexión de codo'],
 ['ex-15','Overhead dumbbell triceps extension',['Triceps extension'],'Extensión de codo'],
 ['ex-16','Dumbbell shoulder press',['Shoulder press','Press militar con mancuernas'],'Empuje vertical'],
 ['ex-17','Dumbbell lateral raise',['Lateral raise'],'Abducción de hombro'],
 ['ex-18','Forearm plank',['Plank','Plancha frontal'],'Estabilización'],
 ['ex-19','Dead bug',['Bicho muerto'],'Estabilización'],
 ['ex-20','Side plank',['Plancha de costado'],'Estabilización'],
];
const unilateral = new Set(['ex-03','ex-07','ex-11','ex-19']);
export const exerciseMetadata: Readonly<Record<string, ExerciseMetadata>> = Object.fromEntries(definitions.map(([id,englishName,aliases,movementPattern])=>[id,{
 englishName, aliases, movementPattern, type:['ex-18','ex-20'].includes(id)?'isometric':'strength',
 measurement:['ex-18','ex-20'].includes(id)?'seconds':'repetitions',laterality:unilateral.has(id)?'unilateral':'bilateral',
 reviewStatus:'pending',updatedAt:'2026-12-15',secondaryMuscles:null,professionalSources:[],
 editorialSource:'src/data/exercises.ts#'+id,sourceStatus:'pending-verification',
}]));
export const metadataFor = (id: string): ExerciseMetadata | undefined => exerciseMetadata[id];
export const measurementFor = (id: string): 'repetitions' | 'seconds' => metadataFor(id)?.measurement ?? 'repetitions';
export const exerciseSearchTerms = (id: string): readonly string[] => { const data=metadataFor(id);return data?[data.englishName,...data.aliases]:[]; };
