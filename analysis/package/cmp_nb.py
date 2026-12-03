"""Compare the text outputs of a re-run notebook with the original one (cell by cell)."""
import json, sys, re, difflib
def outs(p):
    nb = json.load(open(p)); r = []
    for c in nb['cells']:
        if c['cell_type'] != 'code': continue
        t = ''
        for o in c.get('outputs', []):
            if 'text' in o: t += ''.join(o['text'])
            elif 'data' in o and 'text/plain' in o['data']: t += ''.join(o['data']['text/plain'])
            if o.get('output_type') == 'error': t += 'ERROR ' + o.get('ename', '') + ': ' + o.get('evalue', '')
        r.append(re.sub(r'\d+\.\d+s|in \d+ s|\d+ seconds', 'T', t))
    return r
a, b = outs(sys.argv[1]), outs(sys.argv[2])
if len(sys.argv) > 3: b.pop(int(sys.argv[3]))
print(len(a), 'vs', len(b), 'code cells')
same = 0
for i, (x, y) in enumerate(zip(a, b)):
    if x == y: same += 1; continue
    print(f'--- cell {i} differs')
    for l in list(difflib.unified_diff(x.splitlines(), y.splitlines(), lineterm='', n=0))[2:40]: print('   ', l[:200])
print('identical cells:', same)
