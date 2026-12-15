/** Responsive derivatives of the curated PNG collection; the catalogue retains original paths for fallbacks. */
export function illustrationSrcSet(source: string): string {
  const match = source.match(/^\/images\/anatomia\/([a-z0-9-]+-v1)\.png$/);
  if (!match) return '';
  return [160, 480, 960, 1536].map(width => `/images/anatomia/responsive/${match[1]}-${width}.webp ${width}w`).join(', ');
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
  image.decoding = 'async';
  if (image.parentElement !== picture) picture.append(image);
  image.src = source;
  return picture;
}
