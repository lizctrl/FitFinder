import type { MuscleGroup } from '../types/exercise';

export interface MuscleRegion {
  group: MuscleGroup;
  path: string;
  mirrored?: boolean;
}

/**
 * Original FitFinder vector artwork. Drawn for this repository without third-party
 * paths or assets. Bilateral muscle bellies share one selectable catalogue group;
 * contours locate broad surface regions, not a clinical model or activation map.
 * Coordinates use the shared 240 × 470 viewBox; mirroring is about x = 120.
 */
export const bodyOutline = 'M135 64 C140 58 143 51 143 40 C143 20 135 10 120 10 C105 10 97 20 97 40 C97 51 100 58 105 64 L105 81 Q101 86 92 88 Q77 89 69 103 Q62 115 59 130 L48 169 Q43 186 40 200 L29 226 Q26 235 31 241 Q35 245 40 242 L45 237 L60 207 Q65 198 69 185 L79 157 L84 140 Q88 162 89 183 Q90 202 86 220 Q80 239 80 257 Q80 285 85 315 L90 350 Q94 376 94 398 L92 425 L82 440 Q80 444 88 446 L103 447 Q111 446 112 439 L113 400 Q115 378 115 355 L113 327 L114 294 Q115 277 120 266 Q125 277 126 294 L127 327 L125 355 Q125 378 127 400 L128 439 Q129 446 137 447 L152 446 Q160 444 158 440 L148 425 L146 398 Q146 376 150 350 L155 315 Q160 285 160 257 Q160 239 154 220 Q150 202 151 183 Q152 162 156 140 L161 157 L171 185 Q175 198 180 207 L195 237 L200 242 Q205 245 209 241 Q214 235 211 226 L200 200 Q197 186 192 169 L181 130 Q178 115 171 103 Q163 89 148 88 Q139 86 135 81 L135 64 Z';

const frontShoulder: MuscleRegion = {
  group: 'Hombros', mirrored: true,
  path: 'M97 92 Q81 91 73 102 Q67 109 65 121 Q70 128 78 128 Q87 115 99 111 Q103 103 97 92 Z',
};
const backShoulder: MuscleRegion = {
  group: 'Hombros', mirrored: true,
  path: 'M97 93 Q81 91 73 102 Q67 111 65 122 Q71 129 79 128 L91 113 Q98 107 101 104 Z',
};
const frontArm: MuscleRegion = {
  group: 'Brazos', mirrored: true,
  path: 'M65 129 Q72 133 78 132 Q79 142 73 159 L64 179 Q59 186 54 183 Q53 174 57 159 Z M53 190 Q60 188 63 194 Q61 205 54 216 L45 230 Q39 232 37 227 L44 210 Z M76 147 L79 142 Q79 159 73 173 L67 184 L65 180 Z',
};
const backArm: MuscleRegion = {
  group: 'Brazos', mirrored: true,
  path: 'M65 131 Q73 134 78 131 Q79 143 74 157 L64 179 Q59 185 54 181 L57 162 Z M54 190 Q61 189 63 195 L56 211 L45 230 Q41 232 37 227 L44 210 Z',
};
const frontLowerLeg = 'M92 353 Q99 347 108 353 L107 375 L103 405 L103 421 L96 422 L97 394 Z M110 352 L113 355 L109 389 L107 417 L105 419 L106 390 Z';
const backLowerLeg = 'M93 351 Q99 347 104 352 Q111 363 108 379 L104 396 L101 413 L98 413 L96 394 Q89 376 93 351 Z M106 351 L111 351 L113 366 Q111 383 106 395 L104 415 L102 414 L104 391 Q110 372 106 351 Z';

