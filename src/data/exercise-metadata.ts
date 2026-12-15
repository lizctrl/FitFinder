/** Editorial classification of the existing variants; not professional approval. */
export const movementPatterns = ['Sentadilla', 'Bisagra de cadera', 'Zancada', 'Flexión plantar', 'Extensión de cadera', 'Abducción de cadera', 'Empuje horizontal', 'Aducción horizontal', 'Tracción horizontal', 'Tracción vertical', 'Flexión de codo', 'Extensión de codo', 'Empuje vertical', 'Abducción de hombro', 'Estabilización', 'Extensión de rodilla', 'Flexión de rodilla', 'Empuje de piernas'] as const;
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
  secondaryMuscles: readonly string[] | null; professionalSources: readonly string[];
  editorialSource: string; sourceStatus: 'pending-verification' | 'verified-source';
  sourceCheckedAt?: string; loadConvention?: string; difficultyBasis?: 'editorial';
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
const batchOne: readonly [string,string,readonly string[],MovementPattern,string][] = [
 ['ex-21','Dumbbell goblet squat',['Goblet squat','Sentadilla copa'],'Sentadilla','goblet-squat'],
 ['ex-22','Leg press',['Prensa','Prensa bilateral'],'Empuje de piernas','leg-press'],
 ['ex-23','Leg extension',['Extensión de piernas','Extensión de cuádriceps'],'Extensión de rodilla','leg-extension'],
 ['ex-24','Lying leg curl',['Curl femoral acostado','Prone leg curl'],'Flexión de rodilla','lying-leg-curl'],
 ['ex-25','Seated leg curl',['Curl de piernas sentado'],'Flexión de rodilla','seated-leg-curl'],
 ['ex-26','Cable close-grip seated row',['Seated cable row','Remo bajo en polea'],'Tracción horizontal','cable-close-grip-seated-row'],
 ['ex-27','Machine chest press',['Chest press machine'],'Empuje horizontal','machine-chest-press'],
 ['ex-28','Machine lateral raise',['Elevaciones laterales en máquina'],'Abducción de hombro','machine-lateral-raise'],
 ['ex-29','Hammer curl',['Curl de martillo'],'Flexión de codo','hammer-curl'],
 ['ex-30','Tricep pushdown with bar',['Triceps pushdown','Jalón de tríceps con barra'],'Extensión de codo','tricep-pushdown-with-bar'],
];
const batchSecondary:Record<string,string[]>={'ex-21':['Zona lumbar','Pantorrillas'],'ex-22':['Isquiotibiales'],'ex-26':['Bíceps','Flexores de antebrazo','Manguito rotador'],'ex-27':['Tríceps'],'ex-28':['Deltoides anterior'],'ex-29':['Flexores de antebrazo']};
const batchMetadata=Object.fromEntries<ExerciseMetadata>(batchOne.map(([id,englishName,aliases,movementPattern,slug])=>[id,{
 englishName,aliases,movementPattern,type:'strength',measurement:'repetitions',laterality:'bilateral',reviewStatus:'pending',updatedAt:'2026-12-15',secondaryMuscles:batchSecondary[id]??null,loadConvention:id==='ex-29'?'Dos mancuernas: registra la suma de sus kg. Una flexión simultánea cuenta una repetición.':undefined,professionalSources:[`https://www.strengthlog.com/${slug}/`],editorialSource:'src/data/exercises.ts#'+id,sourceStatus:'verified-source',sourceCheckedAt:'2026-12-15',difficultyBasis:'editorial',
}]));
const unilateral = new Set(['ex-03','ex-07','ex-11','ex-19']);
export const exerciseMetadata: Readonly<Record<string, ExerciseMetadata>> = Object.assign(Object.fromEntries<ExerciseMetadata>(definitions.map(([id,englishName,aliases,movementPattern])=>[id,{
 englishName, aliases, movementPattern, type:['ex-18','ex-20'].includes(id)?'isometric':'strength',
 measurement:['ex-18','ex-20'].includes(id)?'seconds':'repetitions',laterality:unilateral.has(id)?'unilateral':'bilateral',
 reviewStatus:'pending',updatedAt:'2026-12-15',secondaryMuscles:batchSecondary[id]??null,loadConvention:id==='ex-29'?'Dos mancuernas: registra la suma de sus kg. Una flexión simultánea cuenta una repetición.':undefined,professionalSources:[],
 editorialSource:'src/data/exercises.ts#'+id,sourceStatus:'pending-verification',
}])),batchMetadata);
export const metadataFor = (id: string): ExerciseMetadata | undefined => exerciseMetadata[id];
export const measurementFor = (id: string): 'repetitions' | 'seconds' => metadataFor(id)?.measurement ?? 'repetitions';
export const exerciseSearchTerms = (id: string): readonly string[] => { const data=metadataFor(id);return data?[data.englishName,...data.aliases]:[]; };
