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
open(sys.argv[1], 'w', encoding='utf-8').write(out)
