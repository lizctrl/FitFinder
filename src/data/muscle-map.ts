import type { MuscleGroup } from '../types/exercise';

export interface MuscleRegion {
  group: MuscleGroup;
  path: string;
  mirrored?: boolean;
}
export const bodyOutline = 'M104 70 L104 83 C94 86 80 88 70 100 L51 147 L40 196 L29 224 Q25 238 35 242 Q43 245 48 234 L61 204 L77 158 L83 139 L89 188 L86 222 L78 256 L84 323 L90 385 L89 425 L81 442 Q104 451 111 440 L113 388 L120 323 L127 388 L129 440 Q136 451 159 442 L151 425 L150 385 L156 323 L162 256 L154 222 L151 188 L157 139 L163 158 L179 204 L192 234 Q197 245 205 242 Q215 238 211 224 L200 196 L189 147 L170 100 C160 88 146 86 136 83 L136 70 Z';
const shoulders: MuscleRegion = { group: 'Hombros', path: 'M99 91 Q79 89 70 107 L66 119 Q73 127 81 124 L97 111 Q102 101 99 91 Z', mirrored: true };
const arms: MuscleRegion = { group: 'Brazos', path: 'M67 126 Q76 128 80 137 L73 160 Q69 176 61 190 L50 186 Q53 166 56 158 Z M48 195 Q54 194 59 200 L44 228 Q39 231 35 225 Z', mirrored: true };
const calves = 'M92 349 L108 353 L105 390 L104 420 L94 420 L95 384 Z';

// Original broad-region drawings. They locate catalogue groups without depicting individual muscle fibres.
export const muscleViews: Record<'front' | 'back', readonly MuscleRegion[]> = {
  front: [
    shoulders,
    { group: 'Pecho', path: 'M101 113 Q112 114 118 119 L118 149 Q106 158 94 148 L86 140 L86 129 Q91 118 101 113 Z', mirrored: true },
    arms,
    { group: 'Core', path: 'M102 160 Q120 165 138 160 L145 209 Q142 222 137 231 L103 231 Q98 222 95 209 Z' },
    { group: 'Piernas', path: 'M89 245 Q103 241 115 254 L114 304 L108 342 L91 337 L85 289 Z ' + calves, mirrored: true },
  ],
  back: [
    shoulders,
    { group: 'Espalda', path: 'M103 92 L120 111 L137 92 Q147 108 148 132 L145 157 Q136 184 120 202 Q104 184 95 157 L92 132 Q93 108 103 92 Z' },
    arms,
    { group: 'Glúteos', path: 'M94 222 Q108 216 120 225 Q132 216 146 222 Q155 236 154 248 Q152 261 143 266 Q131 268 125 257 L120 243 L115 257 Q109 268 97 266 Q88 261 86 248 Q85 236 94 222 Z' },
    { group: 'Piernas', path: 'M87 272 L113 273 L114 316 L108 344 L91 338 L85 295 Z ' + calves, mirrored: true },
  ],
};
