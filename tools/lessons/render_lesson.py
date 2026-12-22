"""Render a SkillPass lesson video with step-by-step reveals.

Usage: python3 render_lesson.py LESSON_DIR SPEC.json OUT.mp4
LESSON_DIR holds slide-01.png ... (rendered deck), vo/s01.mp3 ... (one narration clip per slide) and notes.json (narration text per slide).
SPEC.json lists reveal groups per slide (boxes in inches on the 10 x 5.625 slide) with a cue phrase from the narration, or a fixed time "at".
Each group is hidden on the base frame, then fades in and rises 28 px over 0.45 s when the narration reaches its cue.
"""
import json, os, subprocess, sys
from PIL import Image

D_IN, SPEC, OUT = sys.argv[1], sys.argv[2], sys.argv[3]
PX = 192          # pixels per inch at 1920 wide
LEAD, TAIL = 0.5, 0.6   # silence before and after each slide's narration
FADE, RISE = 0.45, 28   # reveal animation
spec = json.load(open(SPEC))
notes = json.load(open(os.path.join(D_IN, 'notes.json')))
work = os.path.join(D_IN, 'build'); os.makedirs(work, exist_ok=True)

def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p]).decode())

scenes = []
for i in range(1, len(notes) + 1):
    k = f'{i:02d}'
    img = Image.open(os.path.join(D_IN, f'slide-{k}.png')).convert('RGB').resize((1920, 1080), Image.LANCZOS)
    full = os.path.join(work, f'full-{k}.png'); img.save(full)
    audio = os.path.join(D_IN, 'vo', f's{k}.mp3'); A = dur(audio); T = round(LEAD + A + TAIL, 3)
    text = notes[i - 1]; groups = spec.get(k, {}).get('groups', [])
    bg = img.getpixel((8, 8))
    base = img.copy(); layers = []; last = 0.0
    for gi, g in enumerate(groups):
        x, y, w, h = g['box']
        box = (max(0, int(x * PX) - 6), max(0, int(y * PX) - 6), min(1920, int((x + w) * PX) + 6), min(1080, int((y + h) * PX) + 6))
        if 'at' in g:
            t = float(g['at'])
        else:
            idx = text.find(g['cue'])
            if idx < 0: idx = text.lower().find(g['cue'].lower())
            if idx < 0: raise SystemExit(f'slide {k}: cue not found: {g["cue"]!r}')
            t = LEAD + A * idx / max(1, len(text)) - 0.15
        t = round(max(0.5, t, last + 0.3), 2); last = t
        crop = img.crop(box); gp = os.path.join(work, f'g-{k}-{gi}.png'); crop.save(gp)
        base.paste(bg, box)
        layers.append((gp, box[0], box[1], t))
    bp = os.path.join(work, f'base-{k}.png'); base.save(bp)
    cmd = ['ffmpeg', '-v', 'error', '-y', '-loop', '1', '-framerate', '30', '-t', str(T), '-i', bp]
    for gp, *_ in layers: cmd += ['-loop', '1', '-framerate', '30', '-t', str(T), '-i', gp]
    cmd += ['-i', audio]
    fc = []; prev = '0:v'
    for n, (gp, X, Y, t) in enumerate(layers, 1):
        fc.append(f'[{n}:v]format=rgba,fade=in:st={t}:d={FADE}:alpha=1[l{n}]')
        fc.append(f"[{prev}][l{n}]overlay=x={X}:y='{Y}+{RISE}*pow(max(0\\,1-(t-{t})/{FADE})\\,2)':eval=frame:enable='gte(t\\,{t})'[o{n}]")
        prev = f'o{n}'
    fc.append(f'[{prev}]fade=in:st=0:d=0.3,fade=out:st={T - 0.3}:d=0.3,format=yuv420p[v]')
    an = len(layers) + 1
    fc.append(f'[{an}:a]adelay={int(LEAD * 1000)}|{int(LEAD * 1000)},apad,atrim=duration={T},aformat=sample_rates=44100:channel_layouts=stereo[a]')
    out = os.path.join(work, f'sc-{k}.mp4'); tmp = out + '.tmp.mp4'
    subprocess.check_call(cmd + ['-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]', '-t', str(T), '-c:v', 'libx264', '-crf', '20',
                           '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-r', '30', '-c:a', 'aac', '-b:a', '160k', tmp])
    os.replace(tmp, out); scenes.append(out)
    print(k, 'groups', len(layers), 'times', [l[3] for l in layers], 'dur', T, flush=True)

lst = os.path.join(work, 'list.txt'); open(lst, 'w').write(''.join(f"file '{os.path.abspath(s)}'\n" for s in scenes))
joined = os.path.join(work, 'joined.mp4')
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', lst, '-c', 'copy', joined])
subprocess.check_call(['ffmpeg', '-v', 'error', '-y', '-i', joined, '-c:v', 'copy', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-c:a', 'aac', '-b:a', '160k', OUT + '.tmp.mp4'])
os.replace(OUT + '.tmp.mp4', OUT); print('done', OUT)
