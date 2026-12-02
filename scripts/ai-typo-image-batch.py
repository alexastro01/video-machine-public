"""Run the installed imagegen CLI for Robert's requested parallel API pose batch."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed
import hashlib, json, os, re, subprocess, sys, time

ROOT = Path(__file__).resolve().parents[1]
B = ROOT / 'episodes/ai-typo'
P = ROOT / 'public/episodes/ai-typo/art'
CLI = Path('/Users/robert/.codex/skills/.system/imagegen/scripts/image_gen.py')
refs = [
    '/Users/robert/Documents/ChatGPT/job -hunting/job-scout/data/browser-runs/2026-11-15-antijobboard/f6188734-5550-41e7-9212-81aabd7b785e.png',
    '/Users/robert/Documents/ChatGPT/job -hunting/job-scout/data/browser-runs/2026-11-15-antijobboard/5bd96556-316e-4ace-9c3f-c1af1f3012a6.png',
]
env = os.environ.copy()
key = next(line.split('=', 1)[1].strip().strip('\"\'') for line in (ROOT/'.env.local').read_text().splitlines() if line.startswith('OPENAI_API_KEY='))
env['OPENAI_API_KEY'] = key
shirt = '--shirt' in sys.argv
common = '''Create ONE original full-body PIXEL ART ANIME GIRL personifying Claude Opus 5.5 for a developer comedy. Reference image 1 supplies Astra's lovely anime face, large sparkling eyes, long flowing hair and cute casual streetwear silhouette. Reference image 2 supplies Opus's warm chestnut hair, warm brown eyes, cream, taupe and charcoal palette. Ignore every written label, age, name and number in both reference sheets. The NEW character is a clearly adult young woman, about 23, extremely kawaii and charming, with a soft round face, luminous large amber-brown eyes, soft blush, a tiny expressive mouth and long silky chestnut-brown hair with soft copper highlights. Cute stylized anime proportions, roughly four heads tall, expressive face large enough to read on a phone. Outfit identical in every image: oversized ivory zip jacket worn open over a simple cream T-shirt, charcoal pleated skirt, white crew socks and chunky ivory sneakers. A small terracotta asterisk hair clip and a subtle warm brown ribbon in her hair identify her. No printed shirt text. No glasses. No office cardigan or formal trousers. Crisp intentional square pixel clusters, sharp dark outlines, limited smooth-looking but pixel-built shading, no blurred painting. Front three-quarter view facing LEFT. Exactly one girl, two arms and two hands. Full head, hair tips, hands and shoes inside the frame with generous 10 percent margins. Solid perfectly flat PURE WHITE background, no floor shadow, no scenery, no glow, no gradient, no panels, no text, no labels. This opaque image will appear inside a white assistant-window panel. '''
poses = {
    'opus-present': 'She beams with open eyes and a small open speaking smile, presenting one open palm toward LEFT, other hand relaxed. Confident, helpful and adorable.',
    'opus-proud': 'She looks delighted and very proud of her work, gives a neat thumbs-up near her shoulder with one hand, other hand relaxed, eyes open with bright highlights, sweet confident closed-mouth smile.',
    'opus-think': 'She tilts her head curiously, one index finger near her chin, other arm relaxed. Wide open soft curious eyes and a small thoughtful smile. Friendly and slightly puzzled, extremely cute.',
}

def generate(name):
    prompt = ('''Edit ONLY the provided approved pixel-art anime girl pose. Preserve her exact face, hair, hairclip, clothing, body proportions, hands, expression, pose and solid white background. Add a clearly readable simple charcoal print on the FRONT OF HER CREAM T-SHIRT: the lowercase word \"opus\" on the first line and \"5.5\" directly below it. The text is part of the shirt fabric, correctly aligned with the chest perspective and folds, centered between the open jacket edges, never on the jacket or skin. Spell it exactly: o p u s, then 5 . 5. Keep the cute anime face especially beautiful and kawaii, with clean expressive eyes, soft blush and sharp pixel clusters. Render a high-quality native 2048x3072 production image, preserving all full-body margins. Do not change the character design. Do not add any other words, background, logos or effects. ''' if shirt else common + poses[name])
    suffix = '-shirt-v2' if shirt else ''
    prompt_file = B/'asset-prompts'/f'{name}{suffix}.txt'
    prompt_file.write_text(prompt+'\n')
    output = P/f'{name}{suffix}.png'
    job_refs = [str(P/f'{name}.png')] if shirt else refs
    size = '2048x3072' if shirt else '1024x1536'
    args = [sys.executable, str(CLI), 'edit', '--model', 'gpt-image-2', *[item for ref in job_refs for item in ['--image',ref]], '--prompt-file', str(prompt_file), '--size', size, '--quality', 'high', '--background', 'opaque', '--output-format', 'png', '--out', str(output), '--no-augment']
    start = time.monotonic()
    run = subprocess.run(args, cwd=ROOT, env=env, capture_output=True, text=True)
    log = re.sub(r'sk-[A-Za-z0-9_-]+', '[REDACTED]', (run.stdout+run.stderr).replace(key, '[REDACTED]'))
    (B/'assets'/f'{name}{suffix}-api.log').write_text(log)
    row = {'id': name, 'provider': 'OpenAI API via installed imagegen CLI', 'model': 'gpt-image-2', 'quality': 'high', 'requestedSize': [2048,3072] if shirt else [1024,1536], 'background': 'opaque white inside assistant panel', 'promptFile': str(prompt_file.relative_to(ROOT)), 'referenceFiles': job_refs, 'exitCode': run.returncode, 'wallSeconds': round(time.monotonic()-start,2), 'file': str(output.relative_to(ROOT)), 'reportedCost': None}
    if run.returncode == 0:
        row['sha256'] = hashlib.sha256(output.read_bytes()).hexdigest()
    return row

if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=3) as pool:
        rows = []
        for result in as_completed([pool.submit(generate, name) for name in poses]):
            row = result.result(); rows.append(row)
            print(json.dumps({'id': row['id'], 'exitCode': row['exitCode'], 'seconds': row['wallSeconds']}), flush=True)
    (B/('assets/opus-shirt-api-provenance.json' if shirt else 'assets/opus-api-provenance.json')).write_text(json.dumps(rows,indent=2)+'\n')
    if any(row['exitCode'] for row in rows): raise SystemExit(1)
