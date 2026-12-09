"""Generate responsive WebP assets without altering the PNG originals (requires cwebp)."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import json, struct, subprocess, shutil

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'public/images/anatomia'
DEST = SOURCE / 'responsive'
WIDTHS = (160, 480, 960, 1536)

def convert(path):
    raw = path.read_bytes()
    width, height = struct.unpack('>II', raw[16:24])
    variants = []
    for target in WIDTHS:
        if target > width:
            continue
        output = DEST / f'{path.stem}-{target}.webp'
        subprocess.run(['cwebp', '-quiet', '-q', '85', '-m', '6', '-resize', str(target), '0', str(path), '-o', str(output)], check=True)
        variants.append({'width': target, 'bytes': output.stat().st_size})
    return {'source': path.name, 'width': width, 'height': height, 'originalBytes': len(raw), 'variants': variants}

if __name__ == '__main__':
    if not shutil.which('cwebp'):
        raise SystemExit('Install cwebp to regenerate assets; normal builds use the committed WebP files.')
    DEST.mkdir(exist_ok=True)
    with ThreadPoolExecutor(max_workers=4) as pool:
        report = list(pool.map(convert, sorted(SOURCE.glob('*.png'))))
    (ROOT / 'docs/redesign/illustration-sizes.json').write_text(json.dumps(report, indent=2) + '\n')
    print(json.dumps({'images': len(report), 'originalBytes': sum(x['originalBytes'] for x in report), 'variantBytes': {str(w): sum(v['bytes'] for x in report for v in x['variants'] if v['width'] == w) for w in WIDTHS}}))
