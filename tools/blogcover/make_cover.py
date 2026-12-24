"""SkillPass blog cover, 1200 x 630, "Fresh paper" look (approved 24 Dec 2026).

Usage: python3 make_cover.py spec.json ../../blog/<slug>-cover.jpg      (see README.md for the spec)
The script stops with a message, and writes nothing, if any text does not fit or a house rule is broken.
"""
import base64, html, json, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
G, INK, BODY = '#047856', '#0A0A0C', '#3F3F47'
CARD = 'background:#fff;border:1.5px solid #E3EEE8;box-shadow:0 30px 60px rgba(6,78,59,.14),0 4px 12px rgba(6,78,59,.06);'
TICKET = 'M4 .5h8A3.5 3.5 0 0 1 15.5 4v1.6a2.4 2.4 0 0 0 0 4.8V12a3.5 3.5 0 0 1-3.5 3.5H4A3.5 3.5 0 0 1 .5 12v-1.6a2.4 2.4 0 0 0 0-4.8V4A3.5 3.5 0 0 1 4 .5z'
ICONS = {
 'tick': '<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'cross': '<path d="M7 7l10 10M17 7L7 17"/>', 'plus': '<path d="M12 5v14M5 12h14"/>',
 'chart': '<path d="M5 20V11M12 20V4M19 20v-6"/>', 'lock': '<rect x="5" y="11" width="14" height="9" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
 'pen': '<path d="M4 20l1-4L16 5l3 3L8 19z"/>', 'spark': '<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>', 'shield': '<path d="M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z"/>',
 'person': '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>', 'doc': '<path d="M6 3h8l4 4v14H6z"/><path d="M9 12h6M9 16h6"/>',
 'calendar': '<rect x="4" y="5" width="16" height="16" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/>', 'clock': '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 'mail': '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 8l8 6 8-6"/>', 'phone': '<rect x="7" y="2.500" width="10" height="19" rx="2.500"/><path d="M11 18h2"/>',
 'bag': '<rect x="3" y="8" width="18" height="12" rx="3"/><path d="M9 8V5h6v3"/>', 'book': '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
 'cap': '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11.500V17c3 2.500 9 2.500 12 0v-5.500"/>', 'pin': '<path d="M12 21c-5-6-7-8-7-11a7 7 0 0 1 14 0c0 3-2 5-7 11z"/><circle cx="12" cy="10" r="2.500"/>',
 'money': '<rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="12" cy="12" r="3"/>', 'globe': '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 'chat': '<path d="M4 5h16v11H10l-4 4v-4H4z"/>', 'search': '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>'}
BANNED = [('\u2014', 'em dash'), ('official', '"official"'), ('trusted by', '"trusted by"'), ('partner of', 'a partnership claim')]
esc = html.escape

def die(m): sys.exit('COVER NOT MADE: ' + m)
def ic(n, s, c=G, w=2.2):
    if n not in ICONS: die(f'unknown icon "{n}". Use one of: ' + ', '.join(ICONS))
    return f'<svg width="{s}" height="{s}" viewBox="0 0 24 24" style="flex:none;display:block" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round" stroke-linejoin="round">{ICONS[n]}</svg>'
def tile(n): return f'<span style="flex:none;width:52px;height:52px;border-radius:14px;background:#DDF5E9;display:flex;align-items:center;justify-content:center">{ic(n, 29)}</span>'
def fit(t, st): return f'<span data-fit style="white-space:nowrap;{st}">{esc(t)}</span>'
def H(t): return f'<div style="margin-bottom:18px">{fit(t, f"font-size:23px;font-weight:800;color:{G}")}</div>'

def art(a):
    k, items = a.get('kind'), a.get('items') or []
    n = len(items)
    if k == 'list':
        if not 3 <= n <= 4: die('a "list" needs 3 or 4 items')
        b = ''.join(f'<div style="display:flex;align-items:center;gap:16px;margin-top:{0 if i == 0 else 16}px">{tile(x[0])}{fit(x[1], "font-size:25px;font-weight:700;letter-spacing:-.01em")}</div>' for i, x in enumerate(items))
    elif k == 'steps':
        if not 3 <= n <= 4: die('"steps" needs 3 or 4 items')
        b = ''.join(f'<div style="display:flex;gap:18px"><div style="display:flex;flex-direction:column;align-items:center"><span style="width:52px;height:52px;border-radius:50%;background:{G};color:#fff;font-size:25px;font-weight:800;display:flex;align-items:center;justify-content:center;flex:none">{i+1}</span>'
                    + ('' if i == n-1 else '<span style="width:4px;height:30px;background:#BFE6D3"></span>') + f'</div><div style="padding-top:9px">{fit(x, "font-size:25px;font-weight:700;letter-spacing:-.01em")}</div></div>' for i, x in enumerate(items))
    elif k == 'months':
        if n not in (2, 4): die('"months" needs 2 or 4 items')
        c = lambda i, a_, z: a_ if i == 0 else z
        b = '<div style="display:grid;grid-template-columns:1fr 1fr;gap:16px">' + ''.join(f'<div style="border-radius:18px;overflow:hidden;border:2px solid {c(i, G, "#CFE3D9")}"><div style="height:20px;background:{c(i, G, "#CFE3D9")}"></div><div style="padding:16px 8px 18px;text-align:center">{fit(x, f"font-size:{27 if max(map(len, items)) < 8 else 23}px;font-weight:800;color:{c(i, G, INK)}")}</div></div>' for i, x in enumerate(items)) + '</div>'
    elif k == 'compare':
        if n != 2: die('"compare" needs 2 items, each [big word, short line]')
        b = ''.join(f'<div style="border-radius:20px;padding:20px 24px;margin-top:{0 if i == 0 else 16}px;' + (f'background:{G};color:#fff' if i else f'border:2px solid #CFE3D9;color:{INK}') + f'">{fit(x[0], "display:block;font-size:38px;font-weight:800;letter-spacing:-.03em;line-height:1.15")}{fit(x[1], "display:block;margin-top:4px;font-size:20px;font-weight:600;opacity:.85")}</div>' for i, x in enumerate(items))
    else: die('art.kind must be list, steps, months or compare')
    out = f'<div id="card" style="position:absolute;left:744px;top:96px;width:384px;box-sizing:border-box;padding:30px 32px;border-radius:28px;{CARD}transform:rotate({2 if k != "steps" else -2}deg)">{H(a["title"]) if a.get("title") else ""}{b}</div>'
    if a.get('badge'):
        x, y = a['badge']
        out += f'<div id="badge" style="position:absolute;right:76px;top:474px;transform:rotate(-3deg);background:{G};color:#fff;border-radius:18px;padding:16px 24px;box-shadow:0 18px 36px rgba(4,120,86,.3)"><div style="font-size:30px;font-weight:800;letter-spacing:-.03em;line-height:1.1;white-space:nowrap">{esc(x)}</div><div style="font-size:18px;font-weight:600;color:#D1FAE5;margin-top:2px;white-space:nowrap">{esc(y)}</div></div>'
    return out

def page(s):
    g = s['green']
    if g not in s['headline']: die('"green" must be words that appear in "headline"')
    head = esc(s['headline']).replace(esc(g), f'<span style="color:{G}">{esc(g)}</span>', 1)
    face = ''.join(f"@font-face{{font-family:PJS;font-weight:200 800;src:url(data:font/woff2;base64,{base64.b64encode(open(os.path.join(HERE, f), 'rb').read()).decode()}) format('woff2');unicode-range:{r}}}" for f, r in
                   [('plus-jakarta-sans-latin.woff2', 'U+0000-00FF,U+2000-206F,U+20AC,U+2212'), ('plus-jakarta-sans-latin-ext.woff2', 'U+0100-02FF,U+1E00-1EFF,U+20A0-20AB,U+20AD-20CF')])
    bg = 'radial-gradient(620px 480px at 78% 44%,#CDF5E2,rgba(205,245,226,0) 70%),radial-gradient(460px 340px at 0% 0%,#EAF8F0,rgba(234,248,240,0) 70%),linear-gradient(180deg,#FEFFFE,#F3F9F6)'
    m1 = 'linear-gradient(90deg,transparent 50%,#000 85%)'; m2 = 'radial-gradient(circle,#000 30%,transparent 70%)'
    return f'''<html><head><style>{face}body{{margin:0;font-family:PJS,sans-serif}}</style></head><body><div style="position:relative;width:1200px;height:630px;overflow:hidden;background:{bg};color:{INK}">
<div style="position:absolute;inset:0;background-image:radial-gradient(rgba(4,120,87,.13) 1.2px,transparent 1.5px);background-size:24px 24px;-webkit-mask-image:{m1};mask-image:{m1}"></div>
<div style="position:absolute;left:560px;top:-60px;width:740px;height:740px;border-radius:50%;background:repeating-radial-gradient(circle,rgba(4,120,87,.11) 0 1.5px,transparent 1.5px 68px);-webkit-mask-image:{m2};mask-image:{m2}"></div>
<div style="position:absolute;left:68px;top:56px;display:flex;align-items:center;gap:13px"><svg width="44" height="44" viewBox="0 0 16 16"><path fill="{G}" d="{TICKET}"/><path fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 8.2l2 2 4-4.3"/></svg><span style="font-size:32px;font-weight:800;letter-spacing:-.03em">SkillPass</span></div>
<div style="position:absolute;left:68px;top:128px;width:630px;height:400px;display:flex;flex-direction:column;justify-content:center;align-items:flex-start"><span style="padding:8px 20px;border-radius:999px;border:1.5px solid #CFEBDD;background:#fff;font-size:22px;font-weight:700;color:{G}">{esc(s['chip'])}</span><div id="head" style="margin-top:22px;width:630px;font-size:66px;line-height:1.05;font-weight:800;letter-spacing:-.045em;text-wrap:balance">{head}</div><div id="sub" style="margin-top:20px;font-size:26px;line-height:1.4;font-weight:500;color:{BODY};text-wrap:balance">{esc(s['sub'])}</div></div>
<div style="position:absolute;left:68px;bottom:44px;font-size:22px;font-weight:700;color:#52605A">getskillpass.com/blog</div>{art(s['art'])}</div></body></html>'''

CHECK = '''()=>{const o=[],h=document.getElementById('head'),s=document.getElementById('sub'),c=document.getElementById('card'),b=document.getElementById('badge');
// centre the card, with the badge tucked under its lower edge
const full=c.offsetHeight+(b?b.offsetHeight-22:0); if(full>530)o.push('the card is too tall: use fewer items or no badge');
c.style.top=Math.round((630-full)/2)+'px'; if(b)b.style.top=(c.offsetTop+c.offsetHeight-22)+'px';
const lines=Math.round(h.offsetHeight/(66*1.05)); if(lines>3)o.push('headline runs to '+lines+' lines (3 at most): shorten it');
if(h.scrollWidth>h.clientWidth+1)o.push('a headline word is too wide'); if(Math.round(s.offsetHeight/36.4)>2)o.push('"sub" runs past 2 lines: shorten it');
document.querySelectorAll('[data-fit]').forEach(e=>{const box=c.clientWidth-64,p=e.parentElement; let left=e.offsetLeft-32; if(e.offsetWidth+Math.max(0,left)>box+1||e.scrollWidth>p.clientWidth+1&&p!==c)o.push('too long for the card: "'+e.textContent+'"')});
return o}'''

def main():
    if len(sys.argv) != 3: die('usage: make_cover.py spec.json out.jpg')
    s = json.load(open(sys.argv[1]))
    for k in ('chip', 'headline', 'green', 'sub', 'art'):
        if not s.get(k): die(f'"{k}" is missing')
    flat = json.dumps(s, ensure_ascii=False)
    for w, n in BANNED:
        if w in flat.lower(): die('remove ' + n)
    if re.search(r'\b[A-Z]{4,}\s+[A-Z]{4,}\b', flat): die('no words in all capitals (short names such as ICAN are fine)')
    from playwright.sync_api import sync_playwright
    import glob
    with sync_playwright() as p:
        exe = (sorted(glob.glob('/opt/pw-browsers/chromium-*/chrome-linux*/chrome')) or [None])[-1]
        b = p.chromium.launch(executable_path=exe) if exe else p.chromium.launch()
        g = b.new_page(viewport={'width': 1200, 'height': 630}); g.set_content(page(s)); g.evaluate('document.fonts.ready'); g.wait_for_timeout(300)
        bad = g.evaluate(CHECK)
        if bad: b.close(); die('; '.join(bad))
        g.screenshot(path=sys.argv[2], type='jpeg', quality=90); b.close()
    print('Cover made:', sys.argv[2])
if __name__ == '__main__': main()
