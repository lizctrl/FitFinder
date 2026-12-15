import { illustrationWidths } from '../data/illustration-widths';
import { visualIllustration, VISUAL_MODEL_EVENT } from '../services/visual-model';
/** Responsive derivatives of the curated PNG collection; the catalogue retains original paths for fallbacks. */
export function illustrationSrcSet(source: string): string {
  const match = visualIllustration(source).source.match(/^\/images\/anatomia\/([a-z0-9-]+-v1)\.png$/);
  if (!match) return '';
  return (illustrationWidths[visualIllustration(source).source] ?? [160, 480, 960, 1536]).map(width => `/images/anatomia/responsive/${match[1]}-${width}.webp ${width}w`).join(', ');
}

// Only trusted catalog paths and constant sizes expressions are used in templates.
export function illustrationSource(source: string, sizes: string): string {
  const srcset = illustrationSrcSet(source);
  return srcset ? `<source type="image/webp" srcset="${srcset}" sizes="${sizes}" />` : '';
}

export function responsiveIllustration(image: HTMLImageElement, source: string, sizes: string): HTMLPictureElement {
  const picture = image.parentElement?.tagName === 'PICTURE'
    ? image.parentElement as HTMLPictureElement : document.createElement('picture');
  picture.classList.add('responsive-illustration');
  let variant = picture.querySelector('source');
  const srcset = illustrationSrcSet(source);
  if (srcset) {
    if (!variant) { variant = document.createElement('source'); picture.prepend(variant); }
    variant.type = 'image/webp'; variant.srcset = srcset; variant.sizes = sizes;
  } else variant?.remove();
  picture.dataset.originalSource=source;
  const visual=visualIllustration(source);
  if(image.alt)image.title=visual.note;else image.removeAttribute('title');
  image.dataset.originalAlt=image.alt;
  if(visual.male && image.alt)image.alt='Ilustración orientativa masculina del mismo ejercicio; músculos destacados en rojo. Pendiente de revisión profesional.';
  image.decoding = 'async';
  if (image.parentElement !== picture) picture.append(image);
  image.src = visual.source;
  return picture;
}

/** Refresh every mounted illustration without replacing forms or losing drafts/focus. */
export function refreshVisualIllustrations(): void {
 document.querySelectorAll<HTMLPictureElement>('picture.responsive-illustration').forEach(picture=>{
  const image=picture.querySelector('img');if(!image)return;
  const source=picture.dataset.originalSource??image.getAttribute('src')??'';
  if(!source.startsWith('/images/anatomia/') && source!=='/images/exercise-pending.svg')return;
  picture.dataset.originalSource=source;
  const visual=visualIllustration(source);image.src=visual.source;if(image.alt)image.title=visual.note;else image.removeAttribute('title');
  if(!image.dataset.originalAlt)image.dataset.originalAlt=image.alt;
  image.alt=visual.male && image.dataset.originalAlt?'Ilustración orientativa masculina del mismo ejercicio; músculos destacados en rojo. Pendiente de revisión profesional.':image.dataset.originalAlt;
  const variant=picture.querySelector('source');if(variant)variant.srcset=illustrationSrcSet(source);
  const badge=picture.closest('.card-image')?.querySelector('.image-label');if(badge)badge.textContent=source==='/images/exercise-pending.svg'?'Ilustración pendiente':visual.male?'Masculina · piloto IA':visual.note.includes('pendiente')?'Femenina · alternativa':'Femenina · IA';
 });
}
if(typeof window!=='undefined')window.addEventListener(VISUAL_MODEL_EVENT,refreshVisualIllustrations);
