# Runs one browser test and turns its printed verdict into pass or fail, for the automatic checks.
# Run: python3 tools/run-test.py t64 [extra arguments]. Clean means: the test did not crash, printed no FAIL,
# no non-empty "failed checks", and its last line ends with an empty error list [].
import os, re, subprocess, sys
name = sys.argv[1]; name = name if name.endswith('.py') else name + '.py'
path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'tests', name)
p = subprocess.run([sys.executable, path, *sys.argv[2:]], stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
out = p.stdout; lines = [l for l in out.splitlines() if l.strip()]
for l in lines: print(l[:600])
why = []
if p.returncode: why.append('exit code %d' % p.returncode)
if any(l.startswith('FAIL') for l in lines): why.append('a FAIL line')
if re.search(r'failed checks: \[.+\]', out): why.append('failed checks')
if not lines or not lines[-1].rstrip().endswith('[]'): why.append('last line does not end with an empty error list')
print('\n== %s: %s' % (name, 'clean' if not why else 'NOT CLEAN (' + ', '.join(why) + ')'))
sys.exit(1 if why else 0)