export const muscleViews: Record<'front' | 'back', readonly MuscleRegion[]> = {
  front: [
    frontShoulder,
    {
      group: 'Pecho', mirrored: true,
      path: 'M101 115 Q111 114 118 120 L118 148 Q110 154 100 150 L89 143 Q85 136 89 128 Q92 119 101 115 Z',
    },
    frontArm,
    {
      group: 'Core', mirrored: true,
      path: 'M108 159 Q112 157 118 160 L118 176 L107 174 Z M107 178 L118 180 L118 194 L106 192 Z M106 196 L118 198 L118 212 L108 210 Z M109 214 L118 216 L118 231 Q113 229 110 225 Z M96 154 L103 159 L101 178 L105 199 L105 218 L101 224 Q96 213 94 202 L94 181 Z',
    },
    {
      group: 'Piernas', mirrored: true,
      path: 'M91 246 Q97 240 103 246 L105 270 L101 302 L97 330 Q91 333 89 325 L85 290 L84 265 Z M107 246 Q113 248 115 257 L115 283 L110 315 L105 337 L100 336 L105 300 L109 271 Z M113 294 L115 282 L115 319 L110 338 L107 339 Z ' + frontLowerLeg,
    },
  ],
  back: [
    backShoulder,
    {
      group: 'Espalda', mirrored: true,
      path: 'M105 89 L118 97 L118 143 Q108 137 102 125 L94 111 Z M94 126 Q103 140 118 150 L118 179 Q106 170 99 159 L94 147 Z M96 157 Q106 176 117 182 L117 204 Q106 195 101 184 Z M114 185 L118 188 L118 222 L111 218 L110 207 Z M103 197 L109 204 L108 218 L100 222 L96 216 Z',
    },
    backArm,
    {
      group: 'Glúteos', mirrored: true,
      path: 'M98 225 Q109 221 118 228 L118 246 Q115 258 106 263 Q97 267 90 259 Q84 252 88 240 Z M92 223 L98 220 L96 229 L88 239 Q87 230 92 223 Z',
    },
    {
      group: 'Piernas', mirrored: true,
      path: 'M88 271 Q95 275 101 271 L101 299 L97 329 Q93 337 89 333 L85 298 Z M105 271 L113 267 L115 282 L113 311 L106 339 L101 338 L105 305 Z ' + backLowerLeg,
    },
  ],
};

/** Decorative surface landmarks. Render aria-hidden, without pointer events. */
export const bodyDetails: Record<'front' | 'back', string> = {
  front: 'M109 76 L108 85 L99 91 M131 76 L132 85 L141 91 M108 90 L119 107 L132 90 M103 105 Q111 106 118 111 M122 111 Q129 106 137 105 M120 119 V152 M93 122 L113 128 M90 133 L113 137 M94 143 L112 146 M147 122 L127 128 M150 133 L127 137 M146 143 L128 146 M75 105 Q81 105 89 107 M72 112 L83 117 M165 105 Q159 105 151 107 M168 112 L157 117 M64 142 L70 151 M176 142 L170 151 M49 204 L53 199 M191 204 L187 199 M120 162 V234 M120 239 L116 249 M120 239 L124 249 M89 340 Q99 346 108 342 M132 342 Q141 346 151 340 M96 346 L99 350 M144 346 L141 350 M99 425 L99 435 M141 425 L141 435 M92 440 L106 440 M134 440 L148 440',
  back: 'M109 76 L109 85 L103 91 M131 76 L131 85 L137 91 M120 88 V219 M107 105 L114 119 M133 105 L126 119 M100 139 L111 149 M140 139 L129 149 M103 156 L113 164 M137 156 L127 164 M106 177 L113 182 M134 177 L127 182 M100 211 L106 215 M140 211 L134 215 M120 227 V249 M96 237 Q105 234 113 239 M144 237 Q135 234 127 239 M93 256 Q101 260 109 254 M147 256 Q139 260 131 254 M90 342 Q99 346 108 342 M132 342 Q141 346 150 342 M99 416 L99 433 M141 416 L141 433 M94 440 L106 440 M134 440 L146 440',
};

/** Visual presentation only. Never used to infer sex, ability or training needs. */
export type AnatomyModel = 'neutral' | 'male' | 'female';
export interface BodyArtwork {
  outline: string;
  views: typeof muscleViews;
  details: typeof bodyDetails;
}

/**
 * Original proportional variants of the shared schematic drawing. Surface regions
 * keep the same semantic IDs and hit areas. These are illustrative silhouettes,
 * not clinical anatomy or professionally reviewed representations.
 */
