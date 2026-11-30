#!/usr/bin/env python3
"""Turns real piano scores into Arcade songs. Dev tool; needs `pip install mido`.
Input: MIDI files compiled by LilyPond from the Mutopia Project's public-domain engravings (see SOURCES below).
Output: arcade/real.json, which tools/make-arcade.mjs merges into arcade/songs.js.
  Hard   = the score as written: every note, both hands, original key, real tempo.
  Medium = the top line of the right hand + the bass line of the left, at 80% tempo.
  Easy   = the top line alone, at 60% tempo, moved to an easier key where that helps.
Expression: `dyn` 0..5 = pp p mp mf f ff per note, taken from the score where the source carries it (arab, gym) or set to the
opening mark where the score has one clear level (`dynAll`). Pedal spans come from the source (king) or, where marked `pedal='bar'`,
from the usual teaching rule: pedal down with the first left-hand note of the bar, up just before the next bar.
Usage: python3 tools/real2arcade.py /path/to/midi/dir"""
import json, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from midi_notes import load_vel as load, load_pedal

SOURCES = 'github.com/MutopiaProject/MutopiaProject (all marked Public Domain)'
# unit = quarter notes per game beat; bar = game beats per bar; keep = [from, to) ranges in quarter notes, joined end to end.
SONGS = [
  dict(id='arab', midi='arab', tier=1, title="L'Arabesque", by='Burgmüller', year=1852, key='C', unit=1, bar=2, tempo=126, keep=[[0, 66]], pulses=2,
       blurb='Op. 100 no. 2, complete. A real study: fast five-finger runs over left-hand chords.', src='ftp/BurgmullerJFF/O100/25EF-02'),
  dict(id='prel', midi='prel', tier=1, title='Prelude in C', by='J. S. Bach', year=1722, key='C', unit=1, bar=4, tempo=72, keep=[[0, 140]], pulses=2, easyBeats=44, medBeats=76,
       blurb='Well-Tempered Clavier, book 1, complete. One broken-chord pattern, 35 bars, no tune at all.', src='ftp/BachJS/BWV846/wtk1-prelude1'),
  dict(id='king', midi='king', tier=1, title='In the Hall of the Mountain King', by='Grieg', year=1875, key='C', unit=1, bar=4, tempo=112, keep=[[2, 70]], rshift=-0.125, easy=22, pulses=2, dynAll=0, pedal='source',
       blurb="Grieg's own piano version, the first statement. It starts in the cellar of the keyboard.", src='ftp/GriegE/O46/Dans_l_antre_du_roi_de_la_montagne'),
  dict(id='entertainer', midi='ent', tier=2, title='The Entertainer', by='Scott Joplin', year=1902, key='C', unit=1, bar=2, tempo=84, keep=[[0, 39.25]], pulses=2,
       blurb='Introduction and first strain from the 1902 edition. Octaves in the right hand, stride in the left.', src='ftp/JoplinS/entertainer'),
  dict(id='elise', midi='elise', tier=2, title='Für Elise', by='Beethoven', year=1810, key='C', unit=.5, bar=3, pickup=1, tempo=126, keep=[[0, 11], [12, 33], [34.5, 35.25]], pulses=1, dynAll=0, pedal='bar', pedalMin=3,
       blurb='The whole first section as Beethoven wrote it, from the 1888 Breitkopf edition.', src='ftp/BeethovenLv/WoO59/fur_Elise_WoO59'),
  dict(id='gym', midi='gym', tier=2, title='Gymnopédie No. 1', by='Satie', year=1888, key='C', unit=1, bar=3, tempo=72, keep=[[0, 117]], easy=-2, pulses=1, easyBeats=63, pedal='bar', chordL=True,
       blurb='The first half, as written. Slow, bare, and harder to play evenly than it looks.', src='ftp/SatieE/gymnopedie_1'),
  dict(id='clair', midi='clair', tier=2, title='Clair de Lune', by='Debussy', year=1905, key='Db', unit=.5, bar=9, tempo=132, keep=[[0, 117]], easy=-1, pulses=1, easyBeats=72, medBeats=126, dynAll=0, pedal='bar',
       blurb='The opening section, bars 1 to 26, in D flat as written, from the 1905 first edition.', src='ftp/DebussyC/L75/debussy_Ste_Bergamesq_Clair'),  # added 30 Nov 2026: slow, singing pieces. All six sources are marked Public Domain on Mutopia.
  dict(id='chop7', midi='p7', tier=1, title='Prelude in A major', by='Chopin', year=1839, key='A', unit=1, bar=3, pickup=1, tempo=88, keep=[[0, 48]], easy=3, pulses=1, pedal='source',
       blurb='Op. 28 no. 7, complete: sixteen bars, the shortest famous piece there is. A slow mazurka that says its one sentence twice. The big chord in bar 12 is wider than most hands: Chopin meant it to be spread, bottom to top.', src='ftp/ChopinFF/O28/Chop-28-7'),
  dict(id='gym3', midi='gym3', tier=1, title='Gymnopédie No. 3', by='Satie', year=1888, key='C', unit=1, bar=3, tempo=66, keep=[[0, 180]], pulses=1, easyBeats=72, pedal='bar', chordL=True,
       blurb='Complete. The quiet sibling of No. 1, in A minor: almost all white keys, a bass note and a chord in every bar.', src='ftp/SatieE/gymnopedie_3'),
  dict(id='chop4', midi='p4', tier=1, title='Prelude in E minor', by='Chopin', year=1839, key='G', unit=1, bar=4, pickup=1, tempo=56, keep=[[0, 98]], pulses=2, pedal='source', handFix=[(92.5, 52, 'R')],
       blurb='Op. 28 no. 4, complete. The right hand barely moves; the left hand sinks, one note at a time, under it. Played at Chopin\'s own funeral.', src='ftp/ChopinFF/O28/Chop-28-4'),
  dict(id='chop6', midi='p6', tier=2, title='Prelude in B minor', by='Chopin', year=1839, key='D', unit=1, bar=3, tempo=48, keep=[[0, 78]], pulses=1, pedal='bar',
       blurb='Op. 28 no. 6, complete. The tune is in the LEFT hand, like a cello, while the right hand taps a repeated note above it.', src='ftp/ChopinFF/O28/Chop-28-6'),
  dict(id='path2', midi='path2', tier=2, title='Pathétique: Adagio cantabile', by='Beethoven', year=1799, key='Ab', unit=.5, bar=4, tempo=72, keep=[[0, 32]], easy=4, pulses=2, pedal='bar', easyMinLen=.9,
       blurb='Sonata no. 8, second movement, the theme: bars 1 to 16. One of the great slow tunes. The right hand sings on top and keeps the inner notes moving underneath.', src='ftp/BeethovenLv/O13/pathetique-2'),
  dict(id='rain', midi='p15', tier=2, title='Raindrop Prelude', by='Chopin', year=1839, key='Db', unit=1, bar=4, tempo=66, keep=[[0, 108]], easy=-1, pulses=2, easyBeats=64, pedal='source',
       blurb='Op. 28 no. 15, the opening section: bars 1 to 27, in D flat as written. One repeated note, the raindrop, runs through every bar.', src='ftp/ChopinFF/O28/Chop-28-15'),  # added 30 Nov 2026, second batch: sources under Creative Commons licences. The charts made from them carry the same licence and a credit (see arcade/LICENSES.md).
  dict(id='moon', midi='moon', tier=1, title='Moonlight Sonata', by='Beethoven', year=1801, key='E', unit=1, bar=4, tempo=54, keep=[[0, 276]], pulses=1, easyBeats=92, easyDrop=(.3, .4), dynAll=0, pedal='bar', lhRelease=True,
       blurb='Sonata no. 14, first movement, complete. Three notes rolling over and over in the right hand, a slow tune on top, octaves far below. Beethoven asked for the pedal held throughout.', src='ftp/BeethovenLv/O27/moonlight',
       lic='CC BY-SA 2.5', credit='Stewart Holmes'),
  dict(id='gnos1', midi='gnos1', tier=1, title='Gnossienne No. 1', by='Satie', year=1890, key='Ab', unit=1, bar=4, tempo=92, keep=[[0, 328]], pulses=2, easyBeats=96, chordJoin=9, pedal='bar', lhRelease=True,
       blurb='Complete. Satie wrote it with no bar lines and no time signature: a winding tune over one bass note and a soft chord, like a slow dance heard through a wall.', src='ftp/SatieE/Gnossienne/no_1',
       lic='CC BY-SA 4.0', credit='Knute Snortum'),
  dict(id='noct', midi='noct', tier=2, title='Nocturne in E flat', by='Chopin', year=1832, key='Eb', unit=.5, bar=12, pickup=1, tempo=132, keep=[[0, 96.5]], easy=-3, pulses=4, easyBeats=108,
       blurb='Op. 9 no. 2, bars 1 to 16: the tune, the tune decorated, the middle strain, and the tune again. The left hand is a slow waltz; the right hand sings like an opera soprano.', src='ftp/ChopinFF/O9/chopin_nocturne_op9_n2',
       lic='CC BY-SA 3.0', credit='Renato Biolcati Rinaldi'),
  dict(id='cons3', midi='cons3', tier=2, title='Consolation No. 3', by='Liszt', year=1850, key='Db', unit=1, bar=4, tempo=60, keep=[[0, 244]], easy=-1, pulses=1, easyBeats=96, pedal='source', lhRelease=True,
       blurb='Complete. A long, calm tune floating over left-hand waves in threes. Liszt at his quietest.', src='ftp/LisztF/S.172/liszt-consolation-no3',
       lic='CC BY 3.0', credit='Ryan Prince'),
]

