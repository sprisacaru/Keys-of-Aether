# Builds the preview: the single-file bundle of the current checkout with the preview wall
# (tools/preview-prelude.js) as its first script. Run: python3 tools/preview.py OUTDIR [label]
# KOA_PREVIEW=b3 makes a second preview that keeps its own storage, so that two can be tried side by side.
# Writes OUTDIR/index.html. To publish, that one file is committed to main as preview/index.html
# and nothing else on main changes (see CLAUDE.md, "Preview build").
import os, subprocess, sys, tempfile, time
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
out = sys.argv[1]
def git(*a):
    try: return subprocess.check_output(['git', *a], cwd=root, stderr=subprocess.DEVNULL).decode().strip()
    except Exception: return ''
sha = git('rev-parse', '--short', 'HEAD') or 'nogit'
stamp = time.strftime('%d %b %H:%M', time.gmtime()) + ' UTC'
label = sys.argv[2] if len(sys.argv) > 2 else 'built ' + stamp
build = sha + '-' + time.strftime('%Y%m%d%H%M%S', time.gmtime())
with tempfile.TemporaryDirectory() as t:
    tmp = os.path.join(t, 'index.html')
    subprocess.check_call([sys.executable, os.path.join(here, 'bundle.py'), tmp], cwd=root)
    s = open(tmp).read()
pre = open(os.path.join(here, 'preview-prelude.js')).read()
slot = os.environ.get('KOA_PREVIEW', '')
assert slot == '' or slot.isalnum(), slot
for a, b in (('__KOA_PREVIEW_BUILD__', build), ('__KOA_PREVIEW_LABEL__', label), ('__KOA_PREVIEW_PREFIX__', 'koa_pv%s:' % (slot and '_' + slot))):
    assert pre.count(a) == 1, a
    assert "'" not in b and '\\' not in b and '<' not in b, b
    pre = pre.replace(a, b)
assert '</script' not in pre
i = s.find('<script')
assert i > 0, 'no script tag in the bundle'
assert 'localStorage' not in s[:i], 'something touches storage before the wall'
s = s[:i] + '<script>' + pre + '</script>\n' + s[i:]
assert s.count('<title>') == 1
s = s.replace('<title>', '<title>PREVIEW · ', 1)
os.makedirs(out, exist_ok=True)
open(os.path.join(out, 'index.html'), 'w').write(s)
print('preview', build, '->', os.path.join(out, 'index.html'))