function modelPath(path: string, model: AnatomyModel): string {
  if (model === 'neutral') return path;
  const widthAt = (y: number): number => {
    const anchors = model === 'male'
      ? [[10,1.04],[80,1.04],[115,1.10],[180,1.02],[240,.96],[300,1],[447,1]]
      : [[10,.98],[80,.98],[115,.94],[180,.90],[240,1.12],[300,1.04],[447,1]];
    for (let i=1;i<anchors.length;i++) if(y<=anchors[i][0]) {
      const [a,sa]=anchors[i-1], [b,sb]=anchors[i];
      return sa+(sb-sa)*Math.max(0,(y-a)/(b-a));
    }
    return 1;
  };
  // M/L/C/Q use coordinate pairs. H/V landmarks retain their shared center axes.
  return path.replace(/([MLCQ])([^MLCQZHV]*)/g, (_, command: string, values: string) => {
    const numbers=values.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    return command+numbers.map((n,i)=>i%2===0
      ? String(Math.round((120+(n-120)*widthAt(numbers[i+1]))*100)/100)
      : String(n)).join(' ');
  });
}
/** Fine surface striations are original decorative landmarks, never hit targets.
 * Bilateral fibers remain in the same functional regions as the shared map. */
const surfaceFibers: typeof bodyDetails = {
  front: [
    'M74 104 Q78 110 81 117 M71 108 Q73 115 76 121',
    'M95 122 Q104 126 114 127 M92 127 Q103 132 115 132 M91 133 Q102 138 114 138 M95 140 Q103 145 112 146',
    'M66 142 Q69 148 67 157 M63 151 Q66 158 62 168 M49 208 L44 222 M52 207 L47 224',
    'M110 165 L115 165 M110 170 L115 171 M110 184 L115 184 M109 188 L115 189 M110 202 L115 203 M111 219 L115 220',
    'M96 165 L100 169 M96 176 L100 181 M97 189 L101 194 M99 203 L102 207',
    'M92 254 Q88 274 93 295 M96 253 Q93 278 96 303 M100 255 Q98 277 99 286',
    'M111 259 Q111 282 105 305 M112 278 Q110 301 104 320 M111 306 L108 323',
    'M98 357 Q101 367 99 382 M101 356 Q104 364 102 379 M108 361 L107 382',
  ].join(' '),
  back: [
    'M75 103 Q81 108 85 113 M71 109 Q77 115 81 120',
    'M108 99 L114 108 M104 106 L113 117 M103 113 L113 125 M105 121 L114 132',
    'M98 136 L113 150 M98 143 L113 158 M101 155 L113 166 M104 168 L113 176',
    'M113 190 L116 197 M113 200 L116 207 M111 211 L116 216',
    'M66 142 L68 156 M63 151 L64 165 M49 208 L44 222 M52 207 L47 224',
    'M95 235 Q104 229 113 234 M93 243 Q104 236 114 240 M94 251 Q103 245 113 247 M98 256 Q104 252 110 251',
    'M91 279 Q89 300 93 317 M95 278 Q94 300 95 320 M109 278 Q109 301 104 322',
    'M97 358 Q94 370 98 381 M101 357 Q105 367 103 380 M109 358 Q110 369 106 383',
  ].join(' '),
};
function bilateralFibers(path: string): string {
  const opposite=path.replace(/([MLCQ])([^MLCQZHV]*)/g, (_, command: string, values: string) => {
    const coordinates=values.match(/-?\d+(?:\.\d+)?/g)?.map(Number) ?? [];
    return command+coordinates.map((value,index)=>index%2===0?240-value:value).join(' ');
  });
  return path+' '+opposite;
}
const modelArtwork = new Map<AnatomyModel, BodyArtwork>();
export function getBodyArtwork(model: AnatomyModel = 'neutral'): BodyArtwork {
  const cached=modelArtwork.get(model); if(cached)return cached;
  const mapView=(view: 'front' | 'back') => muscleViews[view].map(region=>({...region,path:modelPath(region.path,model)}));
  const views: typeof muscleViews = {front:mapView('front'),back:mapView('back')};
  const artwork={outline:modelPath(bodyOutline,model),views,details:{
    front:modelPath(bodyDetails.front+(model==='neutral'?'':' '+bilateralFibers(surfaceFibers.front)),model),
    back:modelPath(bodyDetails.back+(model==='neutral'?'':' '+bilateralFibers(surfaceFibers.back)),model),
  }};
  modelArtwork.set(model,artwork);return artwork;
}