def build(s, d):
    raw = load(os.path.join(d, s['midi'] + '.midi'))
    for n in raw:
        if n[3] == 'R': n[0] += s.get('rshift', 0)
    # Staff is not always hand. chordL: in Satie's Gymnopédies the chord on beat 2 is printed on the upper staff but played by the left hand
    # (bass note, then up to the chord, pedal holding the bass); the right hand plays the tune alone.
    if s.get('chordL'):
        bq = s['bar'] * s['unit']
        for n in raw:
            if n[3] == 'R' and abs(n[0] % bq - 1) < 1e-6 and n[1] >= 2 - 1e-6 and n[2] < 72: n[3] = 'L'
            elif n[3] == 'L' and n[0] % bq < 1e-6 and n[1] > 1: n[1] = 1
    # chordJoin: upper-staff notes that sit within N semitones above a left-hand note struck at the same moment, and are not the top note there,
    # are the top of the left hand's chord (Satie's Gnossiennes are printed that way)
    if s.get('chordJoin'):
        byt = {}
        for n in raw: byt.setdefault(round(n[0], 4), []).append(n)
        for t, grp in byt.items():
            lo = [n for n in grp if n[3] == 'L']; up = [n for n in grp if n[3] == 'R']
            if lo and len(up) > 1:
                ltop = max(n[2] for n in lo); utop = max(n[2] for n in up)
                for n in up:
                    if n[2] != utop and n[2] - ltop <= s['chordJoin']: n[3] = 'L'
    # lhRelease: a left-hand note written long (held by the pedal) ends when the hand has to jump more than an octave to its next note
    if s.get('lhRelease'):
        L0 = sorted([n for n in raw if n[3] == 'L'], key=lambda n: n[0])
        for i, n in enumerate(L0):
            for m in L0[i + 1:]:
                if m[0] >= n[0] + n[1] - 1e-6: break
                if m[0] > n[0] + 1e-6 and abs(m[2] - n[2]) > 12: n[1] = m[0] - n[0]; break
    # handFix: (from quarter, lowest pitch, hand) for places where one staff carries both hands
    for frm, lo, hand in s.get('handFix', []):
        for n in raw:
            if n[0] >= frm - 1e-6 and n[2] >= lo: n[3] = hand
    notes, off = [], 0.0
    for a, b in s['keep']:                      # join the kept ranges end to end
        for st, ln, p, h, v in raw:
            if a - 1e-6 <= st < b - 1e-6: notes.append([st - a + off, min(ln, b - st), p, h, v])
        off += b - a
    u, bar, pk = s['unit'], s['bar'], s.get('pickup', 0)
    # game beats; a pickup is padded so that bar lines fall on multiples of `bar`
    pad = (bar - pk) % bar if pk else 0
    vels = sorted(set(round(n[4], 2) for n in notes)); varied = len(vels) > 2 or 'dynAll' in s
    band = lambda v: s['dynAll'] if 'dynAll' in s else 0 if v < .52 else 1 if v < .6 else 2 if v < .68 else 3 if v < .76 else 4 if v < .87 else 5
    ns = [dict(start=round(st / u + pad, 4), len=round(max(ln / u, .05), 4), pitch=p, hand=h, dyn=band(v)) for st, ln, p, h, v in notes]
    ns.sort(key=lambda n: (n['start'], n['pitch']))
    def tidy(lst, shift=0):
        out = []
        for n in lst:
            b = int(n['start'] // bar); o = dict(pitch=n['pitch'] + shift, start=n['start'], len=n['len'], hand=n['hand'], finger=0, vel=.7 if n['hand'] == 'R' else .5)
            if varied: o['dyn'] = n['dyn']
            if b % 8 in (2, 3, 6): o['sp'] = (b // 8) * 2 + (1 if b % 8 == 6 else 0)
            out.append(o)
        return out
    R = [n for n in ns if n['hand'] == 'R']; L = [n for n in ns if n['hand'] == 'L']
    top = {}
    for n in R:
        if n['start'] not in top or n['pitch'] > top[n['start']]['pitch']: top[n['start']] = n
    top = [top[k] for k in sorted(top)]
    if s.get('easyMinLen'): top = [n for n in top if n['len'] >= s['easyMinLen']]
    if s.get('easyDrop'): top = [n for n in top if not (s['easyDrop'][0] < n['len'] < s['easyDrop'][1])]   # drop one kind of accompaniment note (Moonlight's triplets) and keep the tune   # the tune only, where the right hand also carries quick inner notes
    win = bar / s.get('pulses', 1); bass = {}
    for n in L:                                  # lowest left-hand note in each pulse window
        k = int(n['start'] // win)
        if k not in bass or n['pitch'] < bass[k]['pitch'] or (n['pitch'] == bass[k]['pitch'] and n['start'] < bass[k]['start']): bass[k] = n
    bass = [dict(bass[k]) for k in sorted(bass)]
    for i, n in enumerate(bass): n['len'] = round(min((bass[i + 1]['start'] - n['start']) if i + 1 < len(bass) else win, win * 2), 4)
    ped = []
    if s.get('pedal') == 'bar':
        nb = int(max(n['start'] for n in ns) // bar) + 1
        for b in range(nb):
            lh = [n for n in L if b * bar - 1e-6 <= n['start'] < (b + 1) * bar - 1e-6]
            if len(lh) >= s.get('pedalMin', 1): ped.append([round(min(n['start'] for n in lh), 3), round((b + 1) * bar - .25, 3)])
    elif s.get('pedal') == 'source':
        off = 0.0
        for a, b2 in s['keep']:
            for dn, up in load_pedal(os.path.join(d, s['midi'] + '.midi')):
                if a <= dn < b2: ped.append([round((dn - a + off) / u + pad, 3), round((min(up, b2) - a + off) / u + pad, 3)])
            off += b2 - a
    pcap = lambda k: [p for p in ped if p[0] < s.get(k, 1e9)]
    tempo = s['tempo']; cap = lambda lst, k: [n for n in lst if n['start'] < s.get(k, 1e9) - 1e-6]
    return dict(id=s['id'], title=s['title'], by=s['by'], year=s['year'], tier=s['tier'], timeSig=[bar, 4 if u == 1 else 8], key=s['key'], blurb=s['blurb'], real=True, src=s['src'], **({'lic': s['lic'], 'credit': s['credit']} if s.get('lic') else {}), dyn=varied, pedalFrom=s.get('pedal'),
                levels=[dict(tempo=max(round(tempo * .6), min(tempo, 44)), notes=tidy(cap(top, 'easyBeats'), s.get('easy', 0)), key='C' if s.get('easy') else s['key'], part=bool(s.get('easyBeats'))), dict(tempo=round(tempo * .8), notes=tidy(cap(sorted(top + bass, key=lambda n: (n['start'], n['pitch'])), 'medBeats')), part=bool(s.get('medBeats')), pedal=pcap('medBeats')), dict(tempo=tempo, notes=tidy(ns), pedal=ped)])

if __name__ == '__main__':
    d = sys.argv[1]; built = [build(s, d) for s in SONGS]
    json.dump(dict(sources=SOURCES, songs=built), open(os.path.join(os.path.dirname(__file__), '..', 'arcade', 'real.json'), 'w'), separators=(',', ':'))
    for b in built: print(b['id'].ljust(12), ' | '.join(f"{nm} {len(l['notes'])} notes @{l['tempo']}" for nm, l in zip(['easy', 'medium', 'hard'], b['levels'])), '| pedal spans', len(b['levels'][2].get('pedal') or []), '| dyn', b['dyn'], '| beats', max(n['start'] + n['len'] for n in b['levels'][2]['notes']), '| range', min(n['pitch'] for n in b['levels'][2]['notes']), max(n['pitch'] for n in b['levels'][2]['notes']))
