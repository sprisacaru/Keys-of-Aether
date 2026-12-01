# Builds the single-file version the tests and the preview use. Run: python3 tools/bundle.py OUT.html
# Every local <script src="..."> in index.html is inlined in place, in order, so a new script file needs
# no change here. The lessons are embedded as window.KOA_BUNDLE ahead of the first of them.
# tools/check-syntax.mjs fails if a local script tag is left behind.
import json, os, re, sys
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rd = lambda p: open(os.path.join(root, p), encoding='utf-8').read()
s = rd('index.html')
idx = json.loads(rd('lessons/index.json'))
ls = {i: json.loads(rd(f'lessons/{i}.json')) for r in idx['regions'] for i in r['lessons']}
tag = re.compile(r'<script src="(?!https?:)([^"]+)"></script>\n')
found = tag.findall(s)
assert found, 'no local script tags in index.html'
assert len(found) == len(set(found)), 'a script is listed twice'
assert len(found) == len(re.findall(r'<script[^>]*\ssrc=["\'](?!https?:)', s)), 'a local script tag is written in a form this bundler does not read'
first = [True]
def inline(m):
    code = rd(m.group(1)).replace('</script', '<\\/script')
    head = ''
    if first[0]:
        first[0] = False
        head = '<script>window.KOA_BUNDLE=' + json.dumps({'index': idx, 'lessons': ls}) + ';</script>\n'
    return head + '<script>' + code + '</script>\n'
out = tag.sub(inline, s)
# Fonts and pictures the stylesheet loads from assets/ go in as data, so the one file stands alone (the preview
# is served from another folder, where a relative path would not find them).
import base64
MIME = {'.woff2': 'font/woff2', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.png': 'image/png', '.svg': 'image/svg+xml'}
def asset(m):
    path = m.group(1); ext = os.path.splitext(path)[1].lower()
    assert ext in MIME, 'bundle.py does not know how to inline ' + path
    return 'url(data:' + MIME[ext] + ';base64,' + base64.b64encode(open(os.path.join(root, path), 'rb').read()).decode() + ')'
out = re.sub(r'url\(["\']?(assets/[^"\')]+)["\']?\)', asset, out)
assert 'assets/' not in re.sub(r'data:[^)]*', '', out), 'something still points at assets/'
open(sys.argv[1], 'w', encoding='utf-8').write(out)
