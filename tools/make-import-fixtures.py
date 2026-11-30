# Builds the public-domain test files for song import: Beethoven's Ode to Joy (1824) with Schiller's words (1785),
# as a voice line plus a two-staff piano part, with a repeat, a tie and a dotted rhythm. Writes .musicxml, .mxl and .mid.
# Run: python3 tools/make-import-fixtures.py   (the .mid needs the "mido" package)
import zipfile, os
OUT = 'tools/tests/fixtures/'
ST = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}
mel = 'E4:2 E4:2 F4:2 G4:2|G4:2 F4:2 E4:2 D4:2|C4:2 C4:2 D4:2 E4:2|E4:3 D4:1 D4:4|E4:2 E4:2 F4:2 G4:2|G4:2 F4:2 E4:2 D4:2|C4:2 C4:2 D4:2 E4:2|D4:3 C4:1 C4:4'
words = 'Freu- de schö- ner Göt- ter- fun- ken, Toch- ter aus E- ly- si- um, Wir be- tre- ten feu- er- trun- ken, Himm- li- sche, dein Hei- lig- tum.'.split()
rh = ['C4+E4:4 C4+E4:4', 'B3+D4:4 B3+D4:4', 'C4+E4:4 C4+E4:4', 'B3+D4:8'] * 2
lh = ['C3:8', 'G2:8', 'C3:8T', 'C3:4t G2:4', 'C3:8', 'G2:8', 'C3:8', 'G2:4 C3:4']
TYPE = {1: 'eighth', 2: 'quarter', 3: 'quarter', 4: 'half', 8: 'whole'}
def note(p, d, staff=None, chord=False, lyric=None, tie=None):
    x = '<note>' + ('<chord/>' if chord else '') + f'<pitch><step>{p[0]}</step><octave>{p[-1]}</octave></pitch><duration>{d}</duration>'
    if tie: x += ''.join(f'<tie type="{t}"/>' for t in tie)
    x += f'<voice>1</voice><type>{TYPE[d]}</type>' + ('<dot/>' if d == 3 else '') + (f'<staff>{staff}</staff>' if staff else '')
    if lyric: x += f'<lyric number="1"><syllabic>{lyric[1]}</syllabic><text>{lyric[0]}</text></lyric>'
    return x + '</note>'
def xml():
    wi = 0; prevJoin = False; voice = ''; piano = ''
    for bi, bar in enumerate(mel.split('|')):
        voice += f'<measure number="{bi+1}">' + ('<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><clef><sign>G</sign><line>2</line></clef></attributes><direction><sound tempo="96"/></direction>' if bi == 0 else '')
        for tok in bar.split():
            p, d = tok.split(':'); w = words[wi]; wi += 1; j = w.endswith('-'); syl = ('middle' if j else 'end') if prevJoin else ('begin' if j else 'single'); prevJoin = j
            voice += note(p, int(d), lyric=(w.rstrip('-'), syl))
        voice += ('<barline location="right"><repeat direction="backward"/></barline>' if bi == 7 else '') + '</measure>'
        piano += f'<measure number="{bi+1}">' + ('<attributes><divisions>2</divisions><key><fifths>0</fifths></key><time><beats>4</beats><beat-type>4</beat-type></time><staves>2</staves><clef number="1"><sign>G</sign><line>2</line></clef><clef number="2"><sign>F</sign><line>4</line></clef></attributes>' if bi == 0 else '')
        for tok in rh[bi].split():
            ps, d = tok.split(':')
            for k, p in enumerate(ps.split('+')): piano += note(p, int(d), staff=1, chord=k > 0)
        piano += '<backup><duration>8</duration></backup>'
        for tok in lh[bi].split():
            p, d = tok.split(':'); tie = ['start'] if d.endswith('T') else ['stop'] if d.endswith('t') else None
            piano += note(p, int(d.rstrip('Tt')), staff=2, tie=tie)
        piano += ('<barline location="right"><repeat direction="backward"/></barline>' if bi == 7 else '') + '</measure>'
    return ('<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" "http://www.musicxml.org/dtds/partwise.dtd">\n<score-partwise version="3.1"><work><work-title>Ode to Joy</work-title></work><identification><creator type="composer">Ludwig van Beethoven</creator><rights>Public domain. Test file for Keys of Aether song import.</rights></identification>'
            '<part-list><score-part id="P1"><part-name>Voice</part-name></score-part><score-part id="P2"><part-name>Piano</part-name></score-part></part-list>'
            f'<part id="P1">{voice}</part><part id="P2">{piano}</part></score-partwise>\n')
x = xml(); open(OUT + 'ode-voice.musicxml', 'w', encoding='utf8').write(x)
with zipfile.ZipFile(OUT + 'ode-voice.mxl', 'w', zipfile.ZIP_DEFLATED) as z:
    z.writestr('META-INF/container.xml', '<?xml version="1.0" encoding="UTF-8"?><container><rootfiles><rootfile full-path="score.xml"/></rootfiles></container>'); z.writestr('score.xml', x)
try:
    import mido
    m = mido.MidiFile(ticks_per_beat=480); tr = [mido.MidiTrack() for _ in range(3)]; m.tracks.extend(tr)
    tr[0].append(mido.MetaMessage('track_name', name='Voice')); tr[0].append(mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(96))); tr[0].append(mido.MetaMessage('time_signature', numerator=4, denominator=4)); tr[0].append(mido.Message('program_change', channel=0, program=52))
    tr[1].append(mido.MetaMessage('track_name', name='Piano right')); tr[2].append(mido.MetaMessage('track_name', name='Piano left'))
    midi = lambda p: 12 * (int(p[-1]) + 1) + ST[p[0]]
    def lay(track, ch, bars, lyr=False):
        ev = []; t = 0; wi = 0
        for _ in range(2):
            for bar in bars:
                for tok in bar.split():
                    ps, d0 = tok.split(':'); d = int(d0.rstrip('Tt')) * 240
                    for p in ps.split('+'):
                        if not d0.endswith('t'): ev.append((t, 1, midi(p)))
                        if not d0.endswith('T'): ev.append((t + d - 10, 0, midi(p)))
                    if lyr: ev.append((t, 2, words[wi % len(words)])); wi += 1
                    t += d
        ev.sort(key=lambda e: (e[0], e[1] != 0)); last = 0
        for tk, kind, v in ev:
            if kind == 2: track.append(mido.MetaMessage('lyrics', text=(v.rstrip('-') if v.endswith('-') else v + ' '), time=tk - last))
            else: track.append(mido.Message('note_on' if kind else 'note_off', channel=ch, note=v, velocity=80 if kind else 0, time=tk - last))
            last = tk
    lay(tr[0], 0, mel.split('|'), True); lay(tr[1], 1, rh); lay(tr[2], 2, lh); m.save(OUT + 'ode-voice.mid')
except ImportError: print('mido not installed: .mid not rebuilt')
print('fixtures written')
