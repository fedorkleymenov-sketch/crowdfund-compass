"""Builds the Canvas documentation package (DSF style) from the repository:
copies the shared modules, rewrites notebooks 01-04 to relative paths, adds 05 and main.ipynb."""
import json, re, shutil, os
from pathlib import Path
REPO = Path('/home/claude/crowdfund-compass'); PKG = Path('/home/claude/package/Group11_Crowdfund_Compass')
for d in ['code', 'data/raw', 'data/processed', 'output/figures', 'output/tables', 'output/models']:
    (PKG / d).mkdir(parents=True, exist_ok=True)
for m in ['features.py', 'modeling.py', 'advice.py', 'preprocess.py']:
    shutil.copy(REPO / 'app' / m, PKG / 'code' / m)

def patch(src, nb):
    src = re.sub(r"^!pip[^\n]*\n?", "", src, flags=re.M)
    src = src.replace("# from google.colab import drive; drive.mount('/content/drive')\n", "")
    src = re.sub(r"path = 'drive/My Drive/ks_scrapes/merged_v2'[^\n]*", "path = '../data/raw/merged_v2'      # the merged parquet parts (download link in data/raw/SOURCES.md)", src)
    src = re.sub(r"project = 'drive/My Drive/crowdfund_compass'[^\n]*", "project = '.'                    # features.py, modeling.py, advice.py sit next to the notebooks", src)
    src = re.sub(r"out = project \+ '/models'; os.makedirs\(out, exist_ok=True\)[^\n]*",
                 "out = '../output/models'; os.makedirs(out, exist_ok=True)   # saved models\nTAB = '../output/tables'; PROC = '../data/processed'   # result tables · features", src)
    src = re.sub(r"out = project \+ '/models'[^\n]*", "out = '../output/models'          # written by notebook 03\nTAB = '../output/tables'; PROC = '../data/processed'", src)
    src = re.sub(r"out\s*\+\s*'/(\w+\.csv)'", r"TAB + '/\1'", src)
    src = re.sub(r"out\s*\+\s*'/features\.parquet'", "PROC + '/features.parquet'", src)
    if nb.startswith('03'):
        src = src.replace("raw = F.load_merged(path)\nX, tables = F.build_features(raw)\nX.to_parquet(PROC + '/features.parquet', index=False)",
                          "raw = F.load_merged(path)\nX = pd.read_parquet(PROC + '/features.parquet')   # built and saved by notebook 02")
    if nb.startswith('02'):
        src = src.replace("plt.show(); print(t.round(3))", "fig.savefig(f'../output/figures/02_{fn}.png', dpi=150); plt.show(); print(t.round(3))")
    return src

for nb in ['01_data_audit.ipynb', '02_features.ipynb', '03_models.ipynb', '04_explain.ipynb']:
    j = json.load(open(REPO / 'notebooks' / nb))
    for c in j['cells']:
        if c['cell_type'] == 'code':
            s = patch("".join(c['source']), nb); c['source'] = s.splitlines(keepends=True); c['outputs'] = []; c['execution_count'] = None
    if nb.startswith('02'):   # save the features for notebooks 03-05 (the original built them again in 03)
        j['cells'].insert(7, {'cell_type': 'code', 'metadata': {}, 'outputs': [], 'execution_count': None, 'source': [
            "import os; os.makedirs('../data/processed', exist_ok=True)\n",
            "X.to_parquet('../data/processed/features.parquet', index=False)                 # used by notebooks 03-05\n",
            "tables['category'].to_parquet('../data/processed/cat_table.parquet', index=False)   # category medians by month, used by 05 (app files)\n",
            "print('saved', X.shape)"]})
    j.setdefault('metadata', {})['kernelspec'] = {'name': 'python3', 'display_name': 'Python 3', 'language': 'python'}
    json.dump(j, open(PKG / 'code' / nb, 'w'), indent=1)
print('ok')
